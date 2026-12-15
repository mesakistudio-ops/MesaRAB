-- Menjadikan satu akun sebagai pengelola. Daftar dulu di MesaRAB, ganti
-- alamat email di bawah, lalu jalankan di SQL Editor Supabase.
insert into public.pengelola (id)
select id from auth.users where email = 'ganti@contoh.com'
on conflict do nothing;
