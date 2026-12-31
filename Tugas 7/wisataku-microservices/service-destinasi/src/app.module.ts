import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DestinasiModule } from './destinasi/destinasi.module';
import { PrismaModule } from './prisma/prisma.module';
import { UlasanModule } from './ulasan/ulasan.module';
import { FasilitasModule } from './fasilitas/fasilitas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    DestinasiModule,
    UlasanModule,
    FasilitasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
