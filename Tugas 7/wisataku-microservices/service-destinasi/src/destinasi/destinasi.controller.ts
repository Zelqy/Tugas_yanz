import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { DestinasiService } from './destinasi.service';
import { CreateDestinasiDto } from './dto/create-destinasi.dto';
import { FindDestinasiPayload } from './dto/find-destinasi.payload';
import { UpdateDestinasiPayload } from './dto/update-destinasi.payload';

/**
 * Microservice memakai @MessagePattern (bukan @Get/@Post): permintaan datang
 * dari API Gateway lewat TCP, bukan dari client HTTP secara langsung.
 */
@Controller()
export class DestinasiController {
  constructor(private readonly destinasiService: DestinasiService) {}

  @MessagePattern('destinasi.findAll')
  findAll(@Payload() payload: FindDestinasiPayload) {
    return this.destinasiService.findAll(payload?.kategori);
  }

  @MessagePattern('destinasi.findOne')
  findOne(@Payload() id: number) {
    return this.destinasiService.findOne(Number(id));
  }

  @MessagePattern('destinasi.create')
  create(@Payload() dto: CreateDestinasiDto) {
    return this.destinasiService.create(dto);
  }

  @MessagePattern('destinasi.update')
  update(@Payload() payload: UpdateDestinasiPayload) {
    return this.destinasiService.update(payload.id, payload.dto);
  }

  @MessagePattern('destinasi.remove')
  remove(@Payload() id: number) {
    return this.destinasiService.remove(Number(id));
  }
}
