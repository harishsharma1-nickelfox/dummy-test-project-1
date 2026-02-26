import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from '@modules/users/users.service';
import { UsersController } from '@modules/users/users.controller';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // RBAC
import { FileUpload } from '@modules/uploads/entities/file-upload.entity'; // Rule 31

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, FileUpload])], // Rule 31
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService, TypeOrmModule], // Export TypeOrmModule to allow other modules to use User/Role repositories
})
export class UsersModule {}
