import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload } from './auth.constants';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

/** Jumlah round salt bcrypt — semakin tinggi semakin lambat dipecahkan. */
export const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /** Registrasi pengguna baru; password selalu disimpan sebagai hash bcrypt. */
  async register(dto: RegisterDto) {
    const { nama, email, password, role } = dto;

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await this.prisma.user.create({
      data: { nama, email, passwordHash, role: role ?? 'wisatawan' },
    });

    // passwordHash tidak pernah dikembalikan ke client
    return { id: user.id, nama: user.nama, email: user.email, role: user.role };
  }

  /** Login: verifikasi hash password, lalu terbitkan access token JWT. */
  async login(dto: LoginDto) {
    const { email, password } = dto;

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      // Pesan sengaja sama untuk email tidak ada maupun password salah
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload: JwtPayload = { sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      token_type: 'Bearer',
    };
  }
}
