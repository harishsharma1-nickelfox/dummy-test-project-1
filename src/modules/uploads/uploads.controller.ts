import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  BadRequestException,
  Get,
  Param,
  Res,
  NotFoundException,
  UseGuards,
  Req, // RULE 32
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Response, Request as ExpressRequest } from 'express'; // RULE 9
import { ConfigService } from '@nestjs/config';
import { UploadsService } from '@modules/uploads/uploads.service';
import { Public } from '@common/decorators/public.decorator';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { User } from '@modules/users/entities/user.entity';

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  private readonly logger = new Logger(UploadsController.name);

  constructor(
    private configService: ConfigService,
    private uploadsService: UploadsService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => { // RULE 12
          const dest = process.env.UPLOAD_DEST ?? './uploads'; // RULE 22
          cb(null, dest);
        },
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => { // RULE 12
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}-${file.originalname}`);
        },
      }),
    }),
  )
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB ?? '5', 10) * 1024 * 1024, // RULE 14b
            message: (maxSize) => `File size exceeds ${maxSize / (1024 * 1024)} MB`,
          }),
          new FileTypeValidator({
            fileType: new RegExp(
              (process.env.UPLOAD_ALLOWED_MIMETYPES ?? 'image/jpeg,image/png,application/pdf')
                .split(',')
                .map((type) => type.trim().replace(/\//g, '\\/'))
                .join('|'),
            ), // RULE 14b
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Req() req: ExpressRequest, // RULE 32
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const user = req.user as User;
    const fileRecord = await this.uploadsService.createFileRecord(file, user?.id);

    return {
      message: 'File uploaded successfully',
      file: {
        id: fileRecord.id,
        filename: fileRecord.filename,
        originalName: fileRecord.originalName,
        mimetype: fileRecord.mimetype,
        size: fileRecord.size,
        path: fileRecord.path,
      },
    };
  }

  @Public() // Allow public access to uploaded files, but consider security implications
  @Get(':id')
  async getFile(@Param('id') id: string, @Res() res: Response) {
    const fileRecord = await this.uploadsService.findFileRecord(id);
    if (!fileRecord) {
      throw new NotFoundException(`File with ID ${id} not found`);
    }

    res.sendFile(fileRecord.path, { root: './' }, (err) => {
      if (err) {
        this.logger.error(`Error sending file ${fileRecord.path}: ${(err as Error).message}`, (err as Error).stack); // RULE 3
        throw new NotFoundException('File not found on server');
      }
    });
  }
}
