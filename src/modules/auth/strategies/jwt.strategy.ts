import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';
import { Role } from '@modules/users/entities/role.entity';

export interface JwtPayload {
  email: string;
  sub: string;
  roles: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET env var is not set. Add it to .env');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    // Ensure roles are correctly typed as Role[]
    const roles: Role[] = payload.roles.map((roleName: string) => {
      const role = new Role();
      role.name = roleName as any; // Cast to any to match RoleEnum type
      return role;
    });

    return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, isActive: user.isActive, roles: roles };
  }
}
