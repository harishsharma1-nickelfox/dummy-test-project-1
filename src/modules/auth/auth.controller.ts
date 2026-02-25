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
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
@UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Get()
  @ApiOperation({ summary: 'Get all auth' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Get all auth' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    try {
      return await this.service.findAll(page, limit);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get auth by ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Get auth by ID' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Auth not found' })
  async findOne(@Param('id') id: string) {
    try {
      const auth = await this.service.findOne(id);
      if (!auth) {
        throw new HttpException('Auth not found', HttpStatus.NOT_FOUND);
      }
      return auth;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiOperation({ summary: 'Create auth' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Create auth' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' })
  async create(@Body() dto: CreateAuthDto) {
    try {
      return await this.service.create(dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update auth' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Update auth' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Auth not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateAuthDto) {
    try {
      const auth = await this.service.findOne(id);
      if (!auth) {
        throw new HttpException('Auth not found', HttpStatus.NOT_FOUND);
      }
      return await this.service.update(id, dto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete auth' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Delete auth' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Auth not found' })
  async remove(@Param('id') id: string) {
    try {
      const auth = await this.service.findOne(id);
      if (!auth) {
        throw new HttpException('Auth not found', HttpStatus.NOT_FOUND);
      }
      await this.service.remove(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
