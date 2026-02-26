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
        subject: 'Welcome to My Apps!',
        template: 'welcome',
        context: {
          name,
          appName: 'My Apps',
        },
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}`, (error as Error).stack); // RULE 3
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Password Reset Request for My Apps',
        template: 'password-reset',
        context: {
          name,
          resetLink,
          appName: 'My Apps',
        },
      });
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}`, (error as Error).stack); // RULE 3
    }
  }

  async sendNotification(to: string, subject: string, templateName: string, context: Record<string, any>): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        template: templateName,
        context: {
          ...context,
          appName: 'My Apps',
        },
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`);
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to} (subject: ${subject})`, (error as Error).stack); // RULE 3
    }
  }
}
