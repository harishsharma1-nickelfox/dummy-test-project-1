import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator'; // Rule 36: Import class-validator decorators

export class SendNotificationDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @IsString()
  type?: string; // e.g., 'system', 'alert', 'message'

  @IsOptional()
  @IsBoolean()
  sendEmail?: boolean;
}
