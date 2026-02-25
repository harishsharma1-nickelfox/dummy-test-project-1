import { IsEmail, IsString, IsOptional, IsBoolean, MinLength } from 'class-validator'; // Rule 36
import { RoleEnum } from '@common/enums/role.enum'; // Rule 25

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  passwordHash: string; // This should be the hashed password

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
  roles?: RoleEnum[]; // Rule 51
}
