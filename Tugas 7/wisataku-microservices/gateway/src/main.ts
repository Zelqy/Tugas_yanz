import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { RpcExceptionFilter } from './common/filters/rpc-exception.filter';

const DEFAULT_PORT = 3000;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );
  app.useGlobalFilters(new RpcExceptionFilter());

  const konfigurasi = new DocumentBuilder()
    .setTitle('WisataKu API Gateway (Bab 7)')
    .setDescription(
      'Satu pintu HTTP untuk arsitektur microservices WisataKu. ' +
        'Gateway meneruskan permintaan ke service-destinasi (TCP 5001) dan service-reservasi (TCP 5002).',
    )
    .setVersion('2.0.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'bearer-auth')
    .build();
  const dokumen = SwaggerModule.createDocument(app, konfigurasi);
  SwaggerModule.setup('api/docs', app, dokumen);


  const port = Number(app.get(ConfigService).get<string>('PORT') ?? DEFAULT_PORT);
  await app.listen(port, '0.0.0.0');
  Logger.log(`Gateway siap di http://localhost:${port}`, 'Bootstrap');
  Logger.log(`Swagger UI: http://localhost:${port}/api/docs`, 'Bootstrap');
}

void bootstrap();
