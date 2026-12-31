import { Type } from 'class-transformer';
import { IsInt, IsObject, Min, ValidateNested } from 'class-validator';
import { UpdateDestinasiDto } from './update-destinasi.dto';

/** Amplop pesan 'destinasi.update': id di luar, data perubahan di dalam. */
export class UpdateDestinasiPayload {
  @IsInt()
  @Min(1)
  id: number;

  @IsObject()
  @ValidateNested()
  @Type(() => UpdateDestinasiDto)
  dto: UpdateDestinasiDto;
}
