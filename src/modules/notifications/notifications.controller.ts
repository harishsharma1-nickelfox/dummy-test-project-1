import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { NotificationsService } from '@modules/notifications/notifications.service';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { Request as ExpressRequest } from 'express';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { Pagination } from 'nestjs-typeorm-paginate';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send')
  @HttpCode(HttpStatus.CREATED)
  async sendNotification(
    @Body() sendNotificationDto: SendNotificationDto,
    @Req() req: ExpressRequest,
  ): Promise<Notification> {
    const user = req.user as { id: string };
    return this.notificationsService.sendNotification(sendNotificationDto, user.id);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getNotifications(
    @Req() req: ExpressRequest,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit = 10,
  ): Promise<Pagination<Notification>> {
    const user = req.user as { id: string };
    return this.notificationsService.getNotifications(user.id, { page, limit });
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @Param('id') id: string,
    @Req() req: ExpressRequest,
  ): Promise<Notification> {
    const user = req.user as { id: string };
    return this.notificationsService.markAsRead(id, user.id);
  }
}
