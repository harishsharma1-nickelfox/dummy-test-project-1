import { IsEmail, IsString, IsNotEmpty, MinLength, IsBoolean, IsOptional, IsArray, IsEnum } from 'class-validator';
import { RoleEnum } from '@common/enums/role.enum';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  passwordHash: string; // This would typically be set by the service after hashing

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsArray()
  @IsEnum(RoleEnum, { each: true })
  @IsOptional()
  roles?: RoleEnum[];
}
