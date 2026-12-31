# Tugas 7 — Deployment WisataKu

Bab VII, bagian 7.1–7.4. Tiga aplikasi NestJS dan satu MariaDB menggunakan jaringan internal Docker Compose. Dibangun dari arsitektur Tugas 6. Gunakan Docker Desktop (Linux containers), Docker Compose v2+ dan Python 3.10+. Tidak perlu memasang Node di host. Gunakan direktori baru dengan port 3000 tersedia dan nama proyek Compose yang belum digunakan.

## Dari arsip baru

Masuk ke folder yang berisi docker-compose.yml. Jalankan:

```sh
python init.py
docker compose up --build -d --wait
docker compose ps
curl http://127.0.0.1:3000/health
curl http://127.0.0.1:3000/destinasi
curl http://127.0.0.1:3000/v1/destinasi/1
curl http://127.0.0.1:3000/v2/destinasi/1
python uji.py
```

`init.py` hanya untuk instalasi pertama, membuat `.env` tanpa menimpa berkas yang ada. Jika folder sudah memiliki `.env`, lewati langkah itu. Simpan kunci bersama cadangan, jangan bagikan. Compose memakai nama `wisataku7`. Jika sudah berjalan di komputer ini, gunakan instalasi yang ada. Jangan menjalankan dua salinan dengan nama proyek sama. Inisialisasi SQL hanya berjalan pada volume baru. Restart tidak mengubah password MariaDB. Data latihan: 6 destinasi, tanpa akun admin bawaan. `uji.py` menambah satu pengguna wisatawan dan satu pesanan latihan per eksekusi. Pakai hanya dengan data latihan ini. Untuk pengujian ulang, simpan bukti lama sebelum menjalankan karena Bukti/uji.json akan diperbarui.

Buka [Swagger UI](http://127.0.0.1:3000/api/docs). Uji k6 dari root proyek dengan Docker (PowerShell atau Bash):

```sh
docker run --rm --network wisataku7_default -v "${PWD}/load-test.js:/test.js:ro" -e BASE_URL=http://gateway:3000 grafana/k6:2.4.0 run --summary-trend-stats "avg,min,med,max,p(90),p(95),p(99)" /test.js
```

Jika k6 sudah terpasang di host: `k6 run load-test.js`. Pengukuran di lampiran menggunakan jaringan internal; hasil host dapat berbeda. Gunakan `docker compose stop` untuk menjeda dan `docker compose start` untuk menjalankan kembali. Volume `wisataku7_db` menyimpan dua basis data. Jangan hapus volume jika data masih dibutuhkan.

## Bukti dan batasan

`Bukti/` memuat hasil pengujian saat penyusunan laporan, bukan janji angka yang sama pada perangkat lain. Lihat CHANGELOG.md untuk dukungan v1/v2. Versi v2 hanya daftar dan detail, tanpa penagihan tarif anak. Kredensial nyata, volume, node_modules, dan arsip image tidak dibundel. Image dibangun dari tiga Dockerfile dan lockfile. Untuk menyimpan image aplikasi secara terpisah: `docker image save -o wisataku7.tar wisataku7-gateway wisataku7-service-destinasi wisataku7-service-reservasi`.

## Penerapan cloud (belum dijalankan)

Gunakan VPS yang disetujui dengan Docker Compose, salin proyek tanpa `.env`, buat kunci baru di server dan jalankan Compose. Pertahankan port internal. Arahkan reverse proxy HTTPS pada VPS ke 127.0.0.1:3000, aktifkan TLS untuk domain dan batasi akses dokumentasi. Jangan mempublikasikan 3306, 5001 atau 5002. Dari jaringan berbeda, periksa status kedua layanan di `/health`, katalog v1 dan v2 serta sertifikat. Catat URL, waktu dan status yang benar-benar diperoleh. Simpan backup dan lakukan uji pemulihan sebelum melayani data nyata. Paket ini bukan bukti deployment cloud atau hasil npm audit.
