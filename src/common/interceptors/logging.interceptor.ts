import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
  Logger as NestLogger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston'; // RULE 23
import { Logger as WinstonLogger } from 'winston'; // RULE 23

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly nestLogger = new NestLogger(LoggingInterceptor.name);

  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: WinstonLogger, // RULE 23
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, user } = request;
    const now = Date.now();

    this.logger.info(`Request: ${method} ${url} - User: ${user?.id || 'Guest'} - Body: ${JSON.stringify(body)}`); // RULE 29

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const { statusCode } = response;
        this.logger.info(`Response: ${method} ${url} - Status: ${statusCode} - ${Date.now() - now}ms`); // RULE 29
      }),
    );
  }
}
