import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { RpcHttpExceptionFilter } from './common/filters/rpc-http-exception.filter';

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 5001;

async function bootstrap() {
  const host = process.env.SERVICE_DESTINASI_HOST ?? DEFAULT_HOST;
  const port = Number(process.env.SERVICE_DESTINASI_PORT ?? DEFAULT_PORT);

  // Aplikasi ini BUKAN server HTTP: ia mendengarkan pesan TCP dari API Gateway.
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.TCP,
    options: { host, port },
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // HttpException -> RpcException: tanpa ini Gateway hanya menerima "Internal server error".
  app.useGlobalFilters(new RpcHttpExceptionFilter());

  await app.listen();
  Logger.log(`service-destinasi (TCP) siap di ${host}:${port}`, 'Bootstrap');
}

void bootstrap();
