import { Controller, Post, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Req, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Request as ExpressRequest } from 'express';
import { UploadsService } from '@modules/uploads/uploads.service';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { User } from '@modules/users/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
        const uploadDest = process.env.UPLOAD_DEST ?? './uploads'; // Rule 22: Use process.env directly
        cb(null, uploadDest);
      },
      filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${file.fieldname}-${uniqueSuffix}-${file.originalname}`);
      },
    }),
  }))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: (parseInt(process.env.MAX_FILE_SIZE_MB ?? '5', 10)) * 1024 * 1024, // Rule 22: Use process.env directly
            message: 'File size exceeds the allowed limit',
          }),
          new FileTypeValidator({
            fileType: new RegExp(`(${process.env.ALLOWED_FILE_TYPES ?? 'jpeg,png,gif,pdf'
              .split(',')
              .map(ext => `\\.${ext.trim()}$`)
              .join('|')})`, 'i'), // Rule 22: Use process.env directly
          }),
        ],
      }),
    ) file: Express.Multer.File,
    @Req() req: ExpressRequest,
  ): Promise<FileUpload> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const user = req.user as User;
    return this.uploadsService.createFileRecord(file, user.id);
  }
}
