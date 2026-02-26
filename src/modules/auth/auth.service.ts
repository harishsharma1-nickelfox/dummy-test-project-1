import { Injectable, UnauthorizedException, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { User } from '@modules/users/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Corrected: Added 'In' import
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { MailService } from '@modules/mail/mail.service';
import { RoleEnum } from '@common/enums/role.enum';
import { Role } from '@modules/users/entities/role.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>,
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersRepository.findOne({ where: { email }, relations: ['roles'], select: ['id', 'email', 'passwordHash', 'isActive'] });
    if (user && user.isActive && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) };
    const accessToken = this.jwtService.sign(payload);

    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
    };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    let user = await this.usersRepository.findOne({ where: { email: registerDto.email } });
    if (user) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    // Rule 21: AuthService creates user directly, not via UsersService.create()
    user = this.usersRepository.create({
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) {
      // Rule 51: Guard against empty array
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles.map((r: RoleEnum) => r as any)) },
      });
      if (assignedRoles.length !== registerDto.roles.length) {
        throw new NotFoundException('One or more specified roles not found.');
      }
    } else {
      // Assign default 'VIEWER' role
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } });
      if (defaultRole) {
        assignedRoles = [defaultRole];
      } else {
        this.logger.warn('Default VIEWER role not found. User registered without roles.');
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName || 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`, (error as Error).stack);
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET environment variable is not set.');
    }

    const refreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d';
    const expiresInDays = parseInt(refreshExpiration.replace('d', ''), 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    const refreshToken = this.jwtService.sign({ sub: userId }, {
      secret: refreshSecret,
      expiresIn: refreshExpiration,
    });

    const newRefreshToken = this.refreshTokensRepository.create({
      userId,
      token: refreshToken,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return refreshToken;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken }, relations: ['user'] });

    if (!storedToken || storedToken.expiresAt < new Date() || !storedToken.user || !storedToken.user.isActive) {
      if (storedToken) {
        await this.refreshTokensRepository.remove(storedToken); // Invalidate expired/used token
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Invalidate the old refresh token
    await this.refreshTokensRepository.remove(storedToken);

    const user = storedToken.user;
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) };
    const newAccessToken = this.jwtService.sign(payload);
    const newRefreshToken = await this.generateRefreshToken(user.id);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async invalidateRefreshToken(refreshToken: string): Promise<void> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } });
    if (storedToken) {
      await this.refreshTokensRepository.remove(storedToken);
    }
  }
}
