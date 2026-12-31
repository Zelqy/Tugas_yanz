# WisataKu • Tugas 8

Backend NestJS untuk pencarian destinasi, ulasan dan reservasi tiket. Gateway menyediakan REST dan GraphQL pada satu host. Dua proses TCP menangani katalog (5001) dan pengguna serta transaksi (5002). MariaDB 11 memakai dua basis data terpisah pada port internal 3306. Hanya Gateway diterbitkan di 127.0.0.1:3008, diteruskan ke port kontainer 3000. Tugas 7 tetap dapat berjalan di port 3000 host.

## Instalasi lokal

Butuh Docker Desktop dengan Linux containers, Compose v2+, Python 3 dan internet untuk build pertama. Jalankan dari folder yang berisi docker-compose.yml, di direktori baru. Pastikan port 3008 dan nama proyek wisataku8 belum dipakai oleh instalasi lain. Jika memakai instalasi yang sudah berjalan di laptop, langsung buka tautan demo. Jangan jalankan dua salinan sekaligus dengan volume yang sama.

```sh
python init.py
docker compose up --build -d --wait
docker compose ps
```

`init.py` hanya sekali, menulis kunci dan kata sandi acak ke `.env`. Jangan membagikan file tersebut atau menimpanya saat volume masih ada. Pada volume baru, init-db.sh membuat tabel dan akun layanan terbatas. Katalog diisi enam destinasi, seed admin mengambil ADMIN_PASSWORD dari lingkungan. Jalankan `docker compose stop` untuk menjeda atau `docker compose start` untuk melanjutkan tanpa menghapus data.

## Demonstrasi

- [Studio demo](http://127.0.0.1:3008/demo/) — klik berurutan dari daftar, login, cari, detail GraphQL, pesan tiket, riwayat, uji izin, harga v2. Setiap sesi membuat akun latihan baru. Tombol pemesanan benar-benar menyimpan transaksi. Periksa 403 saat wisatawan mencoba menghapus. Klik mode admin, gunakan nilai ADMIN_PASSWORD dari .env lokal, login, tambah, perbarui, bersihkan. Jangan tampilkan rahasia ketika berbagi layar.
- [Swagger](http://127.0.0.1:3008/api/docs) · [OpenAPI](http://127.0.0.1:3008/api/docs-json) · [Health](http://127.0.0.1:3008/health). Kontrak statis tersedia di Bukti/openapi.json. HTTP 200 pada health perlu disertai status ok kedua layanan.
- POST `http://127.0.0.1:3008/graphql` dengan Content-Type application/json. Gunakan editor GraphQL atau Studio demo. Contoh JSON: `{"query":"{destinasi(id:1){nama hargaTiket ulasan{rating komentar} fasilitas{namaFasilitas}}}"}`. Operasi lain: `cariDestinasi(kategori: String)`, `ulasanByDestinasi(destinasiId: Int!)` dan `tambahUlasan(input: CreateUlasanInput!)`. Untuk mutasi, masukkan destinasiId, rating 1–5 dan komentar. Periksa errors walau HTTP 200.
- POST /auth/register menerima nama, email, password (minimal enam karakter). Login melalui POST /auth/login memakai email dan password. Gunakan `Authorization: Bearer <token>` untuk rute terproteksi. Registrasi umum menghasilkan wisatawan. Akun admin demo: admin@example.test. JWT berlaku 1 jam.
- GET /destinasi dan /v1/destinasi mengirim hargaTiket. GET /v2/destinasi dan /v2/destinasi/:id menyediakan hargaDewasa dan hargaAnak (simulasi 50%, dibulatkan). Reservasi memakai hargaTiket tunggal. Tidak ada pembayaran nyata.

## Tes lokal

Node.js 24 dan npm diperlukan untuk menjalankan tes di host. Setelah Compose sehat, dari folder proyek:

```sh
cd gateway
npm ci --ignore-scripts --no-audit --no-fund
npm run test
npm run test:e2e
cd ..
python check.py
```

Jest menggunakan JavaScript pada hasil kompilasi TypeScript. Supertest hanya menargetkan 127.0.0.1:3008. Gunakan lingkungan latihan berisi data seed. Tes E2E dan check.py membuat akun serta pesanan; destinasi sementara dibersihkan. check.py memperbarui berkas JSON bukti, jadi salin Bukti/ sebelum pengujian bila ingin menyimpan hasil sebelumnya. Jangan menjalankan tes tulis pada data produksi. Dari Git Bash, jalankan k6:

```sh
docker run --rm --network wisataku8_default -i -e BASE_URL=http://gateway:3000 grafana/k6:2.4.0 run --quiet --no-color --summary-trend-stats 'avg,min,med,max,p(90),p(95),p(99)' - < load-test.js
```

## Panduan presentasi 8.6

5 menit arsitektur; 10 menit alur wisatawan; 5 menit admin; 5 menit Compose, Swagger dan pengujian; 10 menit tanya jawab. MP4 merupakan ringkasan visual tanpa suara dari sesi lokal. Berkas ini tidak menyatakan bahwa GitHub, hosting publik atau YouTube telah dipublikasikan. Pertahankan batas loopback, pisahkan demo dan akun latihan dari server produksi. Sebelum rilis, tambahkan kebijakan penghapusan tujuan yang masih mempunyai reservasi dan cadangkan data.
