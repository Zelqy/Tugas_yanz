# Siklus hidup API WisataKu

## 2.0.0 • 31 Desember 2026 — praktikum lokal
- Gateway, dua layanan TCP dan MariaDB 11 berjalan dalam satu jaringan Compose. Tidak ada migrasi otomatis dari SQLite lama.
- GET /destinasi dan GET /v1/destinasi tetap mengirim hargaTiket. Rute tanpa versi dipertahankan untuk klien Bab VI.
- GET /v2/destinasi dan GET /v2/destinasi/:id mengganti hargaTiket dengan hargaDewasa serta hargaAnak (simulasi 50%, dibulatkan). Filter kategori tetap berlaku. Tidak ada operasi tulis v2.
- Reservasi v1 masih menghitung seluruh tiket dengan tarif tunggal dari katalog. Jangan memakai angka simulasi anak untuk penagihan.
- Registrasi publik menetapkan peran wisatawan. Kunci JWT wajib disediakan melalui lingkungan.

## Migrasi yang diusulkan, belum diberlakukan
- Saat rencana disetujui (H), umumkan daftar rute lama, pemilik klien dan contoh migrasi. Beri tahu pemakai melalui catatan rilis serta dokumentasi.
- H+30: periksa penggunaan setiap versi, kesalahan 4xx/5xx, uji kontrak dan p95. Klien baru untuk detail dan daftar dapat memilih v2. Fitur lain tetap v1.
- H+90 paling awal: evaluasi penutupan rute tanpa versi jika seluruh klien telah bermigrasi dan tidak ada lalu lintas lama selama 30 hari. Tunda jika masih digunakan. Belum ada tanggal penghentian v1.
- Sebelum tiap rilis, cadangkan MariaDB, simpan identitas image dan uji pemulihan. Jika respons tidak kompatibel, arahkan pembaca kembali ke v1 dan pulihkan image sebelumnya yang kompatibel dengan skema data.
