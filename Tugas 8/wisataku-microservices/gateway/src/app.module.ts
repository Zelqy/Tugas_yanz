import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { schema, WisataResolver } from './wisata.resolver';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { DESTINASI_SERVICE, RESERVASI_SERVICE } from './common/service-tokens';
import { DestinasiGatewayModule } from './destinasi/destinasi.module';
import { ReservasiGatewayModule } from './reservasi/reservasi.module';

/** Klien TCP dibagikan ke seluruh modul Gateway (pola ClientsModule.registerAsync). */
const klien = ClientsModule.registerAsync([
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
  {
    name: RESERVASI_SERVICE,
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      transport: Transport.TCP,
      options: {
        host: config.getOrThrow<string>('RESERVASI_SERVICE_HOST'),
        port: Number(config.get<string>('RESERVASI_SERVICE_PORT') ?? 5002),
      },
    }),
  },
]);

@Global()
@Module({
  imports: [klien],
  exports: [klien],
})
class KlienMicroserviceModule {}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    KlienMicroserviceModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver, typeDefs: schema, introspection: true,
      includeStacktraceInErrorResponses: false,
      plugins: [require('@apollo/server/plugin/landingPage/default').ApolloServerPluginLandingPageLocalDefault({ embed: true })],
    }),
    AuthModule,
    DestinasiGatewayModule,
    ReservasiGatewayModule,
  ],
  controllers: [AppController],
  providers: [WisataResolver],
})
export class AppModule {}
