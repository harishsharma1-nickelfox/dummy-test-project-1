import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { IPaginationOptions, Pagination, paginate } from 'nestjs-typeorm-paginate';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private eventEmitter: EventEmitter2,
  ) {}

  async sendNotification(sendNotificationDto: SendNotificationDto, userId: string): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      title: sendNotificationDto.title,
      message: sendNotificationDto.message,
      type: sendNotificationDto.type,
      isRead: false,
    });

    const savedNotification = await this.notificationRepository.save(notification);

    // Dispatch event for in-app and email notifications
    this.eventEmitter.emit(
      'notification.sent',
      new NotificationEvent({
        notification: savedNotification,
        sendEmail: sendNotificationDto.sendEmail ?? false, // Rule 44: Coalesce boolean
      }),

    return savedNotification;
  }

  async getNotifications(userId: string, options: IPaginationOptions): Promise<Pagination<Notification>> {
    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC');

    return paginate<Notification>(queryBuilder, options);
  }

  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    let notification: Notification | null = await this.notificationRepository.findOne({
      where: { id: notificationId, userId },
    }); // Rule 33: Type as Notification | null

    if (!notification) {
      throw new NotFoundException(`Notification #${notificationId} not found or not authorized`);
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      return this.notificationRepository.save(notification);
    }
    return notification;
  }
}
