import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common'; // Rule 16, 29
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service'; // Rule 25
import { User } from '@modules/users/entities/user.entity'; // Rule 25
import { Role } from '@modules/users/entities/role.entity'; // Rule 37

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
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
    if (!user) {
      throw new UnauthorizedException();
    }
    // Rule 38: Ensure roles are correctly typed as Role objects
    // The payload might contain just role names, so we need to ensure the user object has full Role entities
    // Since user is fetched with relations: ['roles'], it should already have the full Role objects.
    return user;
  }
}
