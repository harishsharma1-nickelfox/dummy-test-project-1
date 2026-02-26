import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AbstractHttpAdapter, HttpAdapterHost } from '@nestjs/core';
import { isObject } from 'lodash'; // Rule 30

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly httpAdapterHost: AbstractHttpAdapter) {}

  catch(exception: HttpException, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();

    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorObj = isObject(exceptionResponse)
      ? (exceptionResponse as Record<string, any>) // Rule 30
      : { message: exceptionResponse };

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(request),
      method: request.method,
      ...errorObj, // Rule 30
    };

    this.logger.error(
      `HTTP Exception: ${status} - ${JSON.stringify(errorResponse)}`,
      (exception as Error).stack, // Rule 3

    httpAdapter.reply(response, errorResponse, status);
  }
}
