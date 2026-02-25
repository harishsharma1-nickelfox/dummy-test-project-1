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
import { UploadService } from './upload.service';
import { CreateUploadDto } from './dto/create-upload.dto';
import { UpdateUploadDto } from './dto/update-upload.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('upload')
@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly service: UploadService) {}

  @Get()
  @ApiOperation({ summary: 'Get all upload' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Get all upload' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    try {
      return await this.service.findAll(page, limit);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get upload by ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Get upload by ID' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Upload not found' })
  async findOne(@Param('id') id: string) {
    try {
      const upload = await this.service.findOne(id);
      if (!upload) {
        throw new HttpException('Upload not found', HttpStatus.NOT_FOUND);
      }
      return upload;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiOperation({ summary: 'Create upload' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Upload created' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async create(@Body() dto: CreateUploadDto) {
    try {
      return await this.service.create(dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update upload' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Upload updated' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Upload not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateUploadDto) {
    try {
      const upload = await this.service.findOne(id);
      if (!upload) {
        throw new HttpException('Upload not found', HttpStatus.NOT_FOUND);
      }
      return await this.service.update(id, dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete upload' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Upload deleted' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Upload not found' })
  async remove(@Param('id') id: string) {
    try {
      const upload = await this.service.findOne(id);
      if (!upload) {
        throw new HttpException('Upload not found', HttpStatus.NOT_FOUND);
      }
      await this.service.remove(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
