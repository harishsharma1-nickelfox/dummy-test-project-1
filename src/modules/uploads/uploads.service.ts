import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor(
    @InjectRepository(FileUpload)
    private readonly fileUploadRepository: Repository<FileUpload>,
  ) {}

  async createFileRecord(file: Express.Multer.File, userId?: string): Promise<FileUpload> {
    const fileRecord = this.fileUploadRepository.create({ // RULE 7
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      userId: userId ?? undefined, // RULE 18
    });
    return this.fileUploadRepository.save(fileRecord);
  }

  async findFileRecord(id: string): Promise<FileUpload | null> { // RULE 6
    return this.fileUploadRepository.findOne({ where: { id } });
  }

  async deleteFileRecord(id: string): Promise<void> {
    await this.fileUploadRepository.delete(id);
  }
}
