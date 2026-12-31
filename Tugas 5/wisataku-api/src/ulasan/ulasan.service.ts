import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UlasanService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: { destinasiId: number; rating: number; komentar: string }) {
    // Pastikan destinasi ada agar tidak memicu error foreign key dari Prisma
    const destinasi = await this.prisma.destinasi.findUnique({
      where: { id: data.destinasiId },
    });
    if (!destinasi) {
      throw new NotFoundException(
        `Destinasi dengan id ${data.destinasiId} tidak ditemukan`,
      );
    }
    return this.prisma.ulasan.create({ data });
  }

  async findByDestinasi(destinasiId: number) {
    return this.prisma.ulasan.findMany({
      where: { destinasiId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
