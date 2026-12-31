import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { RpcExceptionFilter } from './common/filters/rpc-exception.filter';

const DEFAULT_PORT = 3000;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(process.cwd(),'public'),{prefix:'/demo/'});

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
    .setTitle('WisataKu API Gateway (Bab 8)')
    .setDescription(
      'Satu pintu HTTP untuk arsitektur microservices WisataKu. ' +
        'Gateway meneruskan permintaan ke service-destinasi (TCP 5001) dan service-reservasi (TCP 5002).',
    )
    .setVersion('2.1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'bearer-auth')
    .build();
  const dokumen = SwaggerModule.createDocument(app, konfigurasi);
  for (const [path, item] of Object.entries(dokumen.paths)) {
    for(const [method, op] of Object.entries(item as Record<string,any>)) {
      if (!op.responses) continue;
      const add=(c:string,description:string)=>{op.responses[c]??={description}};
      if(method!=='get'||path.includes('{id}'))add('400','Input tidak valid');
      if(path.includes('{id}')||path.endsWith('/reservasi'))add('404','Destinasi tidak ditemukan');
      if(path.endsWith('/register'))add('409','Email telah terdaftar');
      if(path.endsWith('/login')||op.security?.length)add('401','Autentikasi diperlukan');
      if(op.security?.length)add('403','Peran tidak sesuai');
      add('502','Layanan internal tidak tersedia');
    }
  }
  SwaggerModule.setup('api/docs', app, dokumen);


  const port = Number(app.get(ConfigService).get<string>('PORT') ?? DEFAULT_PORT);
  await app.listen(port, '0.0.0.0');
  Logger.log(`Gateway siap di http://localhost:${port}`, 'Bootstrap');
  Logger.log(`Swagger UI: http://localhost:${port}/api/docs`, 'Bootstrap');
}

void bootstrap();
