import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common'; // Rule 16
import { UsersService } from '@modules/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs'; // Rule 15
import { ConfigService } from '@nestjs/config';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, Rule 27
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37
import { RoleEnum } from '@common/enums/role.enum';
import { MailService } from '@modules/mail/mail.service'; // Rule 11

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name); // Rule 29

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>, // Rule 21b
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>, // Rule 21b
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService, // Rule 11: AuthService injects MailService
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> { // Rule 6
    const user = await this.usersService.findByEmail(email);
    if (user && user.isActive && await bcrypt.compare(pass, user.passwordHash)) {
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
    };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    let user = await this.usersService.findByEmail(registerDto.email);
    if (user) {
      throw new BadRequestException('User with this email already exists'); // Rule 16
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Rule 21: AuthService.register() MUST hash the password and create the user itself
    user = this.usersRepository.create({
      email: registerDto.email,
      passwordHash: hashedPassword,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    // Rule 51: Guard for optional roles array
    if (registerDto.roles && registerDto.roles.length > 0) {
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) }, // Rule 27
      });
      if (assignedRoles.length !== registerDto.roles.length) {
        throw new BadRequestException('One or more specified roles are invalid.'); // Rule 16
      }
    } else {
      // Assign default 'VIEWER' role if no roles are provided
      const viewerRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 53
      if (viewerRole) {
        assignedRoles = [viewerRole];
      } else {
        this.logger.warn('VIEWER role not found during user registration. User created without default role.');
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName ?? 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    const refreshTokenExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d'; // Rule 14b

    if (!refreshTokenSecret) { // Rule 26
      throw new Error('JWT_REFRESH_SECRET env var is not set. Add it to .env');
    }

    const refreshToken = this.jwtService.sign({ sub: userId }, {
      secret: refreshTokenSecret,
      expiresIn: refreshTokenExpiration,
    });

    const expiry = parseInt(refreshTokenExpiration.replace('d', ''), 10); // Rule 14b
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiry);

    const newRefreshToken = this.refreshTokensRepository.create({
      userId,
      token: refreshToken,
      expiresAt,
    });

    await this.refreshTokensRepository.save(newRefreshToken);
    return refreshToken;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET'); // Rule 14b
    if (!refreshTokenSecret) { // Rule 26
      throw new Error('JWT_REFRESH_SECRET env var is not set. Add it to .env');
    }

    try {
      const decoded = this.jwtService.verify(refreshToken, { secret: refreshTokenSecret });
      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId: decoded.sub } }); // Rule 6

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token'); // Rule 16
      }

      const user = await this.usersService.findOne(decoded.sub); // Rule 6
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive'); // Rule 16
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.delete(storedToken.id);

      // Generate new access and refresh tokens
      const newAccessToken = this.jwtService.sign({ email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }); // Rule 24
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error(`Refresh token failed: ${(error as Error).message}`, (error as Error).stack); // Rule 3
      throw new UnauthorizedException('Invalid refresh token'); // Rule 16
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const result = await this.refreshTokensRepository.delete({ token: refreshToken });
    if (result.affected === 0) {
      this.logger.warn(`Logout attempt with non-existent refresh token: ${refreshToken}`);
    }
  }
}
