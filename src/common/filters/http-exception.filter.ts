import {
  Catch,
  HttpException,
  ArgumentsHost,
  Logger,
  Inject,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Request, Response } from 'express';
import { isObject } from 'lodash';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger as WinstonLogger } from 'winston';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(
    applicationRef: any,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: WinstonLogger,
  ) {
    super(applicationRef);
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = 500;
    let message = 'Internal server error';
    let errorDetails: Record<string, any> = {};

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (isObject(res)) {
        const errorObj = res as Record<string, any>;
        message = errorObj.message || message;
        errorDetails = { ...errorObj };
      } else {
        message = res as string;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      this.winstonLogger.error(`Unhandled error: ${message}`, {
        stack: (exception as Error).stack,
        path: request.url,
        method: request.method,
      });
    } else {
      this.winstonLogger.error(`Unknown error: ${JSON.stringify(exception)}`, {
        path: request.url,
        method: request.method,
      });
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: message,
      ...errorDetails, // Spread errorDetails after message to allow it to override if present
    };

    this.winstonLogger.error(`HTTP Exception: ${status} - ${message}`, {
      statusCode: status,
      path: request.url,
      method: request.method,
      response: errorResponse,
    });

    response.status(status).json(errorResponse);
  }
}
