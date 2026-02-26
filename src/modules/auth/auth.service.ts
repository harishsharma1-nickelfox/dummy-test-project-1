import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { User } from '@modules/users/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { MailService } from '@modules/mail/mail.service';
import { Role } from '@modules/users/entities/role.entity';
import { RoleEnum } from '@common/enums/role.enum';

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
    } else {
      // Assign default 'VIEWER' role if none specified
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } });
      if (defaultRole) {
        assignedRoles = [defaultRole];
      }
    }
    newUser.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(newUser);

    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName ?? 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`, (error as Error).stack);
    }

    return savedUser;
  }

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      return user;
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

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET env var is not set.');
    }

    const refreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d';
    const expiresInMs = this.parseJwtExpiration(refreshExpiration);

    const token = this.jwtService.sign({ sub: userId }, {
      secret: refreshSecret,
      expiresIn: refreshExpiration,
    });

    const expiresAt = new Date(Date.now() + expiresInMs);

    const newRefreshToken = this.refreshTokensRepository.create({
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return token;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET env var is not set.');
    }

    try {
      const { sub } = this.jwtService.verify(refreshToken, { secret: refreshSecret });
      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId: sub } });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      const user = await this.usersRepository.findOne({ where: { id: sub } });
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.remove(storedToken);

      // Generate new access and refresh tokens
      const newAccessToken = this.jwtService.sign({ email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) });
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error(`Refresh token failed: ${(error as Error).message}`, (error as Error).stack);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    await this.refreshTokensRepository.delete({ userId, token: refreshToken });
  }

  private parseJwtExpiration(expiration: string): number {
    const value = parseInt(expiration.slice(0, -1), 10);
    const unit = expiration.slice(-1);

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return value * 1000; // Default to seconds if unit is unknown
    }
  }
}
