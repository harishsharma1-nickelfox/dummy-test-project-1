import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsString, IsOptional, IsBoolean, IsArray, IsEnum } from 'class-validator';
import { RoleEnum } from '@common/enums/role.enum';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsString()
  @IsOptional()
  passwordHash?: string; // Only allow updating if explicitly needed, usually handled by a separate password change flow

  @IsArray()
  @IsEnum(RoleEnum, { each: true })
  @IsOptional()
  roles?: RoleEnum[];
}
