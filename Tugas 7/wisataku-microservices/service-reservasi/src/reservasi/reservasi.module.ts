import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DESTINASI_SERVICE } from '../common/service-tokens';
import { PenggunaModule } from '../pengguna/pengguna.module';
import { ReservasiController } from './reservasi.controller';
import { ReservasiService } from './reservasi.service';

@Module({
  imports: [
    PenggunaModule,
    // service-reservasi tidak menyimpan data destinasi: ia bertanya ke service-destinasi.
    ClientsModule.registerAsync([
      {
        name: DESTINASI_SERVICE,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: config.getOrThrow<string>('DESTINASI_SERVICE_HOST'),
            port: Number(config.get<string>('DESTINASI_SERVICE_PORT') ?? 5001),
          },
        }),
      },
    ]),
  ],
  controllers: [ReservasiController],
  providers: [ReservasiService],
})
export class ReservasiModule {}
