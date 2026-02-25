import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Upload } from './upload.entity';

@Injectable()
export class UploadRepository {
  constructor(
    @InjectRepository(Upload)
    private readonly repository: Repository<Upload>,
  ) {}

  async findWithPagination(
    page: number,
    limit: number,
  ): Promise<[Upload[], number]> {
    const [result, total] = await this.repository
      .createQueryBuilder('upload')
      .where('upload.deletedAt IS NULL')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return [result, total];
  }

  async findByName(name: string): Promise<Upload | null> {
    return this.repository
      .createQueryBuilder('upload')
      .where('upload.name = :name', { name })
      .andWhere('upload.deletedAt IS NULL')
      .getOne();
  }

  async findActive(): Promise<Upload[]> {
    return this.repository
      .createQueryBuilder('upload')
      .where('upload.deletedAt IS NULL')
      .getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('upload')
      .update(Upload)
      .set({ deletedAt: new Date() })
      .where('id = :id', { id })
      .execute();
  }

  async restore(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder('upload')
      .update(Upload)
      .set({ deletedAt: null })
      .where('id = :id', { id })
      .execute();
  }

  createQueryBuilder(): SelectQueryBuilder<Upload> {
    return this.repository.createQueryBuilder('upload');
  }
}
