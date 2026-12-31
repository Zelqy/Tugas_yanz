import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';

/**
 * Guard REST: memvalidasi header `Authorization: Bearer <token>`.
 * Request tanpa token / token kedaluwarsa otomatis dijawab 401.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

/**
 * Guard GraphQL: Passport perlu diberi tahu cara mengambil request
 * dari ExecutionContext milik GraphQL.
 */
@Injectable()
export class GqlAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext<{ req?: unknown }>().req;
    if (!req) {
      throw new UnauthorizedException('Token tidak ditemukan pada context GraphQL');
    }
    return req;
  }
}
