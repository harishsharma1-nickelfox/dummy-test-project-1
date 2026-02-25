import { IsString, IsNotEmpty, IsOptional, IsBoolean, Length, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateNotificationsDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  @ApiProperty({
    description: 'Notification name',
    example: 'Example Notification',
  })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Notification description',
    example: 'This is an example notification',
  })
  @Transform(({ value }) => value?.trim())
  description?: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Notification active status',
    example: true,
  })
  isActive?: boolean;
}
