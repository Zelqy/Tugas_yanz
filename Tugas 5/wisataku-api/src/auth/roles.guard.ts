import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedUser } from './auth.constants';
import { ROLES_KEY } from './roles.decorator';

/**
 * Otorisasi berbasis peran (RBAC).
 * Selalu dipakai SETELAH JwtAuthGuard, karena guard ini membaca request.user
 * yang diisi oleh strategi JWT.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(ROLES_KEY, context.getHandler());
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('Token tidak valid atau tidak disertakan');
    }

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Anda tidak berwenang mengakses resource ini');
    }

    return true;
  }
}
