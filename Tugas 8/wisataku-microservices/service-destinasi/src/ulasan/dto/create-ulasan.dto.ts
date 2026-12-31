import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class CreateUlasanDto {
  @IsInt()
  @Min(1)
  destinasiId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsNotEmpty()
  komentar: string;
}
