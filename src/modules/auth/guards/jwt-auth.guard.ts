import { Injectable } from '@nestjs/common';
import { ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    try {
      await super.canActivate(context);
      return true;
    } catch (error) {
      response.status(401).json({ message: 'Unauthorized' });
      return false;
    }
  }

  handleRequest(err: any, user: any, info: any): any {
    if (err || !user) {
      throw err || new Error('Unauthorized');
    }
    return user;
  }
}
