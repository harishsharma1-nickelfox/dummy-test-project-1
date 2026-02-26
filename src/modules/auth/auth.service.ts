import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common'; // RULE 10, RULE 16
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs'; // RULE 15
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { User } from '@modules/users/entities/user.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // RULE 8, RULE 27
import { MailService } from '@modules/mail/mail.service'; // RULE 11
import { Role } from '@modules/users/entities/role.entity'; // RULE 21b, RULE 37
import { RoleEnum } from '@common/enums/role.enum';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>, // RULE 21b
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // RULE 21b
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>, // RULE 21b
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService, // RULE 11
  ) {}

  async register(registerDto: RegisterDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = this.usersRepository.create({ // RULE 7, RULE 21
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // RULE 51
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles.map((r: RoleEnum) => r as any)) }, // RULE 17, RULE 27, RULE 24
      });
    } else {
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.USER as any } }); // RULE 17, RULE 53
      if (defaultRole) {
        assignedRoles = [defaultRole];
      } else {
        this.logger.warn('Default USER role not found. User created without roles.');
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName || 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}`, (error as Error).stack); // RULE 3
    }

    return savedUser;
  }

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({
      where: { email },
      relations: ['roles'],
    });

    if (user && user.isActive && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result as User;
    }
    return null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // RULE 24
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const storedToken = await this.refreshTokensRepository.findOne({
      where: { userId, token: refreshToken },
      relations: ['user'],
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Invalidate old token
    await this.refreshTokensRepository.remove(storedToken);

    const user = storedToken.user;
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // RULE 24
    const newAccessToken = this.jwtService.sign(payload);
    const newRefreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // RULE 14b
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET is not configured.');
    }

    const refreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d'; // RULE 14b
    const expiresInMs = this.parseExpiration(refreshExpiration);

    const token = this.jwtService.sign({ sub: userId }, {
      secret: refreshSecret,
      expiresIn: refreshExpiration,
    });

    const expiresAt = new Date(Date.now() + expiresInMs);

    const newRefreshToken = this.refreshTokensRepository.create({ // RULE 7
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return token;
  }

  private parseExpiration(expiration: string): number {
    const value = parseInt(expiration.slice(0, -1), 10);
    const unit = expiration.slice(-1);

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return value; // Assume milliseconds if no unit
    }
  }
}
