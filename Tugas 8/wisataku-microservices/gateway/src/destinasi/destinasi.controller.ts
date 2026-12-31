import { VERSION_NEUTRAL } from '@nestjs/common';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { sendTo } from '../common/microservice-client';
import { DESTINASI_SERVICE } from '../common/service-tokens';
import { CreateDestinasiDto } from './dto/create-destinasi.dto';
import { CreateUlasanDto } from './dto/create-ulasan.dto';
import { UpdateDestinasiDto } from './dto/update-destinasi.dto';

interface Destinasi {
  id: number;
  nama: string;
  kategori: string;
  lokasi: string | null;
  hargaTiket: number;
  ratingRata: number;
}

interface Ulasan {
  id: number;
  destinasiId: number;
  rating: number;
  komentar: string;
}

interface Fasilitas {
  id: number;
  namaFasilitas: string;
}

/** Semua route di sini hanyalah penterjemah HTTP -> pesan TCP ke service-destinasi. */
@ApiTags('Destinasi')
@Controller({ path: 'destinasi', version: ['1', VERSION_NEUTRAL] })
export class DestinasiControllerV1 {
  constructor(@Inject(DESTINASI_SERVICE) private readonly destinasiClient: ClientProxy) {}

  @Get()
  @ApiOperation({ summary: '[Publik] Daftar destinasi -> pesan destinasi.findAll' })
  @ApiQuery({ name: 'kategori', required: false, example: 'Pantai' })
  findAll(@Query('kategori') kategori?: string) {
    return sendTo<Destinasi[]>(this.destinasiClient, 'destinasi.findAll', { kategori });
  }

  @Get(':id/lengkap')
  @ApiOperation({
    summary: '[Publik] Destinasi + ulasan terbaru + fasilitas (agregasi 3 pesan: destinasi.findOne, ulasan.findTerbaru, fasilitas.findByDestinasi)',
  })
  async findLengkap(@Param('id', ParseIntPipe) id: number) {
    const destinasi = await sendTo<Destinasi>(this.destinasiClient, 'destinasi.findOne', id);
    const [ulasanTerbaru, fasilitas] = await Promise.all([
      sendTo<Ulasan[]>(this.destinasiClient, 'ulasan.findTerbaru', { destinasiId: id, take: 3 }),
      sendTo<Fasilitas[]>(this.destinasiClient, 'fasilitas.findByDestinasi', id),
    ]);
    return { ...destinasi, ulasanTerbaru, fasilitas };
  }

  @Get(':id')
  @ApiOperation({ summary: '[Publik] Detail destinasi -> pesan destinasi.findOne' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return sendTo<Destinasi>(this.destinasiClient, 'destinasi.findOne', id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({ summary: '[Admin] Tambah destinasi -> pesan destinasi.create' })
  create(@Body() dto: CreateDestinasiDto) {
    return sendTo<Destinasi>(this.destinasiClient, 'destinasi.create', dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({ summary: '[Admin] Ubah destinasi -> pesan destinasi.update' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDestinasiDto) {
    return sendTo<Destinasi>(this.destinasiClient, 'destinasi.update', { id, dto });
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({ summary: '[Admin] Hapus destinasi -> pesan destinasi.remove' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return sendTo<{ message: string; id: number }>(this.destinasiClient, 'destinasi.remove', id);
  }

  @Post(':id/ulasan')
  @HttpCode(201)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('wisatawan', 'admin')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({ summary: '[Wisatawan] Kirim ulasan -> pesan ulasan.create (ratingRata dihitung ulang)' })
  buatUlasan(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateUlasanDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return sendTo<Ulasan>(this.destinasiClient, 'ulasan.create', {
      ...dto,
      destinasiId: id,
      userId: user.userId,
    });
  }
}