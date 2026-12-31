import { VERSION_NEUTRAL } from '@nestjs/common';
import { Body, Controller, Get, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { sendTo } from '../common/microservice-client';
import { RESERVASI_SERVICE } from '../common/service-tokens';
import { CreateReservasiDto } from './dto/create-reservasi.dto';

interface Reservasi {
  id: number;
  userId: number;
  destinasiId: number;
  tanggalKunjungan: string;
  jumlahTiket: number;
  totalHarga: number;
  status: string;
}

@ApiTags('Reservasi')
@ApiBearerAuth('bearer-auth')
@Controller({ path: 'reservasi', version: ['1', VERSION_NEUTRAL] })
export class ReservasiController {
  constructor(@Inject(RESERVASI_SERVICE) private readonly reservasiClient: ClientProxy) {}

  @Post()
  @HttpCode(201)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('wisatawan', 'admin')
  @ApiOperation({
    summary: '[Wisatawan/Admin] Buat reservasi -> pesan reservasi.create (userId dari JWT, harga dari service-destinasi)',
  })
  create(@Body() dto: CreateReservasiDto, @CurrentUser() user: AuthenticatedUser) {
    return sendTo<Reservasi>(this.reservasiClient, 'reservasi.create', {
      ...dto,
      userId: user.userId,
    });
  }

  @Get('saya')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '[Pemilik token] Reservasi milik saya -> pesan reservasi.findByUser' })
  findByUser(@CurrentUser() user: AuthenticatedUser) {
    return sendTo<Reservasi[]>(this.reservasiClient, 'reservasi.findByUser', user.userId);
  }
}