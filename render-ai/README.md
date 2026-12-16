# Render Arsitektur AI

Aplikasi web untuk mengubah sketsa, tangkapan layar model 3D, denah, atau foto lahan menjadi gambar render arsitektur fotorealistis dengan AI. Aplikasi ini berdiri sendiri: cukup satu berkas `index.html`, tanpa server dan tanpa pustaka luar.

## Menjalankan

- **Di komputer sendiri:** jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.
- **Hosting statis** (GitHub Pages, Netlify, dll.): unggah `index.html` apa adanya.

Buka **Pengaturan AI**, pilih layanan, lalu isi kunci API:

| Layanan | Model bawaan | Kunci API |
|---|---|---|
| Google Gemini | `gemini-2.5-flash-image` (bisa diganti, misalnya `gemini-3-pro-image-preview`) | https://aistudio.google.com/apikey |
| OpenAI | `gpt-image-1` | https://platform.openai.com/api-keys |

Nama model bisa diketik bebas, jadi model yang lebih baru tetap bisa dipakai.

## Fitur

- Gambar acuan dari unggahan, seret-lepas, atau tempel (Ctrl+V). Jenisnya: sketsa, model 3D polos, foto bangunan, denah 2D, atau foto lahan. Bisa juga tanpa gambar, cukup dengan uraian.
- Pilihan jenis render (eksterior, interior, denah 3D, aerial, taman), gaya arsitektur (termasuk tropis, Bali, Joglo, dan kolonial), lingkungan, waktu dan cahaya, sudut kamera, material, serta kesetiaan pada acuan.
- 1–4 variasi sekaligus, rasio gambar, dan prompt yang bisa dilihat dan diubah.
- Penggeser pembanding acuan dan hasil, unduh, "Jadikan acuan" untuk iterasi, dan **Perbaiki gambar ini** untuk menyunting hasil dengan kalimat biasa.
- Riwayat render tersimpan di browser (IndexedDB).

## Privasi dan biaya

Kunci API disimpan di browser ini saja (localStorage, atau sessionStorage bila "Ingat kunci" dimatikan) dan dikirim langsung ke layanan yang dipilih. Tiap gambar ditagih oleh layanan tersebut sesuai tarifnya. Jangan menaruh kunci API di repositori.
