import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AllExceptionsFilter } from '@common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '@common/interceptors/response-transform.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';
import * as cookieParser from 'cookie-parser';
import { WINSTON_MODULE_NEST_PROVIDER, WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger as WinstonLogger } from 'winston';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Use Winston for application logging
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  // Global Pipes
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));

  // Global Filters
  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter, app.get<WinstonLogger>(WINSTON_MODULE_PROVIDER)));

  // Global Interceptors
  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor(app.get<WinstonLogger>(WINSTON_MODULE_PROVIDER)));

  // Prefix all routes with /api/v1
  app.setGlobalPrefix('api/v1');

  // Enable CORS
  app.enableCors({
    origin: true, // Allow all origins for simplicity in example, configure for production
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Allow cookies to be sent
  });

  // Cookie Parser
  app.use(cookieParser());

  const port = process.env.PORT || 3000;
  await app.listen(port);
  app.get<WinstonLogger>(WINSTON_MODULE_PROVIDER).info(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
