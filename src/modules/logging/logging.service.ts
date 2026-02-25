import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Logging } from './logging.entity';
import { CreateLoggingDto } from './dto/create-logging.dto';
import { UpdateLoggingDto } from './dto/update-logging.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

@Injectable()
export class LoggingService {
  constructor(
    @InjectRepository(Logging)
    private readonly repository: Repository<Logging>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<Logging[]> {
    return this.repository.find({
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Logging> {
    const logging = await this.repository.findOne({ where: { id } });
    if (!logging) {
      throw new NotFoundException(`Logging with id ${id} not found`);
    }
    return logging;
  }

  async create(dto: CreateLoggingDto): Promise<Logging> {
    try {
      return await this.repository.save(dto);
    } catch (error) {
      throw new BadRequestException('Invalid data');
    }
  }

  async update(id: string, dto: UpdateLoggingDto): Promise<Logging> {
    const logging = await this.repository.findOne({ where: { id } });
    if (!logging) {
      throw new NotFoundException(`Logging with id ${id} not found`);
    }
    try {
      await this.repository.update({ id }, dto);
      return await this.repository.findOne({ where: { id } });
    } catch (error) {
      throw new BadRequestException('Invalid data');
    }
  }

  async remove(id: string): Promise<void> {
    const logging = await this.repository.findOne({ where: { id } });
    if (!logging) {
      throw new NotFoundException(`Logging with id ${id} not found`);
    }
    await this.repository.softDelete(id);
  }
}
