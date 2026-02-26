import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger, Inject } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger as WinstonLogger } from 'winston';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly nestLogger = new Logger(LoggingInterceptor.name);

  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: WinstonLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, url, body, query } = req;
    const now = Date.now();

    this.logger.info(`Request: ${method} ${url}`, { body, query });

    return next.handle().pipe(
      tap((data) => {
        const res = context.switchToHttp().getResponse();
        const { statusCode } = res;
        const responseTime = Date.now() - now;
        this.logger.info(`Response: ${method} ${url} - ${statusCode} - ${responseTime}ms`, { data });
      }),
      tap(null, (error) => {
        const res = context.switchToHttp().getResponse();
        const statusCode = error.status || res.statusCode || 500;
        const responseTime = Date.now() - now;
        this.logger.error(`Error: ${method} ${url} - ${statusCode} - ${responseTime}ms`, {
          message: error.message,
          stack: (error as Error).stack,
          error,
        });
      }),
    );
  }
}
