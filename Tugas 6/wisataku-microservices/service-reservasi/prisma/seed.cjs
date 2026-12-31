/* Seed service-reservasi: akun admin & wisatawan untuk pengujian Bab 6. */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

const AKUN = [
  { nama: 'Admin WisataKu', email: 'admin@wisataku.id', password: process.env.PASS_LAB, role: 'admin' },
  { nama: 'Wisatawan Contoh', email: 'wisatawan@wisataku.id', password: process.env.PASS_LAB, role: 'wisatawan' },
];

async function main() {
  const rounds = Number(process.env.BCRYPT_ROUNDS ?? 10);
  for (const akun of AKUN) {
    const passwordHash = await bcrypt.hash(akun.password, rounds);
    const user = await prisma.user.upsert({
      where: { email: akun.email },
      update: { nama: akun.nama, passwordHash, role: akun.role },
      create: { nama: akun.nama, email: akun.email, passwordHash, role: akun.role },
    });
    console.log(`[seed] user siap: ${user.email} (${user.role})`);
  }
  console.log(`[seed] service-reservasi selesai: ${await prisma.user.count()} pengguna.`);
}

main()
  .catch((error) => {
    console.error('[seed] gagal:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
