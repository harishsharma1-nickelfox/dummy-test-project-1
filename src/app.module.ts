import { Module } from '@nestjs/common';
import { AppController } from '@app/app.controller';
import { AppService } from '@app/app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston'; // Rule 29
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios'; // Rule 2
import { HealthModule } from '@modules/health/health.module';
import { UsersModule } from '@modules/users/users.module';
import { AuthModule } from '@modules/auth/auth.module';
import { UploadsModule } from '@modules/uploads/uploads.module';
import configuration from '@app/config/configuration';
import { APP_INTERCEPTOR } from '@nestjs/core'; // Added import for APP_INTERCEPTOR
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor'; // Added import for LoggingInterceptor

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'better-sqlite3', // Rule 13, 52
        database: configService.get<string>('DATABASE_URL') ?? './data/new_app.db',
        synchronize: false, // Never use synchronize in production
        autoLoadEntities: true,
        logging: configService.get<string>('NODE_ENV') === 'development' ? ['query', 'error'] : ['error'],
        entities: [__dirname + '/modules/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/migrations/*{.ts,.js}'],
        migrationsRun: false,
      }),
    }),
    WinstonModule.forRoot({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple(),
          ),
        }),
        // Add other transports like file, daily rotate file, etc.
      ],
    }),
    TerminusModule,
    HttpModule, // Rule 2
    HealthModule,
    UsersModule,
    AuthModule,
    UploadsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor, // Registered LoggingInterceptor globally via DI
    },
  ],
})
export class AppModule {}
