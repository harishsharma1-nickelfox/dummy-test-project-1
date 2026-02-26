import { Module } from '@nestjs/common';
import { AppController } from '@app/app.controller';
import { AppService } from '@app/app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { format } from 'winston';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { UsersModule } from '@modules/users/users.module';
import { AuthModule } from '@modules/auth/auth.module';
import { MailModule } from '@modules/mail/mail.module';
import { UploadsModule } from '@modules/uploads/uploads.module';
import { HealthModule } from '@modules/health/health.module';
import configuration from '@app/config/configuration';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3',
        database: configService.get<string>('DATABASE_URL') ?? './data/my_appss.db',
        entities: [User, Role, RefreshToken, FileUpload],
        synchronize: false, // Never use synchronize in production
        autoLoadEntities: true,
      }),
    }),
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        level: configService.get<string>('LOG_LEVEL') ?? 'info',
        format: format.combine(
          format.timestamp(),
          format.json(),
          format.colorize({ all: true }),
        ),
        transports: [
          new winston.transports.Console({
            format: format.combine(
              format.timestamp(),
              format.ms(),
              format.colorize(),
              format.printf(({ level, message, timestamp, ms }) => {
                return `${timestamp} ${level}: ${message} ${ms}`;
              }),
            ),
          }),
          // Add file transports for production
          // new winston.transports.File({ filename: 'error.log', level: 'error' }),
          // new winston.transports.File({ filename: 'combined.log' }),
        ],
      }),
    }),
    TerminusModule,
    HttpModule, // Required for HttpHealthIndicator
    UsersModule,
    AuthModule,
    MailModule,
    UploadsModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
