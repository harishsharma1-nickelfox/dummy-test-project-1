import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Upload } from './upload.entity';
import { CreateUploadDto } from './dto/create-upload.dto';
import { UpdateUploadDto } from './dto/update-upload.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

@Injectable()
export class UploadService {
  constructor(
    @InjectRepository(Upload)
    private readonly repository: Repository<Upload>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<Upload[]> {
    return this.repository.find({
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Upload> {
    const upload = await this.repository.findOne({ where: { id } });
    if (!upload) {
      throw new NotFoundException(`Upload with id ${id} not found`);
    }
    return upload;
  }

  async create(dto: CreateUploadDto): Promise<Upload> {
    try {
      const upload = this.repository.create(dto);
      return await this.repository.save(upload);
    } catch (error) {
      throw new BadRequestException('Invalid data');
    }
  }

  async update(id: string, dto: UpdateUploadDto): Promise<Upload> {
    const upload = await this.repository.findOne({ where: { id } });
    if (!upload) {
      throw new NotFoundException(`Upload with id ${id} not found`);
    }
    try {
      await this.repository.update({ id }, dto);
      return await this.repository.findOne({ where: { id } });
    } catch (error) {
      throw new BadRequestException('Invalid data');
    }
  }

  async remove(id: string): Promise<void> {
    const upload = await this.repository.findOne({ where: { id } });
    if (!upload) {
      throw new NotFoundException(`Upload with id ${id} not found`);
    }
    await this.repository.softDelete(id);
  }
}
