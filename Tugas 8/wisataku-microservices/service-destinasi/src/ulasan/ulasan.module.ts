import { Module } from '@nestjs/common';
import { DestinasiModule } from '../destinasi/destinasi.module';
import { UlasanController } from './ulasan.controller';
import { UlasanService } from './ulasan.service';

@Module({
  imports: [DestinasiModule],
  controllers: [UlasanController],
  providers: [UlasanService],
})
export class UlasanModule {}
