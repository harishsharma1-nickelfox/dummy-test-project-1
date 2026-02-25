import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  Inject, // Rule 23
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston'; // Rule 23
import { Logger as WinstonLogger } from 'winston'; // Rule 23

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly nestLogger = new Logger(LoggingInterceptor.name);

  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: WinstonLogger, // Rule 23
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, url } = req;
    const now = Date.now();

    this.winstonLogger.info(`Request ${method} ${url} received...`); // Rule 29

    return next.handle().pipe(
      tap(() => {
        const res = context.switchToHttp().getResponse();
        const { statusCode } = res;
        this.winstonLogger.info(
          `Response ${method} ${url} - Status: ${statusCode} - ${Date.now() - now}ms`, // Rule 29
        );
      }),
      tap(null, (error) => {
        this.winstonLogger.error(
          `Error ${method} ${url} - ${error.message} - ${Date.now() - now}ms`, // Rule 29
          (error as Error).stack, // Rule 3
        );
      }),
    );
  }
}
