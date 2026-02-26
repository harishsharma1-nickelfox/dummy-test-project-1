import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadsService } from '@modules/uploads/uploads.service';
import { UploadsController } from '@modules/uploads/uploads.controller';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { User } from '@modules/users/entities/user.entity'; // For associating uploads with users

@Module({
  imports: [TypeOrmModule.forFeature([FileUpload, User])],
  providers: [UploadsService],
  controllers: [UploadsController],
  exports: [UploadsService],
})
export class UploadsModule {}
