import { Injectable } from '@nestjs/common';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auth } from './auth.entity';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth)
    private readonly repository: Repository<Auth>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<Auth[]> {
    return this.repository.find({
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Auth> {
    const auth = await this.repository.findOne({ where: { id } });
    if (!auth) {
      throw new NotFoundException(`Auth with id ${id} not found`);
    }
    return auth;
  }

  async create(dto: CreateAuthDto): Promise<Auth> {
    const existingAuth = await this.repository.findOne({ where: { ...dto } });
    if (existingAuth) {
      throw new BadRequestException('Auth already exists');
    }
    return this.repository.save(dto);
  }

  async update(id: string, dto: UpdateAuthDto): Promise<Auth> {
    const existingAuth = await this.repository.findOne({ where: { id } });
    if (!existingAuth) {
      throw new NotFoundException(`Auth with id ${id} not found`);
    }
    return this.repository.save({ ...existingAuth, ...dto });
  }

  async remove(id: string): Promise<void> {
    const result = await this.repository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Auth with id ${id} not found`);
    }
  }
}
