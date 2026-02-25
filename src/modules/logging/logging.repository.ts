import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Logging } from './logging.entity';

@Injectable()
export class LoggingRepository {
  constructor(
    @InjectRepository(Logging)
    private readonly repository: Repository<Logging>,
  ) {}

  async findWithPagination(
    page: number,
    limit: number,
  ): Promise<[Logging[], number]> {
    const [logs, count] = await this.repository
      .createQueryBuilder('logging')
      .where('logging.deletedAt IS NULL')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return [logs, count];
  }

  async findByName(name: string): Promise<Logging | null> {
    return this.repository
      .createQueryBuilder('logging')
      .where('logging.name = :name', { name })
      .andWhere('logging.deletedAt IS NULL')
      .getOne();
  }

  async findActive(): Promise<Logging[]> {
    return this.repository
      .createQueryBuilder('logging')
      .where('logging.deletedAt IS NULL')
      .getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('logging')
      .update(Logging)
      .set({ deletedAt: new Date() })
      .where('id = :id', { id })
      .execute();
  }

  async restore(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('logging')
      .update(Logging)
      .set({ deletedAt: null })
      .where('id = :id', { id })
      .execute();
  }

  createQueryBuilder(): SelectQueryBuilder<Logging> {
    return this.repository.createQueryBuilder('logging');
  }

  async findWithFilter(
    page: number,
    limit: number,
    filter: { [key: string]: any },
  ): Promise<[Logging[], number]> {
    const query = this.repository
      .createQueryBuilder('logging')
      .where('logging.deletedAt IS NULL');

    Object.keys(filter).forEach((key) => {
      query.andWhere(`logging.${key} = :${key}`, { [key]: filter[key] });
    });

    const [logs, count] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return [logs, count];
  }

  async countAll(): Promise<number> {
    return this.repository
      .createQueryBuilder('logging')
      .where('logging.deletedAt IS NULL')
      .getCount();
  }
}
