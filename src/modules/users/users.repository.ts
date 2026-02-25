import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Users } from './users.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(Users)
    private readonly repository: Repository<Users>,
  ) {}

  async findWithPagination(
    page: number,
    limit: number,
  ): Promise<[Users[], number]> {
    const [users, count] = await this.repository
      .createQueryBuilder('users')
      .where('users.deletedAt IS NULL')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return [users, count];
  }

  async findByName(name: string): Promise<Users | null> {
    return this.repository
      .createQueryBuilder('users')
      .where('users.name = :name', { name })
      .andWhere('users.deletedAt IS NULL')
      .getOne();
  }

  async findActive(): Promise<Users[]> {
    return this.repository
      .createQueryBuilder('users')
      .where('users.deletedAt IS NULL')
      .getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('users')
      .update(Users)
      .set({ deletedAt: new Date() })
      .where('id = :id', { id })
      .execute();
  }

  async restore(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('users')
      .update(Users)
      .set({ deletedAt: null })
      .where('id = :id', { id })
      .execute();
  }

  createQueryBuilder(): SelectQueryBuilder<Users> {
    return this.repository.createQueryBuilder('users');
  }
}
