import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateReservasiDto {
  /** Diisi Gateway dari klaim JWT, bukan dari body yang dikirim client. */
  @IsInt()
  @Min(1)
  userId: number;

  @IsInt()
  @Min(1)
  destinasiId: number;

  @IsDateString({}, { message: 'tanggalKunjungan harus format ISO 8601, contoh 2026-12-25' })
  tanggalKunjungan: string;

  @IsInt()
  @Min(1)
  jumlahTiket: number;
}
