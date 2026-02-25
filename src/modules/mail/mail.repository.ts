import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Mail } from './mail.entity';

@Injectable()
export class MailRepository {
  constructor(
    @InjectRepository(Mail)
    private readonly repository: Repository<Mail>,
  ) {}

  async findWithPagination(
    page: number,
    limit: number,
  ): Promise<[Mail[], number]> {
    const [mails, count] = await this.repository
      .createQueryBuilder('mail')
      .where('mail.deletedAt IS NULL')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return [mails, count];
  }

  async findByName(name: string): Promise<Mail | null> {
    return this.repository
      .createQueryBuilder('mail')
      .where('mail.name = :name', { name })
      .andWhere('mail.deletedAt IS NULL')
      .getOne();
  }

  async findActive(): Promise<Mail[]> {
    return this.repository
      .createQueryBuilder('mail')
      .where('mail.deletedAt IS NULL')
      .getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('mail')
      .update(Mail)
      .set({ deletedAt: new Date() })
      .where('id = :id', { id })
      .execute();
  }

  async restore(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('mail')
      .update(Mail)
      .set({ deletedAt: null })
      .where('id = :id', { id })
      .execute();
  }

  createQueryBuilder(): SelectQueryBuilder<Mail> {
    return this.repository.createQueryBuilder('mail');
  }
}
