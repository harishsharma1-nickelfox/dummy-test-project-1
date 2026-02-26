import { Injectable, UnauthorizedException, BadRequestException, Logger, Inject } from '@nestjs/common'; // Rule 16, 29
import { UsersService } from '@modules/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs'; // Rule 15
import { ConfigService } from '@nestjs/config';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, 27
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { User } from '@modules/users/entities/user.entity'; // Rule 25
import { Role } from '@modules/users/entities/role.entity'; // Rule 21b, 37
import { RoleEnum } from '@common/enums/role.enum';
import { MailService } from '@modules/mail/mail.service'; // Rule 11

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name); // Rule 29

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>, // Rule 21b
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService, // Rule 11
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email); // Rule 6
    if (user && await bcrypt.compare(pass, user.passwordHash)) {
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
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('User with this email already exists'); // Rule 16
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = this.usersRepository.create({ // Rule 7, 21, 48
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
      if (assignedRoles.length !== registerDto.roles.length) {
        throw new BadRequestException('One or more specified roles are invalid.');
      }
    } else {
      // Default to VIEWER role if no roles are provided
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 17, 53
      if (defaultRole) {
        assignedRoles.push(defaultRole);
      } else {
        this.logger.warn('Default VIEWER role not found during registration.'); // Rule 29
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName ?? 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`, (error as Error).stack); // Rule 3, 29
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    if (!refreshTokenSecret) {
      throw new Error('JWT_REFRESH_SECRET is not configured.');
    }
    const refreshTokenExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d'; // Rule 14b

    const token = this.jwtService.sign({ userId }, {
      secret: refreshTokenSecret,
      expiresIn: refreshTokenExpiration,
    });

    const expiry = parseInt(refreshTokenExpiration.replace('d', ''), 10); // Rule 14b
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
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    if (!refreshTokenSecret) {
      throw new Error('JWT_REFRESH_SECRET is not configured.');
    }

    try {
      const { userId } = this.jwtService.verify(refreshToken, { secret: refreshTokenSecret });

      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId } }); // Rule 6
      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token'); // Rule 16
      }

      await this.refreshTokensRepository.remove(storedToken); // Invalidate old refresh token

      const user = await this.usersService.findOne(userId); // Rule 6
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const newAccessToken = this.jwtService.sign({
        email: user.email,
        sub: user.id,
        roles: user.roles.map((role: Role) => role.name), // Rule 24
      });
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error(`Refresh token failed: ${(error as Error).message}`, (error as Error).stack); // Rule 3, 29
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } }); // Rule 6
    if (storedToken) {
      await this.refreshTokensRepository.remove(storedToken);
    }
  }
}
