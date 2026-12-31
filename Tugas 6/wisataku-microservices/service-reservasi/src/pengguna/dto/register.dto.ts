import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6, { message: 'password minimal 6 karakter' })
  password: string;

  /** Opsional: hanya untuk keperluan praktikum, default 'wisatawan'. */
  @IsOptional()
  @IsIn(['admin', 'wisatawan'])
  role?: string;
}
