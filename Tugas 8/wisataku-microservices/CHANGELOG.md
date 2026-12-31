# Catatan rilis WisataKu

## 2.1.0 · Bab VIII · 31 Desember 2026
- Gateway menambahkan GraphQL berbasis skema dengan tiga query dan satu mutation. Data diambil melalui ClientProxy, tanpa koneksi langsung Gateway ke MariaDB. Penulisan ulasan memerlukan JWT.
- Akun demo admin dibentuk saat inisialisasi. Registrasi publik tetap menghasilkan wisatawan. Studio lokal /demo/ memperagakan alur kedua peran tanpa menampilkan token.
- Jest, Supertest, pembandingan respons REST dan GraphQL, serta pencocokan rute aktif dengan OpenAPI ditambahkan. Dokumentasi menambahkan respons penolakan.
- Port host 3008 untuk isolasi dari Tugas 7. Port kontainer Gateway tetap 3000. Nomor 2.1.0 adalah rilis sistem, bukan versi URI atau versi format OpenAPI.

## 2.0.0 · Bab VII · 31 Desember 2026
- Docker Compose, MariaDB, dua layanan data, dan Gateway. Rute lama, v1 dan katalog v2 berdampingan. Harga anak adalah simulasi, belum masuk kontrak pembayaran.

## Rencana kompatibilitas
Belum ada tanggal penghentian v1. Sebelum penghentian, umumkan panduan migrasi, pantau pemakaian per versi dan p95, serta periksa klien yang masih memakai rute lama. Masa evaluasi disarankan 90 hari dan sekurangnya 30 hari tanpa penggunaan rute yang hendak dihentikan. Pertahankan operasi tulis v1 sampai tersedia pengganti setara. Rencana ini belum diberlakukan.
