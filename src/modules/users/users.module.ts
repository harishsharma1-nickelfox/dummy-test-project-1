import { Module } from '@nestjs/common';
import { UsersService } from '@modules/users/users.service';
import { UsersController } from '@modules/users/users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity'; // Required if User has relation to FileUpload

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, FileUpload])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService, TypeOrmModule], // Export TypeOrmModule to make User and Role repositories available
})
export class UsersModule {}
