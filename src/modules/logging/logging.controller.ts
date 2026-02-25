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
import { LoggingService } from './logging.service';
import { CreateLoggingDto } from './dto/create-logging.dto';
import { UpdateLoggingDto } from './dto/update-logging.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('logging')
@Controller('logging')
@UseGuards(JwtAuthGuard)
export class LoggingController {
  constructor(private readonly service: LoggingService) {}

  @Get()
  @ApiOperation({ summary: 'Get all logging' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Logging retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    try {
      return await this.service.findAll(page, limit);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get logging by ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Logging retrieved successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Logging not found' })
  async findOne(@Param('id') id: string) {
    try {
      const logging = await this.service.findOne(id);
      if (!logging) {
        throw new HttpException('Logging not found', HttpStatus.NOT_FOUND);
      }
      return logging;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiOperation({ summary: 'Create logging' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Logging created successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async create(@Body() dto: CreateLoggingDto) {
    try {
      return await this.service.create(dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update logging' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Logging updated successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Logging not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateLoggingDto) {
    try {
      const logging = await this.service.findOne(id);
      if (!logging) {
        throw new HttpException('Logging not found', HttpStatus.NOT_FOUND);
      }
      return await this.service.update(id, dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete logging' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Logging deleted successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Logging not found' })
  async remove(@Param('id') id: string) {
    try {
      const logging = await this.service.findOne(id);
      if (!logging) {
        throw new HttpException('Logging not found', HttpStatus.NOT_FOUND);
      }
      await this.service.remove(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
