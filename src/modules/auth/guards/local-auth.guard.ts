import { Injectable, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common'; // Rule 16
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  private readonly logger = new Logger(LocalAuthGuard.name); // Rule 20, Rule 29

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context) as boolean | Promise<boolean>; // Rule 5
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      this.logger.warn(`Local authentication failed: ${info?.message || err?.message || 'Unknown error'}`);
      throw err || new UnauthorizedException('Invalid credentials'); // Rule 16
    }
    return user;
  }
}
