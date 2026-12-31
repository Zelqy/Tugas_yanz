import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload } from '../common/types';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const DEFAULT_ROUNDS = 10;

@Injectable()
export class PenggunaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private get rounds() {
    return Number(process.env.BCRYPT_ROUNDS ?? DEFAULT_ROUNDS);
  }

  async register(dto: RegisterDto) {
    const terdaftar = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (terdaftar) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user = await this.prisma.user.create({
      data: {
        nama: dto.nama,
        email: dto.email,
        passwordHash: await bcrypt.hash(dto.password, this.rounds),
        role: 'wisatawan',
      },
    });

    return { id: user.id, nama: user.nama, email: user.email, role: user.role };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload: JwtPayload = { sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      token_type: 'Bearer',
      expires_in: process.env.JWT_EXPIRES_IN ?? '1d',
      user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
    };
  }

  async findById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, nama: true, email: true, role: true },
    });
    if (!user) {
      throw new NotFoundException(`Pengguna dengan id ${id} tidak ditemukan`);
    }
    return user;
  }
}
