import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Req, // Rule 32: Import @Req
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Request as ExpressRequest } from 'express';
import { UploadsService } from '@modules/uploads/uploads.service';
import { ConfigService } from '@nestjs/config';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  private readonly logger = new Logger(UploadsController.name);

  constructor(
    private readonly uploadsService: UploadsService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => { // Rule 12: Typed Multer callbacks
          // Rule 22: Use process.env or static values, NOT req.app.get(ConfigService)
          const dest = process.env.UPLOAD_DEST ?? './uploads';
          cb(null, dest);
        },
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => { // Rule 12: Typed Multer callbacks
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}-${file.originalname}`);
        },
      }),
      limits: {
        fileSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE || '5242880', 10), // 5MB default
      },
      fileFilter: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, acceptFile: boolean) => void) => {
        const allowedMimeTypes = (process.env.UPLOAD_ALLOWED_MIME_TYPES || 'image/jpeg,image/png,application/pdf').split(',');
        if (!allowedMimeTypes.includes(file.mimetype)) {
          cb(new BadRequestException(`Unsupported file type: ${file.mimetype}. Allowed types: ${allowedMimeTypes.join(', ')}`), false);
        } else {
          cb(null, true);
        }
      },
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE || '5242880', 10),
            message: 'File size exceeds the allowed limit (5MB)',
          }),
          new FileTypeValidator({
            fileType: new RegExp((process.env.UPLOAD_ALLOWED_MIME_TYPES || 'image/(jpeg|png)|application/pdf').replace(/,/g, '|')),
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Req() req: ExpressRequest,
  ): Promise<FileUpload> {
    const user = req.user as { id: string } | undefined; // User might be undefined if not authenticated
    const userId = user?.id;

    this.logger.log(`File uploaded: ${file.originalname} by user ${userId || 'anonymous'}`);
    return this.uploadsService.createFileRecord(file, userId);
  }
}
