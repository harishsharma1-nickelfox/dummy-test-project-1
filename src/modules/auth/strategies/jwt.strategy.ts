import { Injectable, UnauthorizedException, Logger } from '@nestjs/common'; // RULE 16
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';
import { User } from '@modules/users/entities/user.entity'; // RULE 25
import { Role } from '@modules/users/entities/role.entity'; // RULE 38

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET env var is not set. Add it to .env'); // RULE 26
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret, // RULE 26
    });
  }

  async validate(payload: any): Promise<User> {
    const user = await this.usersService.findOne(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Ensure roles are correctly typed as Role[] (RULE 38)
    // The payload.roles will be an array of strings (RoleEnum),
    // but the user object from usersService.findOne already has the full Role entities.
    // We just need to ensure the returned user object has the roles property correctly.
    // Since usersService.findOne fetches relations, user.roles should already be Role[]
    return user;
  }
}
