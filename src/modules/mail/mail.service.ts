import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly mailFrom: string;

  constructor(
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {
    this.mailFrom = configService.get<string>('MAIL_FROM') || 'no-reply@example.com';
  }

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        from: this.mailFrom,
        subject: 'Welcome to MyScaff!',
        template: 'welcome',
        context: {
          name,
        },
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3: Catch blocks
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        from: this.mailFrom,
        subject: 'Password Reset Request',
        template: 'password-reset',
        context: {
          name,
          resetLink,
        },
      });
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3: Catch blocks
    }
  }

  async sendNotification(to: string, subject: string, content: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        from: this.mailFrom,
        subject,
        html: content, // Assuming content is HTML
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`);
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3: Catch blocks
    }
  }
}
