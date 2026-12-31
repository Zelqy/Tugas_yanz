import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DestinasiModule } from './destinasi/destinasi.module';
import { UlasanModule } from './ulasan/ulasan.module';
import { FasilitasModule } from './fasilitas/fasilitas.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    // Membaca file .env (DATABASE_URL, JWT_SECRET, ...) secara global
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
    }),
    PrismaModule,
    AuthModule,
    DestinasiModule,
    UlasanModule,
    FasilitasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
