import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDestinasiDto } from './dto/create-destinasi.dto';
import { UpdateDestinasiDto } from './dto/update-destinasi.dto';

@Injectable()
export class DestinasiService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(kategori?: string) {
    return this.prisma.destinasi.findMany({
      where: kategori ? { kategori } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const destinasi = await this.prisma.destinasi.findUnique({ where: { id } });
    if (!destinasi) {
      throw new NotFoundException(`Destinasi dengan id ${id} tidak ditemukan`);
    }
    return destinasi;
  }

  async create(dto: CreateDestinasiDto) {
    return this.prisma.destinasi.create({ data: dto });
  }

  async update(id: number, dto: UpdateDestinasiDto) {
    await this.findOne(id);
    return this.prisma.destinasi.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);

    // Ulasan dan fasilitas berelasi ke destinasi, jadi harus dihapus lebih dulu
    // (kalau tidak, SQLite menolak dengan galat kunci asing P2003).
    await this.prisma.$transaction([
      this.prisma.ulasan.deleteMany({ where: { destinasiId: id } }),
      this.prisma.fasilitas.deleteMany({ where: { destinasiId: id } }),
      this.prisma.destinasi.delete({ where: { id } }),
    ]);

    return { message: 'Destinasi telah dihapus', id };
  }
}
