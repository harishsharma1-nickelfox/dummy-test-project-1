import { Controller, Post, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Req, BadRequestException, Logger } from '@nestjs/common'; // Rule 16, 32
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { UploadsService } from '@modules/uploads/uploads.service';
import { ConfigService } from '@nestjs/config';
import { Request as ExpressRequest } from 'express'; // Rule 9
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { User } from '@modules/users/entities/user.entity';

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
        destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => { // Rule 12: Multer callback types
          // Rule 22: Use process.env or static values, not req.app.get(ConfigService)
          const dest = process.env.UPLOAD_DEST || './uploads';
          cb(null, dest);
        },
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => { // Rule 12: Multer callback types
          const fileExtension = file.originalname.split('.').pop();
          cb(null, `${uuidv4()}.${fileExtension}`);
        },
      }),
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE || '5242880', 10), // Rule 22: Use process.env
            message: 'File size exceeds the allowed limit (5MB)',
          }),
          new FileTypeValidator({
            fileType: new RegExp(
              (process.env.UPLOAD_ALLOWED_MIMETYPES || 'image/jpeg|image/png|application/pdf')
                .split(',')
                .map(type => type.trim())
                .join('|')
            ), // Rule 22: Use process.env
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Req() req: ExpressRequest, // Rule 32: Import @Req()
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const user = req.user as User;
    const userId = user ? user.id : undefined;

    try {
      const fileRecord = await this.uploadsService.createFileRecord(file, userId);
      return {
        message: 'File uploaded successfully',
        file: {
          id: fileRecord.id,
          filename: fileRecord.filename,
          mimetype: fileRecord.mimetype,
          size: fileRecord.size,
          path: fileRecord.path,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to save file record: ${(error as Error).message}`, (error as Error).stack); // Rule 3: Catch blocks
      throw new BadRequestException('Failed to process file upload');
    }
  }
}
