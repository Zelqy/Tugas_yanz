import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateReservasiDto {
  @ApiProperty({ example: 1, description: 'Wajib ada di service-destinasi' })
  @IsInt()
  @Min(1)
  destinasiId: number;

  @ApiProperty({ example: '2026-12-25' })
  @IsDateString({}, { message: 'tanggalKunjungan harus format ISO 8601, contoh 2026-12-25' })
  tanggalKunjungan: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  jumlahTiket: number;
}
