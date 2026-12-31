import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateDestinasiDto {
  @ApiProperty({ example: 'Pantai Senggigi' })
  @IsString()
  @IsNotEmpty()
  nama: string;

  @ApiProperty({ example: 'Pantai' })
  @IsString()
  @IsNotEmpty()
  kategori: string;

  @ApiProperty({ example: 'Lombok Barat', required: false })
  @IsOptional()
  @IsString()
  lokasi?: string;

  @ApiProperty({ example: 15000 })
  @IsNumber()
  @Min(0)
  hargaTiket: number;
}
