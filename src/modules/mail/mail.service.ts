import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private mailerService: MailerService) {}

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Welcome to my_appss!',
        template: 'welcome',
        context: {
          name,
        },
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}: ${(error as Error).message}`, (error as Error).stack);
      throw error;
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Password Reset Request for my_appss',
        template: 'password-reset',
        context: {
          name,
          resetLink,
        },
      });
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}: ${(error as Error).message}`, (error as Error).stack);
      throw error;
    }
  }

  async sendNotification(to: string, subject: string, content: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        html: content,
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`);
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}: ${(error as Error).message}`, (error as Error).stack);
      throw error;
    }
  }
}
