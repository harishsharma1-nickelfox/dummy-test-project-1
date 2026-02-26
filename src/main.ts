import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import { ConfigService } from '@nestjs/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '@common/interceptors/response-transform.interceptor';
import * as cookieParser from 'cookie-parser'; // RULE 9
import helmet from 'helmet';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston'; // RULE 23
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000; // RULE 14b

  // Use Winston for logging (RULE 23, RULE 35)
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  const appLogger = new Logger('Bootstrap'); // RULE 29

  app.setGlobalPrefix('api/v1');
  app.use(cookieParser()); // RULE 9
  app.use(helmet());

  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN') || 'http://localhost:4200',
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor(app.get(WINSTON_MODULE_NEST_PROVIDER))); // RULE 35

  await app.listen(port);
  appLogger.log(`Application is running on: ${await app.getUrl()}`); // RULE 29
}
bootstrap();
