import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '@modules/auth/auth.service';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  async validate(email: string, password: string): Promise<User> {
    const user = await this.authService.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // Ensure roles are loaded if eager loading is not set on the entity
    if (!user.roles) {
      // This should ideally be handled by eager loading in User entity
      // or by fetching user with relations in validateUser
      // For now, we assume eager loading is active as per spec.
    }
    return user;
  }
}
