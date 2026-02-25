import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException, Get, Param, Res, Logger, Req, UseGuards, Delete, NotFoundException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Response, Request as ExpressRequest } from 'express';
import { v4 as uuid } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';
import { UploadsService } from './uploads.service';
import { FileUpload } from './entities/file-upload.entity';
import { Public } from '@common/decorators/public.decorator';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@modules/auth/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('uploads')
export class UploadsController {
  private readonly logger = new Logger(UploadsController.name);

  constructor(private readonly uploadsService: UploadsService) {
    // Ensure upload directory exists
    const uploadDir = process.env.UPLOAD_DEST ?? './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      this.logger.log(`Created upload directory: ${uploadDir}`);
    }
  }

  @Post()
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER, RoleEnum.VIEWER) // Example: all authenticated users can upload
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: process.env.UPLOAD_DEST ?? './uploads',
      filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        const filename: string = path.parse(file.originalname).name.replace(/\W+/g, '') + '-' + uuid();
        const extension: string = path.parse(file.originalname).ext;
        cb(null, `${filename}${extension}`);
      },
    }),
    fileFilter: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, acceptFile: boolean) => void) => {
      if (!file.originalname.match(/\.(jpg|jpeg|png|gif|pdf)$/i)) {
        return cb(new BadRequestException('Only image and PDF files are allowed!'), false);
      }
      cb(null, true);
    },
    limits: {
      fileSize: 1024 * 1024 * 5 // 5MB limit
    }
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: ExpressRequest): Promise<FileUpload> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    this.logger.log(`File uploaded: ${file.originalname}`);
    return this.uploadsService.create(file);
  }

  @Public() // Allow public access to download files
  @Get(':id')
  async serveFile(@Param('id') id: string, @Res() res: Response): Promise<any> {
    const fileRecord = await this.uploadsService.findOne(id);
    if (!fileRecord) {
      throw new NotFoundException('File not found');
    }
    res.sendFile(fileRecord.filename, { root: process.env.UPLOAD_DEST ?? './uploads' });
  }

  @Delete(':id')
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER) // Only admins and managers can delete files
  async deleteFile(@Param('id') id: string): Promise<{ message: string }> {
    await this.uploadsService.remove(id);
    return { message: `File with ID "${id}" deleted successfully` };
  }
}
