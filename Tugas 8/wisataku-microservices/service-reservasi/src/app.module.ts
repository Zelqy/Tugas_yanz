import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PenggunaModule } from './pengguna/pengguna.module';
import { PrismaModule } from './prisma/prisma.module';
import { ReservasiModule } from './reservasi/reservasi.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PenggunaModule,
    ReservasiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
