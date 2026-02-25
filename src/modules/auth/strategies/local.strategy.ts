import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common'; // Rule 16
import { AuthService } from '@modules/auth/auth.service';
import { User } from '@modules/users/entities/user.entity';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(private authService: AuthService) {
    super({
      usernameField: 'email',
    });
  }

  async validate(email: string, password: string): Promise<User> {
    const user = await this.authService.validateUser(email, password); // Rule 6
    if (!user) {
      throw new UnauthorizedException('Invalid credentials'); // Rule 16
    }
    return user;
  }
}
