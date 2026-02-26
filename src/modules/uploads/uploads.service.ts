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

  async createFileRecord(
    filename: string,
    mimetype: string,
    path: string,
    size: number,
    uploadedByUserId?: string,
  ): Promise<FileUpload> {
    const fileRecord = this.fileUploadRepository.create({
      filename,
      mimetype,
      path,
      size,
      uploadedByUserId: uploadedByUserId ?? undefined, // Rule 18: use undefined for optional fields
    });
    return this.fileUploadRepository.save(fileRecord);
  }

  async findFileRecord(id: string): Promise<FileUpload | null> {
    return this.fileUploadRepository.findOne({ where: { id } });
  }
}
