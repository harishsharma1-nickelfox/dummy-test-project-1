import { IsEmail, IsString, MinLength, IsOptional, IsBoolean, IsArray, IsEnum } from 'class-validator'; // Rule 36
import { RoleEnum } from '@common/enums/role.enum';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password?: string; // Optional for admin-created users, required for self-registration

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
  @IsEnum(RoleEnum, { each: true })
  roles?: RoleEnum[];
}
