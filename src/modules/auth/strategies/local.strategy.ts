import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common'; // Rule 16, 29
import { AuthService } from '@modules/auth/auth.service'; // Rule 25
import { User } from '@modules/users/entities/user.entity'; // Rule 25
import { Role } from '@modules/users/entities/role.entity'; // Rule 37

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(LocalStrategy.name); // Rule 29

  constructor(private authService: AuthService) {
    super({ usernameField: 'email' });
  }

  async validate(email: string, password: string): Promise<User> {
    const user = await this.authService.validateUser(email, password); // Rule 6
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }
}
