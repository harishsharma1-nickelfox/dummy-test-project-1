import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { IsOptional, IsString, IsBoolean } from 'class-validator'; // Rule 36
import { RoleEnum } from '@common/enums/role.enum'; // Rule 25

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsOptional()
  @IsString()
  email?: string;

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
