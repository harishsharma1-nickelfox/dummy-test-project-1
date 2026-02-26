import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { MailService } from '@app/modules/mail/mail.service';
import { UsersService } from '@modules/users/users.service';
import { Notification } from '@modules/notifications/entities/notification.entity';

@Injectable()
export class NotificationListener {
  private readonly logger = new Logger(NotificationListener.name);

  constructor(
    private readonly mailService: MailService,
    private readonly usersService: UsersService,
  ) {}

  @OnEvent('notification.sent')
  async handleNotificationSentEvent(event: NotificationEvent) {
    const notification: Notification = event.payload.notification;
    const sendEmail: boolean = event.payload.sendEmail;

    this.logger.log(`Notification received for user ${notification.userId}: ${notification.title}`);

    // In-app notification is already stored in DB by NotificationsService

    if (sendEmail) {
      const user = await this.usersService.findOne(notification.userId); // Rule 6: findOne returns User | null
      if (user) {
        this.logger.log(`Attempting to send email notification to ${user.email}`);
        this.mailService.sendMail(
          user.email,
          notification.title,
          notification.message,
      } else {
        this.logger.warn(`User ${notification.userId} not found for email notification.`);
      }
    }
  }
}
