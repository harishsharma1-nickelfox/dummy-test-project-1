import { IsEmail, IsString, MinLength } from 'class-validator'; // RULE 36

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
