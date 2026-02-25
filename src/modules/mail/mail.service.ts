import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mail } from './mail.entity';
import { CreateMailDto } from './dto/create-mail.dto';
import { UpdateMailDto } from './dto/update-mail.dto';

@Injectable()
export class MailService {
  constructor(
    @InjectRepository(Mail)
    private readonly repository: Repository<Mail>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<Mail[]> {
    return this.repository.find({
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Mail> {
    const mail = await this.repository.findOne({ where: { id } });
    if (!mail) {
      throw new NotFoundException(`Mail with id ${id} not found`);
    }
    return mail;
  }

  async create(dto: CreateMailDto): Promise<Mail> {
    try {
      const mail = this.repository.create(dto);
      return await this.repository.save(mail);
    } catch (error) {
      throw new BadRequestException('Invalid data');
    }
  }

  async update(id: string, dto: UpdateMailDto): Promise<Mail> {
    const mail = await this.repository.findOne({ where: { id } });
    if (!mail) {
      throw new NotFoundException(`Mail with id ${id} not found`);
    }
    try {
      Object.assign(mail, dto);
      return await this.repository.save(mail);
    } catch (error) {
      throw new BadRequestException('Invalid data');
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.repository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Mail with id ${id} not found`);
    }
  }
}
