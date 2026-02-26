import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { IsOptional, IsBoolean, IsArray, ArrayMinSize, ArrayUnique, IsEnum, IsString, IsEmail, MinLength } from 'class-validator';
import { RoleEnum } from '@common/enums/role.enum';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string; // Password should be updated via a separate endpoint for security

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(0) // Allow empty array to clear roles
  @ArrayUnique()
  @IsEnum(RoleEnum, { each: true })
  roles?: RoleEnum[];
}
