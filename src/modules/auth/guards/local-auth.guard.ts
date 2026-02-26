import { Injectable, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common'; // Rule 16
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  private readonly logger = new Logger(LocalAuthGuard.name); // Rule 29

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const result = (await super.canActivate(context)) as boolean;
    if (!result) {
      throw new UnauthorizedException('Invalid credentials'); // Rule 16
    }
    return result;
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      this.logger.warn(`Local authentication failed: ${info?.message || err?.message || 'Unknown error'}`);
      throw err || new UnauthorizedException('Invalid credentials'); // Rule 16
    }
    return user;
  }
}
