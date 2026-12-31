import { DestinasiControllerV2 } from './v2.controller';
import { Module } from '@nestjs/common';
import { DestinasiControllerV1 } from './destinasi.controller';

@Module({
  controllers: [DestinasiControllerV1, DestinasiControllerV2],
})
export class DestinasiGatewayModule {}
