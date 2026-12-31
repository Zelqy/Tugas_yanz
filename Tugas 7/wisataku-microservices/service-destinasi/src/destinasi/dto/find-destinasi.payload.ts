import { IsOptional, IsString } from 'class-validator';

export class FindDestinasiPayload {
  @IsOptional()
  @IsString()
  kategori?: string;
}
