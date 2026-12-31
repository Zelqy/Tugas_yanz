import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DestinasiService } from '../destinasi/destinasi.service';
import { CreateUlasanDto } from './dto/create-ulasan.dto';

@Injectable()
export class UlasanService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly destinasiService: DestinasiService,
  ) {}

  async findByDestinasi(destinasiId: number, take?: number) {
    return this.prisma.ulasan.findMany({
      where: { destinasiId },
      orderBy: { createdAt: 'desc' },
      take: take && take > 0 ? take : undefined,
    });
  }

  async create(dto: CreateUlasanDto) {
    // Memastikan destinasi tujuan ada; melempar 404 bila tidak.
    await this.destinasiService.findOne(dto.destinasiId);

    const ulasan = await this.prisma.ulasan.create({ data: dto });
    await this.hitungUlangRating(dto.destinasiId);
    return ulasan;
  }

  /** ratingRata pada Destinasi selalu diturunkan dari seluruh ulasan. */
  private async hitungUlangRating(destinasiId: number) {
    const agregat = await this.prisma.ulasan.aggregate({
      where: { destinasiId },
      _avg: { rating: true },
    });
    await this.prisma.destinasi.update({
      where: { id: destinasiId },
      data: { ratingRata: Number((agregat._avg.rating ?? 0).toFixed(2)) },
    });
  }
}
