# MesaRAB

Aplikasi web untuk menyusun Rencana Anggaran Biaya (RAB). Masukkan ukurannya, lalu volume, AHSP, harga satuan, rekapitulasi, kebutuhan bahan, dan kurva S terisi otomatis. Hasilnya bisa diunduh sebagai Excel berumus dan PDF.

Di beranda, pengguna memilih salah satu:

- **Perhitungan Konstruksi Fisik:** RAB bangunan dari ukurannya, lengkap dengan Pembesian (kebutuhan besi per m³ beton) dan model 3D bangunan.
- **Perhitungan Interior:** RAB dari ukuran tiap ruangan dan furniturnya, dengan AHSP Interior dan model 3D ruangan.

## Menjalankan

Aplikasi ini statis, tanpa server khusus. Akun pengguna bersifat opsional.

- **GitHub Pages:** buka Settings → Pages, pilih branch utama dan folder `/ (root)`, lalu Save.
- **Di komputer sendiri:** jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`. Membuka `index.html` dengan klik dua kali tidak bisa, karena browser memblokir pemuatan data.

Unduhan Excel dan PDF serta model 3D memerlukan internet untuk memuat ExcelJS, jsPDF, dan three.js dari jsDelivr.

## Isi

| Berkas | Isi |
|---|---|
| `index.html` | Aplikasi siap pakai, hasil gabungan `sumber/` |
| `ahsp-cipta-karya.json` | 2.818 analisa, Lampiran VI SE Dirjen Bina Konstruksi 47/SE/Dk/2026 |
| `ahsp-bina-marga.json` | 1.102 analisa, Lampiran V surat edaran yang sama |
| `harga-dasar.json` | Harga upah, bahan, dan alat |
| `akun.json` | Alamat dan kunci publik untuk akun pengguna |
| `database/` | Skema database dan aturan aksesnya |
| `email/` | Template email berbahasa Indonesia |
| `pustaka/` | supabase-js 2.120.0 (lisensi MIT) |
| `sumber/` | Kode sumber |
| `susun.sh` | Menggabungkan `sumber/` menjadi `index.html` |

Ubah kode di `sumber/`, lalu jalankan `sh susun.sh`.

## Akun pengguna

Pendaftaran akun memakai [Supabase](https://supabase.com). Selama `akun.json` kosong, MesaRAB berjalan tanpa akun.

1. Buat proyek di Supabase.
2. Buka SQL Editor, tempel isi `database/skema.sql`, lalu Run.
3. Di Authentication → URL Configuration, isi Site URL dan Redirect URLs dengan alamat MesaRAB, misalnya `https://mesakistudio-ops.github.io/MesaRAB/`.
4. Di Authentication → Emails → SMTP Settings, nyalakan Enable custom SMTP. Pengirim bawaan Supabase hanya mengirim ke anggota tim proyek.
   - **Punya domain sendiri:** daftarkan domain di layanan email seperti Brevo, lalu isi Host `smtp-relay.brevo.com`, Port `587`, Username email akun Brevo, dan Password SMTP key.
   - **Belum punya domain:** pakai Gmail. Host `smtp.gmail.com`, Port `587`, Username alamat Gmail, dan Password berupa App Password (perlu Verifikasi 2 Langkah).
   - Di Authentication → Rate Limits, sesuaikan batas email per jam.
   - Di Authentication → Emails → Templates, tempel `email/konfirmasi.html` ke **Confirm signup** dan `email/lupa-sandi.html` ke **Reset password**. Judulnya misalnya "Konfirmasi email MesaRAB" dan "Buat kata sandi baru MesaRAB".
   - Biarkan Confirm email tetap menyala.
5. Isi `akun.json` dengan alamat proyek (`url`) dan **publishable key** (`kunci`).
6. Jalankan `database/pengelola.sql` dengan email Anda. Akun dengan email itu otomatis menjadi pengelola setelah dikonfirmasi.
7. Supaya pengelola dikabari lewat email saat ada pendaftar baru:
   - Tempel `email/kabar-pengelola.html` ke templat **Magic link or OTP**, dengan judul `{{ if .Data.kabar }}Pendaftar baru MesaRAB menunggu konfirmasi{{ else }}Permintaan masuk ke MesaRAB{{ end }}`.
   - Isi `database/kabar.sql` dengan `url` dan `kunci` dari `akun.json`, lalu jalankan.

`sandiMinimal` dan `sandiCampur` harus sama dengan syarat kata sandi di Supabase (Authentication → Sign In / Providers → Email).

### Mengelola pendaftar

Pengelola membuka halaman Akun di MesaRAB, bagian Kelola pendaftar:

- **Cara pendaftaran:** Otomatis (langsung menjadi member setelah konfirmasi email), Dikonfirmasi pengelola, atau Ditutup.
- **Email otomatis:** bila memakai Dikonfirmasi pengelola, pendaftar yang sudah mengonfirmasi emailnya dikabarkan ke email pengelola dalam satu sampai dua menit. Tautannya membuka halaman untuk menjadikannya member, tanpa perlu masuk. Sebelum itu pendaftar tidak bisa masuk.
- **Akun:** jadikan member, tolak, nonaktifkan, aktifkan lagi, atau hapus. Akun nonaktif tidak bisa membuka proyeknya. Hanya akun yang sudah nonaktif yang bisa dihapus.
- **Pembersihan otomatis:** bila dinyalakan, setiap hari menghapus pendaftar yang tidak mengonfirmasi email selama 7 hari. Awalnya mati. Memakai `pg_cron`.

Semua aturan ini diperiksa di database. Kalau `database/skema.sql` diperbarui, jalankan lagi di SQL Editor; data dan pengaturan yang ada tidak berubah.

Dengan `wajibMasuk` bernilai `true`, pengunjung bisa melihat beranda, tetapi harus masuk dulu sebelum menghitung. Ubah ke `false` supaya bisa dipakai tanpa akun. Ini hanya mengatur tampilan: kode dan data AHSP di repositori publik tetap bisa dilihat siapa saja.

Publishable key memang boleh terlihat umum. **Jangan pernah** menaruh secret key (`sb_secret_…`) atau `service_role` di repositori ini.

Tiap pengguna hanya bisa membuka proyeknya sendiri. Pengelola melihat nama, perusahaan, email, dan tanggal daftar di aplikasi. Pemilik proyek Supabase bisa melihat semua isi database lewat dasbor Supabase.

## Yang perlu diketahui

- Harga awal adalah contoh atau angka yang tercetak di Lampiran V. Ganti dengan harga daerah Anda. Banyak komponen Cipta Karya belum ada harganya.
- AHSP Interior (kode INT, di `sumber/interior.js`) adalah taksiran awal MesaRAB dari luas papan dan perangkatnya, bukan dari surat edaran. Sesuaikan koefisien dan harganya dengan bengkel Anda.
- Ukuran kolom, balok, dan tulangan adalah asumsi awal, bukan hasil analisis struktur.
- Tanpa akun, proyek hanya tersimpan di browser masing-masing. Gunakan Simpan cadangan di halaman Proyek.

## Huruf

Tampilan memakai Century Gothic bila terpasang. Penggantinya, juga di PDF, adalah bagian dari TeX Gyre Adventor (GUST e-foundry). Lisensinya ada di `lisensi/GUST-FONT-LICENSE.txt`.
