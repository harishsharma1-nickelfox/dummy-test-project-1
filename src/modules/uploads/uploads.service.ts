import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { User } from '@modules/users/entities/user.entity';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name); // Rule 20, Rule 29

  constructor(
    @InjectRepository(FileUpload)
    private readonly fileUploadRepository: Repository<FileUpload>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async createFileRecord(
    file: Express.Multer.File,
    userId?: string,
  ): Promise<FileUpload> {
    let user: User | null = null; // Rule 33
    if (userId) {
      user = await this.usersRepository.findOne({ where: { id: userId } }); // Rule 6
    }

    const fileRecord = this.fileUploadRepository.create({ // Rule 7
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      user: user ?? undefined, // Rule 18
    });

    return this.fileUploadRepository.save(fileRecord);
  }

  async findFileById(id: string): Promise<FileUpload | null> { // Rule 6
    return this.fileUploadRepository.findOne({ where: { id } });
  }
}
