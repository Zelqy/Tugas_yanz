import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { FALLBACK_JWT_SECRET } from './auth.constants';

export interface AuthenticatedUser {
  userId: number;
  role: string;
}

interface JwtPayload {
  sub: number;
  role: string;
}

/**
 * Gateway tidak pernah menerbitkan token: ia hanya memverifikasi token yang
 * diterbitkan service-reservasi dengan secret yang sama.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET') ?? FALLBACK_JWT_SECRET,
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    return { userId: payload.sub, role: payload.role };
  }
}
