import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity'; // Rule 19, 31

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(FileUpload)
    private readonly fileUploadRepository: Repository<FileUpload>,
  ) {}

  async createFileRecord(file: Express.Multer.File, userId?: string): Promise<FileUpload> {
    const fileRecord = this.fileUploadRepository.create({ // Rule 48
      filename: file.filename,
      mimetype: file.mimetype,
      path: file.path,
      size: file.size,
      userId: userId ?? undefined, // Rule 18
    });
    return this.fileUploadRepository.save(fileRecord);
  }

  async findFileRecord(id: string): Promise<FileUpload | null> { // Rule 6
    return this.fileUploadRepository.findOne({ where: { id } });
  }
}
