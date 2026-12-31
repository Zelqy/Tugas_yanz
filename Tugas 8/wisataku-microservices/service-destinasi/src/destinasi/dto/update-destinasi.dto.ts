import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateDestinasiDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nama?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  kategori?: string;

  @IsOptional()
  @IsString()
  lokasi?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  hargaTiket?: number;
}
