import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name); // Rule 29

  constructor(
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {
    // Rule 43: Do NOT call .verify() on the MailerService transporter during startup.
    // The app must start gracefully even if the SMTP config is invalid.
  }

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: to,
        subject: 'Welcome to My Node App!',
        template: 'welcome', // The .hbs file name
        context: {
          name: name,
          appName: 'My Node App',
        },
      });
      this.logger.log(`Welcome email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: to,
        subject: 'Password Reset Request for My Node App',
        template: 'password-reset', // The .hbs file name
        context: {
          name: name,
          resetLink: resetLink,
          appName: 'My Node App',
        },
      });
      this.logger.log(`Password reset email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }
  }

  async sendNotification(to: string, subject: string, content: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: to,
        subject: subject,
        html: `<p>${content}</p>`, // Simple HTML content for notifications
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }
  }
}
