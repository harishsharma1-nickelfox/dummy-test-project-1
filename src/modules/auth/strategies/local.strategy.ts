import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '@modules/auth/auth.service';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Import Role entity

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(private authService: AuthService) {
    super({
      usernameField: 'email',
    });
  }

  async validate(email: string, password: string): Promise<User> {
    const user = await this.authService.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // Ensure roles are correctly typed as Role objects
    const userWithRoles: User = {
      ...user,
      roles: user.roles.map((role: Role) => ({ id: role.id, name: role.name, users: [] })), // Map to basic Role objects
    };
    return userWithRoles;
  }
}
