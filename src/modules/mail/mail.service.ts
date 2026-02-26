import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private mailEnabled: boolean;

  constructor(private configService: ConfigService) {
    this.mailEnabled = this.configService.get<boolean>('mail.enabled') ?? false;

    if (this.mailEnabled) {
      const mailConfig = {
        host: this.configService.get<string>('mail.host'),
        port: this.configService.get<number>('mail.port'),
        secure: (this.configService.get<number>('mail.port') ?? 587) === 465, // Use SSL if port is 465
        auth: {
          user: this.configService.get<string>('mail.user'),
          pass: this.configService.get<string>('mail.pass'),
        },
      };

      if (!mailConfig.host || !mailConfig.auth.user || !mailConfig.auth.pass) {
        this.logger.error('Mail service is enabled but configuration is incomplete. Disabling mail.');
        this.mailEnabled = false;
        return;
      }

      this.transporter = nodemailer.createTransport(mailConfig);
      this.logger.log('Mail service initialized.');
      // Rule 43: Do NOT call .verify() on startup
    } else {
      this.logger.warn('Mail service is disabled via configuration.');
    }
  }

  async sendMail(to: string, subject: string, text: string, html?: string): Promise<void> {
    if (!this.mailEnabled || !this.transporter) {
      this.logger.warn(`Mail not sent to ${to}: Mail service is disabled or not configured.`);
      return;
    }

    const mailOptions = {
      from: this.configService.get<string>('mail.from') ?? 'no-reply@myautos.com',
      to,
      subject,
      text,
      html: html || text,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent to ${to}: ${info.messageId}`);
    } catch (error: unknown) { // Rule 3: Catch block error typing
      this.logger.error(`Failed to send email to ${to}: ${(error as Error).message}`, (error as Error).stack);
    }
  }
}
