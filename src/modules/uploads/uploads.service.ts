import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from './entities/file-upload.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor(
    @InjectRepository(FileUpload)
    private readonly fileUploadRepository: Repository<FileUpload>,
  ) {}

  async create(file: Express.Multer.File): Promise<FileUpload> {
    const fileUpload = this.fileUploadRepository.create({
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path, // Multer's diskStorage sets this
    });
    return this.fileUploadRepository.save(fileUpload);
  }

  async findOne(id: string): Promise<FileUpload | null> {
    return this.fileUploadRepository.findOne({ where: { id } });
  }

  async remove(id: string): Promise<void> {
    const fileRecord = await this.fileUploadRepository.findOne({ where: { id } });
    if (!fileRecord) {
      throw new NotFoundException(`File with ID "${id}" not found`);
    }

    const filePath = path.join(process.env.UPLOAD_DEST ?? './uploads', fileRecord.filename);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        this.logger.log(`Deleted file from disk: ${filePath}`);
      }
    } catch (error) {
      this.logger.error(`Failed to delete file from disk: ${filePath} - ${(error as Error).message}`, (error as Error).stack);
    }

    const result = await this.fileUploadRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`File with ID "${id}" not found in database`);
    }
  }
}
