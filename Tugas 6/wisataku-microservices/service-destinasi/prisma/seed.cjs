/* Seed service-destinasi: 6 destinasi WisataKu + fasilitas + ulasan.
   Dijalankan dengan: npx prisma db seed   (idempoten -- dilewati bila data sudah ada) */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const DATA = [
  {
    nama: 'Pantai Kuta Mandalika',
    kategori: 'Pantai',
    lokasi: 'Lombok Tengah',
    hargaTiket: 15000,
    fasilitas: ['Parkir', 'Toilet', 'Musholla', 'Warung'],
    ulasan: [
      { rating: 5, komentar: 'Pemandangan pantai sangat indah' },
      { rating: 4, komentar: 'Airnya jernih, ramai saat akhir pekan' },
      { rating: 5, komentar: 'Cocok untuk liburan keluarga' },
    ],
  },
  {
    nama: 'Gili Trawangan',
    kategori: 'Pulau',
    lokasi: 'Lombok Utara',
    hargaTiket: 20000,
    fasilitas: ['Dermaga', 'Penyewaan Sepeda', 'Snorkeling', 'Homestay'],
    ulasan: [
      { rating: 5, komentar: 'Snorkeling di sini sangat seru' },
      { rating: 4, komentar: 'Sunset terbaik yang pernah saya lihat' },
    ],
  },
  {
    nama: 'Bukit Merese',
    kategori: 'Bukit',
    lokasi: 'Lombok Tengah',
    hargaTiket: 10000,
    fasilitas: ['Parkir', 'Warung', 'Spot Foto'],
    ulasan: [
      { rating: 5, komentar: 'Sunset luar biasa, wajib naik ke puncak' },
      { rating: 4, komentar: 'Jalan naik cukup menantang' },
    ],
  },
  {
    nama: 'Desa Sade',
    kategori: 'Budaya',
    lokasi: 'Lombok Tengah',
    hargaTiket: 25000,
    fasilitas: ['Pemandu', 'Galeri Tenun', 'Toilet'],
    ulasan: [
      { rating: 4, komentar: 'Budaya Sasak sangat kental terasa' },
      { rating: 5, komentar: 'Pemandu ramah dan informatif' },
    ],
  },
  {
    nama: 'Air Terjun Sendang Gile',
    kategori: 'Gunung',
    lokasi: 'Lombok Utara',
    hargaTiket: 15000,
    fasilitas: ['Pemandu', 'Gazebo', 'Parkir'],
    ulasan: [{ rating: 5, komentar: 'Sejuk, asri, dan tidak terlalu ramai' }],
  },
  {
    nama: 'Sate Bulayak Suranadi',
    kategori: 'Kuliner',
    lokasi: 'Lombok Barat',
    hargaTiket: 12000,
    fasilitas: ['Tempat Duduk', 'Parkir'],
    ulasan: [
      { rating: 5, komentar: 'Sate khas Lombok dengan bumbu unik' },
      { rating: 4, komentar: 'Porsi cukup besar untuk harga segini' },
    ],
  },
];

async function main() {
  const jumlah = await prisma.destinasi.count();
  if (jumlah > 0) {
    console.log(`[seed] service-destinasi: ${jumlah} destinasi sudah ada, seed dilewati.`);
    return;
  }

  for (const item of DATA) {
    const rata =
      item.ulasan.reduce((total, u) => total + u.rating, 0) / item.ulasan.length;

    const destinasi = await prisma.destinasi.create({
      data: {
        nama: item.nama,
        kategori: item.kategori,
        lokasi: item.lokasi,
        hargaTiket: item.hargaTiket,
        ratingRata: Number(rata.toFixed(2)),
      },
    });

    for (const namaFasilitas of item.fasilitas) {
      await prisma.fasilitas.create({
        data: { destinasiId: destinasi.id, namaFasilitas },
      });
    }
    for (const ulasan of item.ulasan) {
      await prisma.ulasan.create({ data: { destinasiId: destinasi.id, ...ulasan } });
    }
    console.log(`[seed] + ${destinasi.nama} (${destinasi.kategori})`);
  }

  console.log(`[seed] service-destinasi selesai: ${await prisma.destinasi.count()} destinasi, `
    + `${await prisma.ulasan.count()} ulasan, ${await prisma.fasilitas.count()} fasilitas.`);
}

main()
  .catch((error) => {
    console.error('[seed] gagal:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
