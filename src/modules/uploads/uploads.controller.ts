import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Get,
  Param,
  Res,
  NotFoundException,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response, Request as ExpressRequest } from 'express';
import { UploadsService } from '@modules/uploads/uploads.service';
import { Public } from '@common/decorators/public.decorator';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import { FileUploadValidationPipe } from '@common/pipes/file-upload-validation.pipe'; // New import
import { User } from '@modules/users/entities/user.entity'; // New import for typing req.user

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile(FileUploadValidationPipe) // Use the custom pipe here
    file: Express.Multer.File,
    @Req() req: ExpressRequest,
  ) {
    const user = req.user as User; // Explicitly cast to User
    const fileRecord = await this.uploadsService.createFileRecord(file, user.id); // Access user.id directly
    return {
      message: 'File uploaded successfully',
      file: {
        id: fileRecord.id,
        filename: fileRecord.filename,
        mimetype: fileRecord.mimetype,
        size: fileRecord.size,
        path: fileRecord.path, // This path is the absolute path from Multer
      },
    };
  }

  @Public()
  @Get(':id')
  async serveFile(@Param('id') id: string, @Res() res: Response) {
    const fileRecord = await this.uploadsService.findFileRecord(id);
    if (!fileRecord) {
      throw new NotFoundException(`File with ID "${id}" not found`);
    }

    // Assuming fileRecord.path stores the absolute path from Multer
    res.sendFile(fileRecord.path, (err) => { // Directly use fileRecord.path
      if (err) {
        console.error(`Error serving file ${fileRecord.filename}:`, err); // Log the error for debugging
        throw new NotFoundException(`File not found or could not be served: ${fileRecord.filename}`);
      }
    });
  }
}
