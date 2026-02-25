import { Injectable, UnauthorizedException } from '@nestjs/common'; // Rule 16
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37

export interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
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
      secretOrKey: secret, // Rule 26
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user: User | null = await this.usersService.findOne(payload.sub); // Rule 6, 33

    if (!user) {
      throw new UnauthorizedException(); // Rule 16
    }

    // Rule 38: Ensure roles are correctly typed as Role objects if needed,
    // or ensure the User entity's roles property can accept string[] if that's the intent.
    // For simplicity, we'll ensure the user object returned has the full Role entities.
    // The usersService.findOne already loads relations.
    return user;
  }
}
