import { Module } from '@nestjs/common';
import { ReservasiController } from './reservasi.controller';

@Module({
  controllers: [ReservasiController],
})
export class ReservasiGatewayModule {}
