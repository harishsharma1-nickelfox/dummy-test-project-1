import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Notifications } from './notifications.entity';

@Injectable()
export class NotificationsRepository {
  constructor(
    @InjectRepository(Notifications)
    private readonly repository: Repository<Notifications>,
  ) {}

  async findWithPagination(
    page: number,
    limit: number,
  ): Promise<[Notifications[], number]> {
    const [notifications, count] = await this.repository
      .createQueryBuilder('notifications')
      .where('notifications.deletedAt IS NULL')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return [notifications, count];
  }

  async findByName(name: string): Promise<Notifications | null> {
    return this.repository
      .createQueryBuilder('notifications')
      .where('notifications.name = :name', { name })
      .andWhere('notifications.deletedAt IS NULL')
      .getOne();
  }

  async findActive(): Promise<Notifications[]> {
    return this.repository
      .createQueryBuilder('notifications')
      .where('notifications.deletedAt IS NULL')
      .getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('notifications')
      .update(Notifications)
      .set({ deletedAt: new Date() })
      .where('id = :id', { id })
      .execute();
  }

  async restore(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('notifications')
      .update(Notifications)
      .set({ deletedAt: null })
      .where('id = :id', { id })
      .execute();
  }

  createQueryBuilder(): SelectQueryBuilder<Notifications> {
    return this.repository.createQueryBuilder('notifications');
  }
}
