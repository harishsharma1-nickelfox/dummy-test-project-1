import {
  Catch,
  HttpException,
  ArgumentsHost,
  Logger,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { HttpAdapterHost } from '@nestjs/core';
import { isObject } from 'lodash'; // Rule 30

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal Server Error';

    // Rule 30: Ensure exceptionResponse is an object before spreading
    const errorObj = isObject(exceptionResponse)
      ? (exceptionResponse as Record<string, any>)
      : { message: exceptionResponse };

    const responseBody = {
      statusCode: httpStatus,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(request),
      method: request.method,
      ...errorObj, // Rule 30
    };

    this.logger.error(
      `HTTP Status: ${httpStatus} - Path: ${request.url} - Method: ${request.method} - Error: ${
        (exception as Error).message
      }`, // Rule 3
      (exception as Error).stack, // Rule 3
    );

    httpAdapter.reply(response, responseBody, httpStatus);
  }
}
