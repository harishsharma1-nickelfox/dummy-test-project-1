import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs'; // Rule 5: Import Observable

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> { // Rule 5: Correct return type
    return super.canActivate(context) as boolean | Promise<boolean>; // Rule 5: Cast return type
  }
}
