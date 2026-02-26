import { Injectable, UnauthorizedException, Logger } from '@nestjs/common'; // Rule 16
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';
import { User } from '@modules/users/entities/user.entity';

export interface JwtPayload {
  email: string;
  sub: string;
  roles: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly logger = new Logger(JwtStrategy.name); // Rule 20, Rule 29

  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET env var is not set. Add it to .env'); // Rule 26
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret, // Rule 26
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.usersService.findOne(payload.sub); // Rule 6
    if (!user) {
      throw new UnauthorizedException('User not found'); // Rule 16
    }
    // Rule 38: Ensure roles are correctly typed. User entity already eager loads roles.
    // The payload roles are just strings, but the user object from DB will have full Role entities.
    // We return the full User object from the database.
    return user;
  }
}
