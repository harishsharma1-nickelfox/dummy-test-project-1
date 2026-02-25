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
import { Repository, In } from 'typeorm'; // Rule 8, 27
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RoleEnum } from '@common/enums/role.enum';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name); // Rule 29

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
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

  async register(registerDto: RegisterDto) {
    let user: User | null = await this.usersRepository.findOne({ where: { email: registerDto.email } }); // Rule 33
    if (user) {
      throw new BadRequestException('User with this email already exists'); // Rule 16
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Rule 21: Create user directly, do not pass RegisterDto to UsersService.create()
    user = this.usersRepository.create({ // Rule 48
      email: registerDto.email,
      passwordHash: hashedPassword,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // Rule 51
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) as any }, // Rule 17, 27
      });
    } else {
      // Assign default 'USER' role if no roles are specified
      const defaultRole = await this.rolesRepository.findOne({
        where: { name: RoleEnum.USER as any }, // Rule 17, 53
      });
      if (defaultRole) {
        assignedRoles.push(defaultRole);
      } else {
        this.logger.warn('Default USER role not found in database.'); // Rule 29
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...result } = savedUser;
    return result as User;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    if (!refreshTokenSecret) {
      throw new Error('JWT_REFRESH_SECRET is not configured.');
    }

    const refreshTokenExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d'; // Rule 14b
    const expiresInSeconds = this.parseExpiration(refreshTokenExpiration);

    const token = this.jwtService.sign({ sub: userId }, {
      secret: refreshTokenSecret,
      expiresIn: refreshTokenExpiration,
    });

    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    const newRefreshToken = this.refreshTokensRepository.create({ // Rule 48
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);

    return token;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    if (!refreshTokenSecret) {
      throw new Error('JWT_REFRESH_SECRET is not configured.');
    }

    try {
      const { sub } = this.jwtService.verify(refreshToken, { secret: refreshTokenSecret });
      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId: sub } }); // Rule 6

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token'); // Rule 16
      }

      const user = await this.usersRepository.findOne({ where: { id: sub }, relations: ['roles'] }); // Rule 6
      if (!user) {
        throw new UnauthorizedException('User not found'); // Rule 16
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.delete(storedToken.id);

      // Generate new access token and refresh token
      const newAccessToken = this.jwtService.sign({
        email: user.email,
        sub: user.id,
        roles: user.roles.map((role: Role) => role.name), // Rule 24
      });
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error('Refresh token validation failed', (error as Error).stack); // Rule 3, 29
      throw new UnauthorizedException('Invalid refresh token'); // Rule 16
    }
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokensRepository.delete({ token: refreshToken });
  }

  private parseExpiration(expiration: string): number {
    const value = parseInt(expiration.replace(/[smhd]/, ''), 10);
    const unit = expiration.slice(-1);

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 24 * 60 * 60;
      default: return 0; // Should not happen with validation
    }
  }
}
