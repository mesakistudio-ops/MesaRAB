# MesaRAB

Aplikasi web untuk menyusun Rencana Anggaran Biaya (RAB) bangunan. Masukkan ukuran bangunan, lalu volume, AHSP, harga satuan, rekapitulasi, kebutuhan bahan, dan kurva S terisi otomatis. Hasilnya bisa diunduh sebagai Excel berumus dan PDF.

## Menjalankan

Aplikasi ini statis, tanpa server khusus dan tanpa API key.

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
| `sumber/` | Kode sumber |
| `susun.sh` | Menggabungkan `sumber/` menjadi `index.html` |

Ubah kode di `sumber/`, lalu jalankan `sh susun.sh`.

## Yang perlu diketahui

- Harga awal adalah contoh atau angka yang tercetak di Lampiran V. Ganti dengan harga daerah Anda. Banyak komponen Cipta Karya belum ada harganya.
- Ukuran kolom, balok, dan tulangan adalah asumsi awal, bukan hasil analisis struktur.
- Proyek tersimpan di browser masing-masing. Gunakan Simpan cadangan di halaman Proyek.

## Huruf

Tampilan memakai Century Gothic bila terpasang. Penggantinya, juga di PDF, adalah bagian dari TeX Gyre Adventor (GUST e-foundry). Lisensinya ada di `lisensi/GUST-FONT-LICENSE.txt`.
