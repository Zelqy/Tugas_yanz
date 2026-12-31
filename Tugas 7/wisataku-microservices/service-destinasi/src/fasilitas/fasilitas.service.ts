import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FasilitasService {
  constructor(private readonly prisma: PrismaService) {}

  async findByDestinasi(destinasiId: number) {
    return this.prisma.fasilitas.findMany({ where: { destinasiId } });
  }
}
