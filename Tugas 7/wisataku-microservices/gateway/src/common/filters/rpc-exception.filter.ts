import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Response } from 'express';
import { toHttpException } from '../microservice-client';

/** Jaring pengaman: RpcException yang lolos ke lapisan HTTP tetap dijawab JSON berstatus. */
@Catch(RpcException)
export class RpcExceptionFilter implements ExceptionFilter<RpcException> {
  catch(exception: RpcException, host: ArgumentsHost) {
    const http = toHttpException(exception, 'tidak diketahui');
    host.switchToHttp().getResponse<Response>().status(http.getStatus()).json(http.getResponse());
  }
}
