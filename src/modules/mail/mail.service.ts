import { Injectable, Logger } from '@nestjs/common'; // Rule 29
import { MailerService } from '@nestjs-modules/mailer'; // Rule 25

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name); // Rule 29

  constructor(private readonly mailerService: MailerService) {}

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Welcome to New Apps!',
        template: 'welcome', // Name of the .hbs template file
        context: {
          name,
        },
      });
      this.logger.log(`Welcome email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3, 29
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Password Reset Request',
        template: 'password-reset', // Name of the .hbs template file
        context: {
          name,
          resetLink,
        },
      });
      this.logger.log(`Password reset email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3, 29
    }
  }

  async sendNotification(to: string, subject: string, content: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        html: content,
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3, 29
    }
  }
}
