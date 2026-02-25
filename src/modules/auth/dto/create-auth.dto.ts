import { IsString, IsNotEmpty, IsOptional, IsBoolean, Length, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateAuthDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  @ApiProperty({
    description: 'Name of the authentication',
    example: 'John Doe',
  })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Description of the authentication',
    example: 'This is a test authentication',
  })
  @Transform(({ value }) => value?.trim())
  description?: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Whether the authentication is active',
    example: true,
  })
  isActive?: boolean;

  @IsEmail()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Email address of the authentication',
    example: 'john.doe@example.com',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  email?: string;
}
