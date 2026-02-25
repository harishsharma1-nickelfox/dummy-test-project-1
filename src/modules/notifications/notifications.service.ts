import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notifications } from './notifications.entity';
import { CreateNotificationsDto } from './dto/create-notifications.dto';
import { UpdateNotificationsDto } from './dto/update-notifications.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notifications)
    private repository: Repository<Notifications>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<Notifications[]> {
    return this.repository.find({
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Notifications> {
    const notification = await this.repository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    return notification;
  }

  async create(dto: CreateNotificationsDto): Promise<Notifications> {
    try {
      return await this.repository.save(dto);
    } catch (error) {
      throw new BadRequestException('Failed to create notification');
    }
  }

  async update(id: string, dto: UpdateNotificationsDto): Promise<Notifications> {
    const notification = await this.repository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    try {
      await this.repository.update({ id }, dto);
      return await this.repository.findOne({ where: { id } });
    } catch (error) {
      throw new BadRequestException('Failed to update notification');
    }
  }

  async remove(id: string): Promise<void> {
    const notification = await this.repository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    try {
      await this.repository.softDelete(id);
    } catch (error) {
      throw new BadRequestException('Failed to delete notification');
    }
  }
}
