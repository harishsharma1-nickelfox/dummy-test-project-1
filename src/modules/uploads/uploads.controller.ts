import { Controller, Post, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Req, BadRequestException, Logger } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Request as ExpressRequest } from 'express';
import { UploadsService } from '@modules/uploads/uploads.service';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { User } from '@modules/users/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { v4 as uuidv4 } from 'uuid';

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
        destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
          // Rule 22: Use process.env or static values, not req.app.get(ConfigService)
          const uploadDest = process.env.UPLOAD_DEST || './uploads';
          cb(null, uploadDest);
        },
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
          const uniqueSuffix = uuidv4();
          const fileExtension = file.originalname.split('.').pop();
          cb(null, `${file.fieldname}-${uniqueSuffix}.${fileExtension}`);
        },
      }),
      limits: {
        fileSize: (parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB || '5', 10) * 1024 * 1024), // Rule 22: Use process.env
      },
      fileFilter: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, acceptFile: boolean) => void) => {
        const allowedMimeTypes = (process.env.UPLOAD_ALLOWED_MIMETYPES || 'image/jpeg,image/png,application/pdf').split(','); // Rule 22: Use process.env
        if (allowedMimeTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException(`Unsupported file type: ${file.mimetype}. Allowed types: ${allowedMimeTypes.join(', ')}`), false);
        }
      },
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: (parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB || '5', 10) * 1024 * 1024) }), // Rule 22: Use process.env
          new FileTypeValidator({ fileType: new RegExp((process.env.UPLOAD_ALLOWED_MIMETYPES || 'image/(jpeg|png)|application/pdf').replace(/,/g, '|')) }), // Rule 22: Use process.env
        ],
      }),
    )
    file: Express.Multer.File,
    @Req() req: ExpressRequest, // Rule 32: Import @Req()
  ): Promise<FileUpload> {
    const user = req.user as User;
    this.logger.log(`File uploaded: ${file.originalname} by user ${user.id}`);
    return this.uploadsService.createFileRecord(
      file.filename,
      file.mimetype,
      file.path,
      file.size,
      user.id,
  }
}
