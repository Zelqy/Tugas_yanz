import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateUlasanDto } from './dto/create-ulasan.dto';
import { FindUlasanPayload } from './dto/find-ulasan.payload';
import { UlasanService } from './ulasan.service';

@Controller()
export class UlasanController {
  constructor(private readonly ulasanService: UlasanService) {}

  @MessagePattern('ulasan.findByDestinasi')
  findByDestinasi(@Payload() destinasiId: number) {
    return this.ulasanService.findByDestinasi(Number(destinasiId));
  }

  @MessagePattern('ulasan.findTerbaru')
  findTerbaru(@Payload() payload: FindUlasanPayload) {
    return this.ulasanService.findByDestinasi(payload.destinasiId, payload.take ?? 3);
  }

  @MessagePattern('ulasan.create')
  create(@Payload() dto: CreateUlasanDto) {
    return this.ulasanService.create(dto);
  }
}
