-- Menentukan pengelola MesaRAB. Ganti alamat email di bawah, lalu jalankan di SQL Editor.
-- Boleh dijalankan sebelum atau sesudah orangnya mendaftar.
insert into public.calon_pengelola (email) values (lower('ganti@contoh.com')) on conflict do nothing;

-- kalau akunnya sudah ada dan emailnya sudah dikonfirmasi, langsung berlaku
insert into public.pengelola (id)
select u.id from auth.users u join public.calon_pengelola c on c.email = lower(u.email)
where u.email_confirmed_at is not null
on conflict do nothing;
update public.profil set status = 'aktif' where id in (select id from public.pengelola);
