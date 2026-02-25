import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { MailService } from './mail.service';
import { CreateMailDto } from './dto/create-mail.dto';
import { UpdateMailDto } from './dto/update-mail.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('mail')
@Controller('mail')
@UseGuards(JwtAuthGuard)
export class MailController {
  constructor(private readonly service: MailService) {}

  @Get()
  @ApiOperation({ summary: 'Get all mail' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Mail list' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<any> {
    try {
      return await this.service.findAll(page, limit);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get mail by ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Mail details' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Mail not found' })
  async findOne(@Param('id') id: string): Promise<any> {
    try {
      const mail = await this.service.findOne(id);
      if (!mail) {
        throw new HttpException('Mail not found', HttpStatus.NOT_FOUND);
      }
      return mail;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiOperation({ summary: 'Create mail' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Mail created' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async create(@Body() dto: CreateMailDto): Promise<any> {
    try {
      return await this.service.create(dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update mail' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Mail updated' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Mail not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMailDto,
  ): Promise<any> {
    try {
      const mail = await this.service.findOne(id);
      if (!mail) {
        throw new HttpException('Mail not found', HttpStatus.NOT_FOUND);
      }
      return await this.service.update(id, dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete mail' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Mail deleted' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Mail not found' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      const mail = await this.service.findOne(id);
      if (!mail) {
        throw new HttpException('Mail not found', HttpStatus.NOT_FOUND);
      }
      await this.service.remove(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
