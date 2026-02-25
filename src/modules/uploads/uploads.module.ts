import { Module } from '@nestjs/common';
import { UploadsService } from '@modules/uploads/uploads.service';
import { UploadsController } from '@modules/uploads/uploads.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { FileUploadValidationPipe } from '@common/pipes/file-upload-validation.pipe'; // New import

@Module({
  imports: [
    TypeOrmModule.forFeature([FileUpload]),
    ConfigModule,
    MulterModule.registerAsync({ // Use registerAsync to inject ConfigService
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const uploadDest = configService.get<string>('uploads.destination') ?? './uploads';
        // Ensure the upload directory exists
        if (!fs.existsSync(uploadDest)) {
          fs.mkdirSync(uploadDest, { recursive: true });
        }
        return {
          storage: diskStorage({
            destination: uploadDest, // Destination is now a static path
            filename: (req, file, cb) => {
              const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
              cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
            },
          }),
        };
      },
    }),
  ],
  controllers: [UploadsController],
  providers: [
    UploadsService,
    FileUploadValidationPipe, // Add the custom pipe to providers
  ],
  exports: [UploadsService],
})
export class UploadsModule {}
