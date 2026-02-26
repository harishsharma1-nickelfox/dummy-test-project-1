import { Module } from '@nestjs/common';
import { NotificationsService } from '@modules/notifications/notifications.service';
import { NotificationsController } from '@modules/notifications/notifications.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { NotificationListener } from '@modules/notifications/listeners/notification.listener';
import { UsersModule } from '@modules/users/users.module';
import { MailModule } from '@app/modules/mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    UsersModule, // To get user details for email notifications
    MailModule, // To send email notifications
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationListener],
  exports: [NotificationsService],
})
export class NotificationsModule {}
