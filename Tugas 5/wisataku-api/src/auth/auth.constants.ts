/**
 * Nilai default dipakai hanya untuk pengembangan lokal.
 * Pada produksi, JWT_SECRET wajib diisi melalui variabel lingkungan / .env.
 */
import { randomBytes } from 'node:crypto';
export const DEFAULT_JWT_SECRET = randomBytes(32).toString('hex');
export const DEFAULT_JWT_EXPIRES_IN = '1d';

export interface JwtPayload {
  sub: number;
  role: string;
}

export interface AuthenticatedUser {
  userId: number;
  role: string;
}
