import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger as WinstonLogger } from 'winston';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: WinstonLogger,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const { method, url, body, query } = req;
    const now = Date.now();

    this.winstonLogger.info(`Incoming Request: ${method} ${url}`, {
      method,
      url,
      body: JSON.stringify(body),
      query: JSON.stringify(query),
      timestamp: new Date().toISOString(),
    });

    return next.handle().pipe(
      tap((data) => {
        const res = context.switchToHttp().getResponse();
        const { statusCode } = res;
        const responseTime = Date.now() - now;

        this.winstonLogger.info(`Outgoing Response: ${method} ${url} - ${statusCode} - ${responseTime}ms`, {
          method,
          url,
          statusCode,
          responseTime,
          response: JSON.stringify(data),
          timestamp: new Date().toISOString(),
        });
      }),
  }
}
