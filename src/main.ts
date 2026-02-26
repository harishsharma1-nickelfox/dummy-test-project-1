import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser'; // Rule 9
import helmet from 'helmet';
import { HttpAdapterHost, AbstractHttpAdapter } from '@nestjs/core';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '@common/interceptors/response-transform.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') ?? 3000; // Rule 14b
  const logger = new Logger('Bootstrap'); // Rule 29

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
  app.useGlobalFilters(new HttpExceptionFilter(httpAdapter as AbstractHttpAdapter));

  // Global Interceptors
  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor(logger)); // Rule 35

  // Security
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: true, // Allow all origins for simplicity, configure in production
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  // Cookie Parser
  app.use(cookieParser()); // Rule 9

  // Set global prefix for API versioning
  app.setGlobalPrefix('api/v1');

  await app.listen(port, () => {
    logger.log(`Application running on port ${port}`); // Rule 29
    logger.log(`API documentation available at http://localhost:${port}/api/v1/`);
  });
}
bootstrap();
