import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { MailService } from '@modules/mail/mail.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as path from 'path';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('MAIL_HOST') ?? 'smtp.example.com', // Rule 14b
          port: configService.get<number>('MAIL_PORT') ?? 587, // Rule 14b
          secure: false, // Use 'true' for 465, 'false' for other ports
          auth: {
            user: configService.get<string>('MAIL_USER') ?? 'user@example.com', // Rule 14b
            pass: configService.get<string>('MAIL_PASSWORD') ?? 'password', // Rule 14b
          },
        },
        defaults: {
          from: configService.get<string>('MAIL_FROM') ?? '"No Reply" <no-reply@example.com>', // Rule 14b
        },
        template: {
          dir: path.join(__dirname, '..', '..', 'templates', 'mail'),
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService], // Rule 11: MailModule MUST have MailService in its exports array.
})
export class MailModule {}
