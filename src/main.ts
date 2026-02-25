import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { HttpAdapterHost } from '@nestjs/core';
import { AllExceptionsFilter } from '@common/filters/http-exception.filter';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Global Pipes
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));

  // CORS
  app.enableCors({
    origin: true, // Allow all origins for simplicity in example, configure specifically in production
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Allow cookies to be sent
  });

  // Cookie Parser
  app.use(cookieParser());

  // Global Logger (Winston)
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  // Global Exception Filter
  const httpAdapterHost = app.get(HttpAdapterHost); // Get the full HttpAdapterHost instance
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapterHost)); // Pass the instance

  // Global Interceptors
  // LoggingInterceptor is registered globally in AppModule via APP_INTERCEPTOR
  // and will correctly receive the WinstonLogger instance via DI.
  // No manual instantiation here.

  const port = configService.get<number>('PORT') ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
