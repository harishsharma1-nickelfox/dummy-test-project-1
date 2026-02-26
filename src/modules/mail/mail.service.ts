import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name); // Rule 20, Rule 29

  constructor(private mailerService: MailerService) {}

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Welcome to my_appss!',
        template: 'welcome', // The .hbs file name
        context: {
          name,
          appName: 'my_appss',
        },
      });
      this.logger.log(`Welcome email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}`, (error as Error).stack); // Rule 3
      throw error;
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Password Reset Request for my_appss',
        template: 'password-reset', // The .hbs file name
        context: {
          name,
          resetLink,
          appName: 'my_appss',
        },
      });
      this.logger.log(`Password reset email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}`, (error as Error).stack); // Rule 3
      throw error;
    }
  }

  async sendNotification(to: string, subject: string, content: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        html: `<p>${content}</p>`,
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}`, (error as Error).stack); // Rule 3
      throw error;
    }
  }
}
