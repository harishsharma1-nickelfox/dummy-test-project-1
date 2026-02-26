import { Controller, Post, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Body, Req, Logger } from '@nestjs/common'; // Rule 16, 32
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Request as ExpressRequest } from 'express'; // Rule 9
import { UploadsService } from '@modules/uploads/uploads.service'; // Rule 25
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard'; // Rule 25
import { UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config'; // Rule 22
import { FileUpload } from '@modules/uploads/entities/file-upload.entity'; // Rule 31
import { v4 as uuidv4 } from 'uuid'; // Rule 46

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  private readonly logger = new Logger(UploadsController.name); // Rule 29

  constructor(
    private readonly uploadsService: UploadsService,
    private readonly configService: ConfigService, // Rule 22
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => { // Rule 12
        // Rule 22: Use process.env directly or a static value in decorator arguments
        const uploadDest = process.env.UPLOAD_DEST ?? './uploads';
        cb(null, uploadDest);
      },
      filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => { // Rule 12
        const uniqueSuffix = uuidv4(); // Rule 46
        const fileExtension = file.originalname.split('.').pop();
        cb(null, `${uniqueSuffix}.${fileExtension}`);
      },
    }),
    limits: {
      fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10), // Rule 22: 5MB default
    },
  }))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10) }), // Rule 22
          new FileTypeValidator({ fileType: 'image/(jpeg|png|gif)|application/pdf' }), // Example types
        ],
      }),
    ) file: Express.Multer.File,
    @Req() req: ExpressRequest, // Rule 32
  ): Promise<FileUpload> {
    const user = req.user as any; // Assuming req.user is populated by JwtAuthGuard
    this.logger.log(`File uploaded: ${file.originalname} by user ${user?.id}`); // Rule 29
    return this.uploadsService.createFileRecord(file, user?.id);
  }
}
