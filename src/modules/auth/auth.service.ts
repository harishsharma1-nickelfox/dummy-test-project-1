import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '@modules/users/entities/user.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { Role } from '@modules/users/entities/role.entity';
import { RoleEnum } from '@common/enums/role.enum';
import { MailService } from '@app/modules/mail/mail.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // Rule 21b: Required
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService, // Rule 11: MailService injected
  ) {}

  async validateUser(email: string, pass: string): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.usersRepository.findOne({ where: { email }, relations: ['roles'] }); // Rule 6: findOne returns User | null
    if (user && user.isActive && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: Omit<User, 'passwordHash'>): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24: Typed lambda param
    const accessToken = this.jwtService.sign(payload);

    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
    };
  }

  async register(registerDto: RegisterDto): Promise<Omit<User, 'passwordHash'>> {
    const existingUser = await this.usersRepository.findOne({ where: { email: registerDto.email } });
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = this.usersRepository.create({ // Rule 7, 21: Create user directly
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // Rule 51: Guard against undefined/empty array
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) }, // Rule 27: Use In()
      });
      if (assignedRoles.length !== registerDto.roles.length) {
        throw new BadRequestException('One or more specified roles are invalid.');
      }
    } else {
      // Default to VIEWER role
      const viewerRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 53: Cast to any
      if (viewerRole) {
        assignedRoles.push(viewerRole);
      } else {
        this.logger.warn('VIEWER role not found during user registration. User created without default role.');
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email (dummy implementation)
    this.mailService.sendMail(
      savedUser.email,
      'Welcome to My Autos!',
      `Hello ${savedUser.firstName || savedUser.email},\n\nWelcome to My Autos! Your account has been successfully created.`,

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = savedUser;
    return result;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshSecret = this.configService.get<string>('jwt.refreshSecret');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET environment variable is not set.');
    }

    const refreshTokenExpiration = this.configService.get<string>('jwt.refreshExpiration') ?? '7d'; // Rule 14b: Fallback
    const expiresInMs = parseInt(refreshTokenExpiration.replace('d', ''), 10) * 24 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + expiresInMs);

    const refreshToken = this.jwtService.sign({ sub: userId }, {
      secret: refreshSecret,
      expiresIn: refreshTokenExpiration,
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
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } }); // Rule 6: findOne returns RefreshToken | null

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const refreshSecret = this.configService.get<string>('jwt.refreshSecret');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET environment variable is not set.');
    }

    try {
      const { sub } = this.jwtService.verify(refreshToken, { secret: refreshSecret });
      const user = await this.usersRepository.findOne({ where: { id: sub }, relations: ['roles'] }); // Rule 6: findOne returns User | null
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.delete(storedToken.id);

      // Generate new access and refresh tokens
      const newAccessToken = this.jwtService.sign({
        email: user.email,
        sub: user.id,
        roles: user.roles.map((role: Role) => role.name), // Rule 24: Typed lambda param
      });
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error: unknown) { // Rule 3: Catch block error typing
      this.logger.error('Error refreshing token', (error as Error).stack);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const result = await this.refreshTokensRepository.delete({ token: refreshToken });
    if (result.affected === 0) {
      this.logger.warn(`Attempted to logout with non-existent or already invalidated refresh token: ${refreshToken}`);
    }
  }
}
