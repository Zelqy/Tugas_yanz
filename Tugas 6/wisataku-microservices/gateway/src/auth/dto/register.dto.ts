import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Budi Santoso' })
  @IsString()
  @IsNotEmpty()
  nama: string;

  @ApiProperty({ example: 'budi@mail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'password minimal 6 karakter' })
  password: string;

  @ApiProperty({ example: 'wisatawan', enum: ['admin', 'wisatawan'], required: false })
  @IsOptional()
  @IsIn(['admin', 'wisatawan'])
  role?: string;
}
