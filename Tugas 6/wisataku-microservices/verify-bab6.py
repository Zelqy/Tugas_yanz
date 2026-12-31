#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Matriks uji Bab 6 (Microservices & API Gateway) -- proyek WisataKu.

Menembak API Gateway lewat HTTP lalu memeriksa bahwa setiap permintaan benar-benar
diteruskan ke service-destinasi (TCP 5001) dan/atau service-reservasi (TCP 5002),
termasuk alur lintas layanan (reservasi mengambil harga dari service-destinasi).

Prasyarat: ketiga layanan sudah berjalan -> bash mulai-semua.sh

Jalankan   : python verify-bab6.py
Simpan bukti: python verify-bab6.py > bukti-uji-bab6.txt 2>&1
"""

import json
import sys, os
import urllib.error
import urllib.request
from datetime import datetime

BASE = "http://127.0.0.1:3000"
STAMP = datetime.now().strftime("%d%m%Y-%H%M%S")
BARIS: list[tuple[str, object, object, bool, str]] = []
GAGAL = 0


def panggil(method: str, path: str, body=None, token: str | None = None):
    """Mengirim satu permintaan HTTP ke Gateway; mengembalikan (status, payload)."""
    data = json.dumps(body).encode("utf-8") if body is not None else None
    permintaan = urllib.request.Request(BASE + path, data=data, method=method)
    permintaan.add_header("Accept", "application/json")
    if data is not None:
        permintaan.add_header("Content-Type", "application/json")
    if token:
        permintaan.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(permintaan, timeout=20) as respon:
            isi = respon.read().decode("utf-8")
            return respon.status, (json.loads(isi) if isi.strip() else None)
    except urllib.error.HTTPError as kesalahan:
        isi = kesalahan.read().decode("utf-8")
        try:
            return kesalahan.code, (json.loads(isi) if isi.strip() else None)
        except json.JSONDecodeError:
            return kesalahan.code, isi
    except Exception as kesalahan:  # gateway mati / koneksi ditolak
        return 0, f"{type(kesalahan).__name__}: {kesalahan}"


def cek(nama: str, status: int, harapan: int, catatan: str = "") -> bool:
    global GAGAL
    lulus = status == harapan
    if not lulus:
        GAGAL += 1
    BARIS.append((nama, harapan, status, lulus, catatan))
    tanda = "LULUS" if lulus else "GAGAL"
    print(f"  [{tanda}] {nama:<58} harapan HTTP {harapan}, aktual {status}"
          + (f"  -> {catatan}" if catatan else ""))
    return lulus


def cek_nilai(nama: str, aktual, harapan, catatan: str = "") -> bool:
    global GAGAL
    lulus = aktual == harapan
    if not lulus:
        GAGAL += 1
    BARIS.append((nama, harapan, aktual, lulus, catatan))
    tanda = "LULUS" if lulus else "GAGAL"
    print(f"  [{tanda}] {nama:<58} harapan {harapan!r}, aktual {aktual!r}"
          + (f"  -> {catatan}" if catatan else ""))
    return lulus


def pesan(payload) -> str:
    if isinstance(payload, dict):
        m = payload.get("message")
        if isinstance(m, list):
            return "; ".join(str(x) for x in m)
        return str(m)
    return str(payload)[:160]


print("=" * 100)
print("BUKTI UJI BAB 6 -- MICROSERVICES & API GATEWAY (WisataKu)")
print(f"Waktu        : {datetime.now().strftime('%d %B %Y, %H:%M:%S')}")
print("Gateway      : " + BASE)
print("Layanan      : service-destinasi tcp://127.0.0.1:5001, service-reservasi tcp://127.0.0.1:5002")
print("=" * 100)

# ---------------------------------------------------------------- 1. Gateway hidup?
print("\n1. GATEWAY & JALUR TCP KE MICROSERVICE")
status, info = panggil("GET", "/")
print("   GET / -> " + json.dumps(info, ensure_ascii=False))
cek("GET / (informasi gateway)", status, 200)

status, sehat = panggil("GET", "/health")
print("   GET /health -> " + json.dumps(sehat, ensure_ascii=False))
cek("GET /health (ping TCP ke dua microservice)", status, 200)
cek_nilai("  health.destinasi.service", (sehat or {}).get("destinasi", {}).get("service"), "service-destinasi")
cek_nilai("  health.reservasi.service", (sehat or {}).get("reservasi", {}).get("service"), "service-reservasi")

# ---------------------------------------------------------------- 2. Destinasi (publik)
print("\n2. SERVICE-DESTINASI LEWAT GATEWAY (akses publik)")
status, daftar = panggil("GET", "/destinasi")
jumlah = len(daftar) if isinstance(daftar, list) else -1
cek("GET /destinasi", status, 200)
cek_nilai("  jumlah destinasi hasil seed", jumlah >= 6, True, f"{jumlah} baris")
print("   contoh : " + json.dumps((daftar or [{}])[0], ensure_ascii=False))

status, pantai = panggil("GET", "/destinasi?kategori=Pantai")
cek("GET /destinasi?kategori=Pantai (filter diteruskan sebagai payload)", status, 200)
cek_nilai("  semua hasil berkategori Pantai",
          all(d.get("kategori") == "Pantai" for d in (pantai or [])), True, f"{len(pantai or [])} baris")

status, satu = panggil("GET", "/destinasi/1")
cek("GET /destinasi/1", status, 200)
print("   GET /destinasi/1 -> " + json.dumps(satu, ensure_ascii=False))

status, hilang = panggil("GET", "/destinasi/99999")
cek("GET /destinasi/99999 (404 dari microservice diteruskan gateway)", status, 404, pesan(hilang))
status, _ = panggil("GET", "/destinasi/abc")
cek("GET /destinasi/abc (validasi parameter di gateway)", status, 400)

# ---------------------------------------------------------------- 3. Autentikasi
print("\n3. AUTENTIKASI (data pengguna ada di service-reservasi)")
status, masuk_wisatawan = panggil("POST", "/auth/login", {"email": "wisatawan@wisataku.id", "password": os.environ["PASS_LAB"]})
cek("POST /auth/login wisatawan", status, 200)
token_wisatawan = (masuk_wisatawan or {}).get("access_token", "")
print("   user  -> " + json.dumps((masuk_wisatawan or {}).get("user"), ensure_ascii=False))


status, masuk_admin = panggil("POST", "/auth/login", {"email": "admin@wisataku.id", "password": os.environ["PASS_LAB"]})
cek("POST /auth/login admin", status, 200)
token_admin = (masuk_admin or {}).get("access_token", "")

status, salah = panggil("POST", "/auth/login", {"email": "admin@wisataku.id", "password": "password-salah"})
cek("POST /auth/login password salah", status, 401, pesan(salah))

email_uji = f"uji-bab6-{STAMP}@mail.test"
status, baru = panggil("POST", "/auth/register", {"nama": "Pengguna Uji Bab6", "email": email_uji, "password": os.environ["PASS_LAB"]})
cek("POST /auth/register (akun baru)", status, 201, f"email {email_uji}")
print("   hasil -> " + json.dumps(baru, ensure_ascii=False))
status, dobel = panggil("POST", "/auth/register", {"nama": "Pengguna Uji Bab6", "email": email_uji, "password": os.environ["PASS_LAB"]})
cek("POST /auth/register email duplikat", status, 409, pesan(dobel))

# ---------------------------------------------------------------- 4. Otorisasi JWT + roles
print("\n4. OTORISASI (JWT diverifikasi di Gateway, peran dicek RolesGuard)")
status, _ = panggil("POST", "/destinasi", {"nama": "X", "kategori": "Pantai", "hargaTiket": 1})
cek("POST /destinasi tanpa token", status, 401)
status, tolak = panggil("POST", "/destinasi", {"nama": "X", "kategori": "Pantai", "hargaTiket": 1}, token_wisatawan)
cek("POST /destinasi dengan token wisatawan (bukan admin)", status, 403, pesan(tolak))
status, _ = panggil("POST", "/destinasi", {"nama": "Tanpa Harga", "kategori": "Pantai"}, token_admin)
cek("POST /destinasi payload tidak valid (hargaTiket kosong)", status, 400)

# ---------------------------------------------------------------- 5. CRUD destinasi oleh admin
print("\n5. CRUD DESTINASI (admin) -- pesan destinasi.create/update/remove")
nama_uji = f"Destinasi Uji Bab6 {STAMP}"
status, dibuat = panggil("POST", "/destinasi",
                         {"nama": nama_uji, "kategori": "Pantai", "lokasi": "Lombok Timur", "hargaTiket": 12500},
                         token_admin)
cek("POST /destinasi (admin) menyimpan ke basis data destinasi", status, 201)
id_uji = (dibuat or {}).get("id")
print("   tersimpan -> " + json.dumps(dibuat, ensure_ascii=False))

status, cek_satu = panggil("GET", f"/destinasi/{id_uji}")
cek("GET /destinasi/{id baru}", status, 200)
cek_nilai("  nama sesuai", (cek_satu or {}).get("nama"), nama_uji)

status, diubah = panggil("PATCH", f"/destinasi/{id_uji}", {"hargaTiket": 15000}, token_admin)
cek("PATCH /destinasi/{id baru} (admin)", status, 200)
cek_nilai("  hargaTiket setelah diubah", (diubah or {}).get("hargaTiket"), 15000)

status, lengkap = panggil("GET", "/destinasi/1/lengkap")
cek("GET /destinasi/1/lengkap (agregasi 3 pesan TCP)", status, 200)
cek_nilai("  ada ulasanTerbaru", isinstance((lengkap or {}).get("ulasanTerbaru"), list), True,
          f"{len((lengkap or {}).get('ulasanTerbaru') or [])} ulasan")
cek_nilai("  ada fasilitas", isinstance((lengkap or {}).get("fasilitas"), list), True,
          f"{len((lengkap or {}).get('fasilitas') or [])} fasilitas")

status, ulasan = panggil("POST", f"/destinasi/{id_uji}/ulasan", {"rating": 4, "komentar": "Uji bab 6"}, token_wisatawan)
cek("POST /destinasi/{id baru}/ulasan (wisatawan)", status, 201, pesan(ulasan))
status, setelah_ulasan = panggil("GET", f"/destinasi/{id_uji}")
cek_nilai("  ratingRata dihitung ulang di microservice", (setelah_ulasan or {}).get("ratingRata"), 4)

# ---------------------------------------------------------------- 6. Reservasi: lintas layanan
print("\n6. RESERVASI -- KOMUNIKASI ANTAR-MICROSERVICE (harga dari service-destinasi)")
status, tolak_anon = panggil("POST", "/reservasi",
                             {"destinasiId": id_uji, "tanggalKunjungan": "2026-12-25", "jumlahTiket": 2})
cek("POST /reservasi tanpa token", status, 401)

status, reservasi = panggil("POST", "/reservasi",
                            {"destinasiId": id_uji, "tanggalKunjungan": "2026-12-25", "jumlahTiket": 2},
                            token_wisatawan)
cek("POST /reservasi (wisatawan, userId dari JWT)", status, 201, pesan(reservasi))
print("   tersimpan -> " + json.dumps(reservasi, ensure_ascii=False))
total = (reservasi or {}).get("totalHarga")
cek_nilai("  totalHarga = hargaTiket (15000) x jumlahTiket (2)", total, 30000,
          "harga diambil service-reservasi dari service-destinasi lewat TCP")
cek_nilai("  status awal reservasi", (reservasi or {}).get("status"), "pending")

status, tujuan_hilang = panggil("POST", "/reservasi",
                                {"destinasiId": 99999, "tanggalKunjungan": "2026-12-25", "jumlahTiket": 1},
                                token_wisatawan)
cek("POST /reservasi destinasi tidak ada (404 diteruskan dari service-destinasi)", status, 404, pesan(tujuan_hilang))

status, tanggal_salah = panggil("POST", "/reservasi",
                                {"destinasiId": id_uji, "tanggalKunjungan": "besok", "jumlahTiket": 1},
                                token_wisatawan)
cek("POST /reservasi tanggalKunjungan tidak valid", status, 400, pesan(tanggal_salah))

status, saya = panggil("GET", "/reservasi/saya", token=token_wisatawan)
cek("GET /reservasi/saya", status, 200)
cek_nilai("  reservasi milik pengguna token", len(saya or []) >= 1, True, f"{len(saya or [])} reservasi")

# ---------------------------------------------------------------- 7. Dokumentasi & pembersihan
print("\n7. DOKUMENTASI & PEMBERSIHAN")
status, dokumen = panggil("GET", "/api/docs-json")
cek("GET /api/docs-json (OpenAPI gateway)", status, 200)
cek_nilai("  skema keamanan bearer-auth terdaftar",
          "bearer-auth" in ((dokumen or {}).get("components", {}).get("securitySchemes") or {}), True)
print("   endpoint terdokumentasi: " + ", ".join(sorted((dokumen or {}).get("paths", {}).keys())))

status, hapus = panggil("DELETE", f"/destinasi/{id_uji}", token=token_admin)
cek("DELETE /destinasi/{id baru} (admin, bersihkan data uji)", status, 200, pesan(hapus))
status, _ = panggil("GET", f"/destinasi/{id_uji}")
cek("GET /destinasi/{id baru} setelah dihapus", status, 404)
status, hapus2 = panggil("DELETE", "/destinasi/9999", token=token_admin)
cek("DELETE /destinasi/9999 (tidak ada)", status, 404, pesan(hapus2))

# ---------------------------------------------------------------- ringkasan
print("\n" + "=" * 100)
total_uji = len(BARIS)
print(f"RINGKASAN: {total_uji - GAGAL}/{total_uji} pemeriksaan LULUS, {GAGAL} GAGAL.")
print("=" * 100)
sys.exit(1 if GAGAL else 0)
