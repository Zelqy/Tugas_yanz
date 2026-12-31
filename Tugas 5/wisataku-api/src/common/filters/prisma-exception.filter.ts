import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Prisma } from '@prisma/client';
import { GraphQLError } from 'graphql';
import { Response } from 'express';

/** Pemetaan kode error Prisma -> status HTTP + pesan yang aman ditampilkan ke klien. */
const PETA_KODE: Record<string, { status: number; pesan: string }> = {
  P2002: { status: HttpStatus.CONFLICT, pesan: 'Data sudah ada (duplikat).' },
  P2003: { status: HttpStatus.BAD_REQUEST, pesan: 'Referensi data tidak valid.' },
  P2025: { status: HttpStatus.NOT_FOUND, pesan: 'Data tidak ditemukan.' },
};

/**
 * Menangkap error Prisma yang tidak terduga agar klien menerima pesan rapi,
 * bukan stack trace yang membocorkan path berkas server.
 */
@Catch(Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientValidationError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const kode =
      exception instanceof Prisma.PrismaClientKnownRequestError
        ? exception.code
        : 'VALIDASI';
    const { status, pesan } = PETA_KODE[kode] ?? {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      pesan: 'Terjadi kesalahan pada basis data.',
    };

    const barisPertama = (exception as Error).message.split('\n')[0];
    this.logger.error(`Error Prisma [${kode}] -> ${status}: ${barisPertama}`);

    if (host.getType<GqlContextType>() === 'graphql') {
      throw new GraphQLError(pesan, { extensions: { status, code: kode } });
    }

    const response = host.switchToHttp().getResponse<Response>();
    response.status(status).json({ message: pesan, statusCode: status });
  }
}
