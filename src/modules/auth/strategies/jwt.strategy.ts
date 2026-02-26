import { Injectable, UnauthorizedException, Logger } from '@nestjs/common'; // Rule 16
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly logger = new Logger(JwtStrategy.name); // Rule 29

  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET'); // Rule 14b
    if (!secret) {
      throw new Error('JWT_SECRET env var is not set. Add it to .env'); // Rule 26
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any): Promise<User> {
    const user = await this.usersService.findOne(payload.sub); // Rule 6
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive'); // Rule 16
    }

    // Rule 38: Ensure roles are correctly typed as Role objects
    // Since user.roles is eagerly loaded, it should already be an array of Role entities.
    // If payload.roles were used, it would need to be mapped to Role objects.
    // For now, we trust the eager loading from usersService.findOne.
    return user;
  }
}
