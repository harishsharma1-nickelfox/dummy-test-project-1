import { Injectable, BadRequestException, UnauthorizedException, InternalServerErrorException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { MailService } from '@modules/mail/mail.service';
import { RoleEnum } from '@common/enums/role.enum';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>,
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { email }, relations: ['roles'] });
    if (user && user.isActive && (await bcrypt.compare(pass, user.passwordHash))) {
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
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map((role: Role) => role.name),
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({ where: { email: registerDto.email } });
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } });
    if (!defaultRole) {
      throw new InternalServerErrorException('Default role "VIEWER" not found. Please seed roles.');
    }

    const user = this.usersRepository.create({
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });
    user.roles = [defaultRole];

    const savedUser = await this.usersRepository.save(user);

    this.mailService.sendWelcome(savedUser.email, savedUser.firstName ?? savedUser.email)
      .catch(error => this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`));

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    const refreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION');

    if (!refreshSecret || !refreshExpiration) {
      throw new InternalServerErrorException('JWT refresh token configuration missing.');
    }

    const refreshToken = this.jwtService.sign({ sub: userId }, {
      secret: refreshSecret,
      expiresIn: refreshExpiration,
    });

    const expiry = parseInt(refreshExpiration.replace('d', ''), 10) * 24 * 60 * 60 * 1000; // Convert days to milliseconds
    const expiresAt = new Date(Date.now() + expiry);

    const newRefreshToken = this.refreshTokensRepository.create({
      userId,
      token: refreshToken,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return refreshToken;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
      if (!refreshSecret) {
        throw new InternalServerErrorException('JWT refresh token secret missing.');
      }

      const decoded = this.jwtService.verify(refreshToken, { secret: refreshSecret });
      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId: decoded.sub } });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      const user = await this.usersRepository.findOne({ where: { id: decoded.sub }, relations: ['roles'] });
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.remove(storedToken);

      // Generate new access token and refresh token
      const newAccessToken = this.jwtService.sign({ email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) });
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error(`Refresh token error: ${(error as Error).message}`, (error as Error).stack);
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
