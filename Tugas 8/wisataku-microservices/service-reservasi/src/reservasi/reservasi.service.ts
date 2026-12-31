import {
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { DESTINASI_SERVICE } from '../common/service-tokens';
import { PenggunaService } from '../pengguna/pengguna.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservasiDto } from './dto/create-reservasi.dto';

export interface DestinasiRingkas {
  id: number;
  nama: string;
  hargaTiket: number;
}

@Injectable()
export class ReservasiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly penggunaService: PenggunaService,
    @Inject(DESTINASI_SERVICE) private readonly destinasiClient: ClientProxy,
  ) {}

  async create(dto: CreateReservasiDto) {
    await this.penggunaService.findById(dto.userId);

    // Komunikasi antar-microservice: harga tiket diambil dari service-destinasi.
    const destinasi = await this.ambilDestinasi(dto.destinasiId);

    const reservasi = await this.prisma.reservasi.create({
      data: {
        userId: dto.userId,
        destinasiId: dto.destinasiId,
        tanggalKunjungan: new Date(dto.tanggalKunjungan),
        jumlahTiket: dto.jumlahTiket,
        totalHarga: destinasi.hargaTiket * dto.jumlahTiket,
        status: 'pending',
      },
    });

    return { ...reservasi, destinasi };
  }

  async findByUser(userId: number) {
    return this.prisma.reservasi.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async ambilDestinasi(destinasiId: number): Promise<DestinasiRingkas> {
    try {
      return await firstValueFrom(
        this.destinasiClient.send<DestinasiRingkas>('destinasi.findOne', destinasiId),
      );
    } catch (error) {
      const pesan = this.bacaKesalahan(error);
      if (pesan.statusCode === 404) {
        throw new NotFoundException(
          pesan.message ?? `Destinasi dengan id ${destinasiId} tidak ditemukan`,
        );
      }
      throw new ServiceUnavailableException('service-destinasi tidak dapat dihubungi');
    }
  }

  /** Menerjemahkan kesalahan RPC dari service-destinasi menjadi status HTTP. */
  private bacaKesalahan(error: unknown): { statusCode?: number; message?: string } {
    // Isi kesalahan RPC tiba apa adanya (mis. { statusCode, message, error }),
    // jadi objek itu sendiri harus diperiksa sebelum jatuh ke .message.
    const mentah = error instanceof RpcException ? error.getError() : error;

    if (mentah && typeof mentah === 'object' && 'statusCode' in mentah) {
      return mentah as { statusCode?: number; message?: string };
    }

    if (typeof mentah === 'string') {
      try {
        const terurai: unknown = JSON.parse(mentah);
        if (terurai && typeof terurai === 'object' && 'statusCode' in terurai) {
          return terurai as { statusCode?: number; message?: string };
        }
      } catch {
        return { message: mentah };
      }
      return { message: mentah };
    }

    const pesan = (mentah as { message?: unknown })?.message;
    return typeof pesan === 'string' ? { message: pesan } : {};
  }
}
