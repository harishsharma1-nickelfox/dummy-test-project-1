import {
  Injectable,
  UnauthorizedException, // Rule 16
  BadRequestException, // Rule 16
  Logger, // Rule 29
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs'; // Rule 15
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, Rule 27
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { MailService } from '@modules/mail/mail.service'; // Rule 11
import { RoleEnum } from '@common/enums/role.enum';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name); // Rule 20, Rule 29

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>, // Rule 21b
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService, // Rule 11
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({ where: { email }, relations: ['roles'] }); // Rule 6
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result as User;
    }
    return null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24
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
        roles: user.roles.map((role: Role) => role.name), // Rule 24
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({ where: { email: registerDto.email } }); // Rule 6
    if (existingUser) {
      throw new BadRequestException('User with this email already exists'); // Rule 16
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = this.usersRepository.create({ // Rule 21, Rule 7
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // Rule 51
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) }, // Rule 27
      });
    } else {
      // Assign default 'VIEWER' role if no roles are provided
      const defaultRole = await this.rolesRepository.findOne({
        where: { name: RoleEnum.VIEWER as any }, // Rule 17, Rule 53
      });
      if (defaultRole) {
        assignedRoles = [defaultRole];
      } else {
        this.logger.warn('Default VIEWER role not found. User created without roles.');
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName || 'User');
    } catch (error) {
      this.logger.error('Failed to send welcome email', (error as Error).stack); // Rule 3
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    const refreshTokenExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION'); // Rule 14b

    if (!refreshTokenSecret || !refreshTokenExpiration) { // Rule 14b
      throw new Error('JWT_REFRESH_SECRET or JWT_REFRESH_EXPIRATION is not configured.');
    }

    const token = this.jwtService.sign({ userId }, {
      secret: refreshTokenSecret,
      expiresIn: refreshTokenExpiration,
    });

    const expiryValue = parseInt(refreshTokenExpiration.replace('d', ''), 10); // Rule 14b
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryValue);

    const newRefreshToken = this.refreshTokensRepository.create({ // Rule 7
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return token;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken }, relations: ['user', 'user.roles'] }); // Rule 6
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token'); // Rule 16
    }

    const user = storedToken.user;
    if (!user) {
      throw new UnauthorizedException('User not found for refresh token'); // Rule 16
    }

    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24
    const accessToken = this.jwtService.sign(payload);

    // Invalidate old refresh token and generate a new one
    await this.refreshTokensRepository.remove(storedToken);
    const newRefreshToken = await this.generateRefreshToken(user.id);

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken: string): Promise<void> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } }); // Rule 6
    if (storedToken) {
      await this.refreshTokensRepository.remove(storedToken);
    }
  }
}
