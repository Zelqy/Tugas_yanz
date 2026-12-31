import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateReservasiDto } from './dto/create-reservasi.dto';
import { ReservasiService } from './reservasi.service';

@Controller()
export class ReservasiController {
  constructor(private readonly reservasiService: ReservasiService) {}

  @MessagePattern('reservasi.create')
  create(@Payload() dto: CreateReservasiDto) {
    return this.reservasiService.create(dto);
  }

  @MessagePattern('reservasi.findByUser')
  findByUser(@Payload() userId: number) {
    return this.reservasiService.findByUser(Number(userId));
  }
}
