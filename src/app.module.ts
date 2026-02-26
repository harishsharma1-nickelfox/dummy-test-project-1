import { Module } from '@nestjs/common';
import { AppController } from '@app/app.controller';
import { AppService } from '@app/app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import configuration from '@app/config/configuration';
import { HealthModule } from '@modules/health/health.module';
import { UsersModule } from '@modules/users/users.module';
import { AuthModule } from '@modules/auth/auth.module';
import { MailModule } from '@modules/mail/mail.module';
import { UploadsModule } from '@modules/uploads/uploads.module';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { utilities as winstonUtilities } from 'nest-winston/dist/winston.utilities';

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
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3', // Rule 13, 52
        database: configService.get<string>('DATABASE_URL') || './data/new_apps.db',
        entities: [
          join(__dirname, '**', '*.entity.{ts,js}'),
        ],
        migrations: [
          join(__dirname, 'migrations', '*.{ts,js}'),
        ],
        synchronize: false, // Rule 13: Never use synchronize in production
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
    }),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.ms(),
            winstonUtilities.format.nestLike('NewApps', { colors: true, prettyPrint: true }),
          ),
        }),
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
        }),
        new winston.transports.File({
          filename: 'logs/combined.log',
          format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
        }),
      ],
    }),
    HealthModule,
    UsersModule,
    AuthModule,
    MailModule,
    UploadsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
