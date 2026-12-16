-- Menyalakan email otomatis ke pengelola saat ada pendaftar yang menunggu.
-- Isi dengan url dan kunci yang sama seperti di akun.json, lalu jalankan di SQL Editor.
-- Pakai publishable key, bukan secret key. Kosongkan keduanya untuk mematikan.
update public.pengaturan set
  alamat = 'https://ganti.supabase.co',
  kunci  = 'sb_publishable_ganti'
where satu;
