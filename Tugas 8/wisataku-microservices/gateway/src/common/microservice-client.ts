import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

const logger = new Logger('MicroserviceClient');

export interface RpcErrorPayload {
  statusCode?: number;
  status?: number;
  message?: string | string[];
  error?: string;
}

/**
 * Microservice mengirim kesalahan sebagai objek (atau string JSON) berisi
 * statusCode. Fungsi ini membaca bentuk apa pun yang datang dari TCP.
 */
export function readRpcError(raw: unknown): RpcErrorPayload | undefined {
  const berbentukStatus = (value: unknown) =>
    value !== null && typeof value === 'object' &&
    (typeof (value as RpcErrorPayload).statusCode === 'number' ||
     typeof (value as RpcErrorPayload).status === 'number');

  if (berbentukStatus(raw)) {
    return raw as RpcErrorPayload;
  }
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (berbentukStatus(parsed)) {
        return parsed as RpcErrorPayload;
      }
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/** Menerjemahkan kesalahan RPC menjadi HttpException agar Gateway tetap bicara HTTP. */
export function toHttpException(error: unknown, pattern: string): HttpException {
  const raw = error instanceof RpcException ? error.getError() : error;
  const payload =
    readRpcError(raw) ?? readRpcError((error as { message?: unknown })?.message);

  if (payload) {
    const status = (payload.statusCode ?? payload.status) as number;
    return new HttpException(
      {
        statusCode: status,
        message: payload.message ?? 'Permintaan ke layanan internal ditolak',
        error: payload.error ?? 'Microservice Error',
      },
      status,
    );
  }

  logger.error(`Gagal menghubungi microservice pada pattern "${pattern}": ${String(raw)}`);
  return new HttpException(
    {
      statusCode: HttpStatus.BAD_GATEWAY,
      message: 'Layanan internal tidak dapat dihubungi',
      error: 'Bad Gateway',
    },
    HttpStatus.BAD_GATEWAY,
  );
}

/** Mengirim pesan RPC ke microservice; kesalahan internal diubah menjadi status HTTP. */
export async function sendTo<T>(
  client: ClientProxy,
  pattern: string,
  payload: unknown,
): Promise<T> {
  try {
    return await firstValueFrom(client.send<T>(pattern, payload));
  } catch (error) {
    throw toHttpException(error, pattern);
  }
}
