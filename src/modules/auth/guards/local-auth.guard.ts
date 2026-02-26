import { Injectable, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common'; // RULE 16
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  private readonly logger = new Logger(LocalAuthGuard.name);

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const result = (await super.canActivate(context)) as boolean;
    if (!result) {
      this.logger.warn('Local authentication failed.');
      throw new UnauthorizedException('Invalid credentials');
    }
    return result;
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      this.logger.warn(`Local authentication failed: ${info?.message || err?.message || 'Unknown error'}`);
      throw err || new UnauthorizedException('Invalid credentials');
    }
    return user;
  }
}
