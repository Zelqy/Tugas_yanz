import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { FasilitasService } from './fasilitas.service';

@Controller()
export class FasilitasController {
  constructor(private readonly fasilitasService: FasilitasService) {}

  @MessagePattern('fasilitas.findByDestinasi')
  findByDestinasi(@Payload() destinasiId: number) {
    return this.fasilitasService.findByDestinasi(Number(destinasiId));
  }
}
