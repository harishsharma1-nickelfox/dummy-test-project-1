import { Module } from '@nestjs/common';
import { UploadsService } from '@modules/uploads/uploads.service';
import { UploadsController } from '@modules/uploads/uploads.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([FileUpload]),
    ConfigModule, // Import ConfigModule to use ConfigService
  ],
  controllers: [UploadsController],
  providers: [UploadsService],
  exports: [UploadsService, TypeOrmModule],
})
export class UploadsModule {}
