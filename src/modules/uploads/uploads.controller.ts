import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Req, // Rule 32
  Logger, // Rule 29
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Request as ExpressRequest } from 'express'; // Rule 12
import { UploadsService } from '@modules/uploads/uploads.service';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  private readonly logger = new Logger(UploadsController.name); // Rule 20, Rule 29

  constructor(
    private readonly uploadsService: UploadsService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => { // Rule 12
          const uploadDest = process.env.UPLOAD_DEST ?? './uploads'; // Rule 22
          cb(null, uploadDest);
        },
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => { // Rule 12
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}${file.originalname.substring(file.originalname.lastIndexOf('.'))}`);
        },
      }),
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE ?? '5242880', 10), // Rule 22, Rule 14b
          }),
          new FileTypeValidator({
            fileType: new RegExp(
              (process.env.UPLOAD_ALLOWED_MIMETYPES ?? 'image/(jpeg|png)|application/pdf')
                .split(',')
                .map((type) => type.trim().replace(/\//g, '\\/'))
                .join('|')
            ),
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Req() req: ExpressRequest, // Rule 32
  ) {
    const user = req.user as any; // User from JwtAuthGuard
    const fileRecord = await this.uploadsService.createFileRecord(file, user?.id);
    this.logger.log(`File uploaded: ${file.filename} by user ${user?.id}`); // Rule 29
    return {
      message: 'File uploaded successfully',
      data: {
        id: fileRecord.id,
        filename: fileRecord.filename,
        mimetype: fileRecord.mimetype,
        size: fileRecord.size,
        path: fileRecord.path,
      },
    };
  }
}
