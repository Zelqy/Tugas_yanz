import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'wisatawan@wisataku.id' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'wisatawan123' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
