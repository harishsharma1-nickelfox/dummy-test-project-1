import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { RoleEnum } from '@common/enums/role.enum';
import { Role } from '@modules/users/entities/role.entity';
import { MailService } from '@modules/mail/mail.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService, // MailService injected
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { email }, relations: ['roles'] });
    if (user && user.isActive && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result as User;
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
    let user: User | null = await this.usersRepository.findOne({ where: { email: registerDto.email } });
    if (user) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const newUser = this.usersRepository.create({
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) {
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) },
      });
      if (assignedRoles.length !== registerDto.roles.length) {
        this.logger.warn(`Some roles not found during registration: ${registerDto.roles.filter(r => !assignedRoles.some(er => er.name === r)).join(', ')}`);
      }
    } else {
      // Assign default 'VIEWER' role if no roles are provided
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } });
      if (defaultRole) {
        assignedRoles = [defaultRole];
      } else {
        this.logger.error('Default VIEWER role not found during user registration.');
      }
    }
    newUser.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(newUser);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName || 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`, (error as Error).stack);
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenSecret = this.configService.get<string>('jwt.refreshSecret');
    const refreshTokenExpiration = this.configService.get<string>('jwt.refreshExpiration') ?? '7d';

    if (!refreshTokenSecret) {
      throw new Error('JWT_REFRESH_SECRET is not configured.');
    }

    const token = this.jwtService.sign({ userId }, {
      secret: refreshTokenSecret,
      expiresIn: refreshTokenExpiration,
    });

    const expiry = parseInt(refreshTokenExpiration.replace('d', ''), 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiry);

    const newRefreshToken = this.refreshTokensRepository.create({
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return token;
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const refreshTokenSecret = this.configService.get<string>('jwt.refreshSecret');
      if (!refreshTokenSecret) {
        throw new Error('JWT_REFRESH_SECRET is not configured.');
      }

      const decoded = this.jwtService.verify(refreshToken, { secret: refreshTokenSecret });
      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId: decoded.userId } });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      await this.refreshTokensRepository.remove(storedToken); // Invalidate old refresh token

      const user = await this.usersRepository.findOne({ where: { id: decoded.userId }, relations: ['roles'] });
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const newAccessToken = this.jwtService.sign({ email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) });
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error(`Refresh token failed: ${(error as Error).message}`, (error as Error).stack);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } });
    if (storedToken) {
      await this.refreshTokensRepository.remove(storedToken);
    }
  }
}
