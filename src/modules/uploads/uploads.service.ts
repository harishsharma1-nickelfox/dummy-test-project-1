import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor(
    @InjectRepository(FileUpload)
    private fileUploadRepository: Repository<FileUpload>,
  ) {}

  async createFileRecord(file: Express.Multer.File, userId?: string): Promise<FileUpload> {
    const fileRecord = this.fileUploadRepository.create({
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      userId: userId ?? undefined, // Rule 18: Use undefined for optional fields
    });
    return this.fileUploadRepository.save(fileRecord);
  }

  async findFileById(id: string): Promise<FileUpload | null> {
    return this.fileUploadRepository.findOne({ where: { id } }); // Rule 6: findOne returns Entity | null
  }
}
