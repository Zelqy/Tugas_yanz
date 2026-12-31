import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class FindUlasanPayload {
  @IsInt()
  @Min(1)
  destinasiId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  take?: number;
}
