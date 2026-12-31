import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const jwtMock = { sign: jest.fn(() => 'fake-token') };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('register', () => {
    it('harus menolak registrasi jika email sudah terdaftar', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ id: 1, email: 'ada@example.com' });

      await expect(
        service.register({ nama: 'Budi', email: 'ada@example.com', password: 'rahasia123' }),
      ).rejects.toThrow(ConflictException);
    });

    it('harus menyimpan password sebagai hash bcrypt, bukan plaintext', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockImplementation(
        ({ data }: { data: { nama: string; email: string; passwordHash: string; role: string } }) =>
          Promise.resolve({ id: 1, ...data }),
      );

      await service.register({ nama: 'Budi', email: 'budi@example.com', password: 'rahasia123' });

      const created = prismaMock.user.create.mock.calls[0][0] as {
        data: { passwordHash: string; role: string };
      };
      expect(created.data.passwordHash).not.toBe('rahasia123');
      expect(await bcrypt.compare('rahasia123', created.data.passwordHash)).toBe(true);
      // role default adalah wisatawan
      expect(created.data.role).toBe('wisatawan');
    });
  });

  describe('login', () => {
    it('harus mengembalikan access_token untuk kredensial yang benar', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 7,
        email: 'siti@example.com',
        role: 'wisatawan',
        passwordHash: await bcrypt.hash('rahasia123', 10),
      });

      const result = await service.login({ email: 'siti@example.com', password: 'rahasia123' });

      expect(result.access_token).toBe('fake-token');
      expect(result.token_type).toBe('Bearer');
      expect(jwtMock.sign).toHaveBeenCalledWith({ sub: 7, role: 'wisatawan' });
    });

    it('harus menolak login jika password salah (401)', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 7,
        email: 'siti@example.com',
        role: 'wisatawan',
        passwordHash: await bcrypt.hash('rahasia123', 10),
      });

      await expect(
        service.login({ email: 'siti@example.com', password: 'salahbanget' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('harus menolak login jika email tidak terdaftar (401)', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: 'tidakada@example.com', password: 'rahasia123' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
