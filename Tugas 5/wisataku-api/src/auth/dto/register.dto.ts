import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export const ROLES = ['wisatawan', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export class RegisterDto {
  @ApiProperty({ example: 'Admin Satu', description: 'Nama lengkap pengguna' })
  @IsString()
  @IsNotEmpty()
  nama: string;

  @ApiProperty({ example: 'admin@wisataku.id', description: 'Email unik pengguna' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'admin123', minLength: 6, description: 'Password minimal 6 karakter' })
  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password: string;

  @ApiPropertyOptional({
    enum: ROLES,
    default: 'wisatawan',
    description:
      'Peran pengguna. Default "wisatawan". Untuk kebutuhan praktikum Bab 5, ' +
      'role "admin" boleh diminta saat registrasi; pada produksi promosi admin ' +
      'harus dilakukan oleh admin yang sudah ada.',
  })
  @IsOptional()
  @IsIn(ROLES)
  role?: Role;
}
