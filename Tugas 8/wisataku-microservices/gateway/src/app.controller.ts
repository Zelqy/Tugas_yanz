import { VERSION_NEUTRAL } from '@nestjs/common';
import { Controller, Get, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { sendTo } from './common/microservice-client';
import { DESTINASI_SERVICE, RESERVASI_SERVICE } from './common/service-tokens';

interface PingInfo {
  service: string;
  transport: string;
  status: string;
  waktu: string;
}

@ApiTags('Gateway')
@Controller({ path: '', version: ['1', VERSION_NEUTRAL] })
export class AppController {
  constructor(
    private readonly config: ConfigService,
    @Inject(DESTINASI_SERVICE) private readonly destinasiClient: ClientProxy,
    @Inject(RESERVASI_SERVICE) private readonly reservasiClient: ClientProxy,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Informasi Gateway + alamat microservice yang dipakai' })
  info() {
    return {
      service: 'gateway',
      status: 'ok',
      arsitektur: 'microservices + api gateway (Bab 8)',
      transport: 'TCP',
      layanan: {
        destinasi: this.alamat('DESTINASI_SERVICE_HOST', 'DESTINASI_SERVICE_PORT', 5001),
        reservasi: this.alamat('RESERVASI_SERVICE_HOST', 'RESERVASI_SERVICE_PORT', 5002),
      },
      swagger: '/api/docs',
      waktu: new Date().toISOString(),
    };
  }

  @Get('health')
  @ApiOperation({ summary: 'Ping kedua microservice lewat TCP (bukti jalur komunikasi hidup)' })
  async health() {
    const [destinasi, reservasi] = await Promise.all([
      this.ping(this.destinasiClient),
      this.ping(this.reservasiClient),
    ]);
    return { gateway: 'ok', destinasi, reservasi };
  }

  private alamat(hostKey: string, portKey: string, portDefault: number) {
    const host = this.config.get<string>(hostKey) ?? '127.0.0.1';
    const port = Number(this.config.get<string>(portKey) ?? portDefault);
    return `tcp://${host}:${port}`;
  }

  private async ping(client: ClientProxy): Promise<PingInfo | { status: string; error: string }> {
    try {
      return await sendTo<PingInfo>(client, 'ping', {});
    } catch (error) {
      return { status: 'tidak terjangkau', error: (error as Error).message };
    }
  }
}