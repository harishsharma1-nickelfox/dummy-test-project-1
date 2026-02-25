import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger as WinstonLogger } from 'winston';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: WinstonLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url, body, query } = request;
    const now = Date.now();

    this.logger.info(`Request: ${method} ${url} - Body: ${JSON.stringify(body)} - Query: ${JSON.stringify(query)}`);

    return next.handle().pipe(
      tap(
        (data) => {
          const response = context.switchToHttp().getResponse();
          const statusCode = response.statusCode;
          this.logger.info(`Response: ${method} ${url} - Status: ${statusCode} - ${Date.now() - now}ms`);
        },
        (error) => {
          this.logger.error(`Error: ${method} ${url} - Message: ${(error as Error).message} - Stack: ${(error as Error).stack} - ${Date.now() - now}ms`);
        },
      ),
    );
  }
}
