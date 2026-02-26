import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston'; // Rule 23
import { Logger as WinstonLogger } from 'winston'; // Rule 23

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly nestLogger = new Logger(LoggingInterceptor.name); // Rule 29

  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: WinstonLogger) {} // Rule 23

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    this.logger.info(`Incoming Request: ${method} ${url}`); // Rule 29

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const { statusCode } = response;
        this.logger.info(`Outgoing Response: ${method} ${url} ${statusCode} - ${Date.now() - now}ms`); // Rule 29
      }, (error) => {
        this.logger.error(`Request Error: ${method} ${url} - ${error.message}`, (error as Error).stack); // Rule 3, 29
      }),
    );
  }
}
