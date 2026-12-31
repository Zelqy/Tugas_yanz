import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Observable } from 'rxjs';

/**
 * Menjembatani pengecualian gaya HTTP agar balasan TCP tetap membawa statusnya.
 *
 * Penting dipahami: filter bawaan transport (BaseRpcExceptionFilter) hanya
 * mengirim isi pengecualian bila objek yang dilempar adalah RpcException.
 * NotFoundException, ConflictException, ForbiddenException, dan galat
 * ValidationPipe semuanya HttpException sehingga -- tanpa filter ini -- Nest
 * membalas "Internal server error" dan Gateway kehilangan status 404/409/403/400.
 */
@Catch()
export class RpcHttpExceptionFilter extends BaseRpcExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): Observable<unknown> {
    if (!(exception instanceof HttpException)) {
      return super.catch(exception, host);
    }

    const respons = exception.getResponse();
    const isi =
      typeof respons === 'string'
        ? { statusCode: exception.getStatus(), message: respons }
        : (respons as Record<string, unknown>);

    return super.catch(new RpcException(isi), host);
  }
}
