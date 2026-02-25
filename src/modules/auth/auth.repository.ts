import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Auth } from './auth.entity';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectRepository(Auth)
    private readonly repository: Repository<Auth>,
  ) {}

  async findWithPagination(
    page: number,
    limit: number,
  ): Promise<[Auth[], number]> {
    const [result, total] = await this.repository
      .createQueryBuilder('auth')
      .where('auth.deletedAt IS NULL')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return [result, total];
  }

  async findByName(name: string): Promise<Auth | null> {
    return this.repository
      .createQueryBuilder('auth')
      .where('auth.name = :name', { name })
      .andWhere('auth.deletedAt IS NULL')
      .getOne();
  }

  async findActive(): Promise<Auth[]> {
    return this.repository
      .createQueryBuilder('auth')
      .where('auth.deletedAt IS NULL')
      .getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('auth')
      .update()
      .set({ deletedAt: new Date() })
      .where('id = :id', { id })
      .execute();
  }

  async restore(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('auth')
      .update()
      .set({ deletedAt: null })
      .where('id = :id', { id })
      .execute();
  }

  createQueryBuilder(): SelectQueryBuilder<Auth> {
    return this.repository.createQueryBuilder('auth');
  }
}
