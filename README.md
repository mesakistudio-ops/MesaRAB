# MesaRAB

Aplikasi web untuk menyusun Rencana Anggaran Biaya (RAB) bangunan. Masukkan ukuran bangunan, lalu volume, AHSP, harga satuan, rekapitulasi, kebutuhan bahan, dan kurva S terisi otomatis. Hasilnya bisa diunduh sebagai Excel berumus dan PDF.

## Menjalankan

Aplikasi ini statis, tanpa server khusus. Akun pengguna bersifat opsional.

- **GitHub Pages:** buka Settings → Pages, pilih branch utama dan folder `/ (root)`, lalu Save.
- **Di komputer sendiri:** jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`. Membuka `index.html` dengan klik dua kali tidak bisa, karena browser memblokir pemuatan data.

Unduhan Excel dan PDF memerlukan internet untuk memuat ExcelJS dan jsPDF dari jsDelivr.

## Isi

| Berkas | Isi |
|---|---|
| `index.html` | Aplikasi siap pakai, hasil gabungan `sumber/` |
| `ahsp-cipta-karya.json` | 2.818 analisa, Lampiran VI SE Dirjen Bina Konstruksi 47/SE/Dk/2026 |
| `ahsp-bina-marga.json` | 1.102 analisa, Lampiran V surat edaran yang sama |
| `harga-dasar.json` | Harga upah, bahan, dan alat |
| `akun.json` | Alamat dan kunci publik untuk akun pengguna |
| `database/` | Skema database dan aturan aksesnya |
| `pustaka/` | supabase-js 2.120.0 (lisensi MIT) |
| `sumber/` | Kode sumber |
| `susun.sh` | Menggabungkan `sumber/` menjadi `index.html` |

Ubah kode di `sumber/`, lalu jalankan `sh susun.sh`.

## Akun pengguna

Pendaftaran akun memakai [Supabase](https://supabase.com). Selama `akun.json` kosong, MesaRAB berjalan tanpa akun.

1. Buat proyek di Supabase.
2. Buka SQL Editor, tempel isi `database/skema.sql`, lalu Run.
3. Di Authentication → URL Configuration, isi Site URL dan Redirect URLs dengan alamat MesaRAB, misalnya `https://mesakistudio-ops.github.io/MesaRAB/`.
4. Atur email di Authentication. Pengirim bawaan Supabase hanya mengirim ke anggota tim proyek. Pilih salah satu:
   - pasang SMTP sendiri, lalu ubah `lupaSandi` di `akun.json` menjadi `true`; atau
   - matikan Confirm email. Orang bisa langsung masuk, tetapi kepemilikan email tidak diperiksa dan lupa kata sandi tidak tersedia.
5. Isi `akun.json` dengan alamat proyek (`url`) dan **publishable key** (`kunci`).
6. Daftar di MesaRAB, lalu jalankan `database/pengelola.sql` dengan email Anda supaya daftar semua akun terlihat di halaman Akun.

Publishable key memang boleh terlihat umum. **Jangan pernah** menaruh secret key (`sb_secret_…`) atau `service_role` di repositori ini.

Tiap pengguna hanya bisa membuka proyeknya sendiri. Pengelola melihat nama, perusahaan, email, dan tanggal daftar di aplikasi. Pemilik proyek Supabase bisa melihat semua isi database lewat dasbor Supabase.

## Yang perlu diketahui

- Harga awal adalah contoh atau angka yang tercetak di Lampiran V. Ganti dengan harga daerah Anda. Banyak komponen Cipta Karya belum ada harganya.
- Ukuran kolom, balok, dan tulangan adalah asumsi awal, bukan hasil analisis struktur.
- Tanpa akun, proyek hanya tersimpan di browser masing-masing. Gunakan Simpan cadangan di halaman Proyek.

## Huruf

Tampilan memakai Century Gothic bila terpasang. Penggantinya, juga di PDF, adalah bagian dari TeX Gyre Adventor (GUST e-foundry). Lisensinya ada di `lisensi/GUST-FONT-LICENSE.txt`.
