-- MesaRAB: akun pengguna dan penyimpanan proyek di Supabase.
-- Jalankan di SQL Editor. Aman dijalankan ulang; data yang ada tidak dihapus.

-- 1. Daftar akun ---------------------------------------------------------
-- Nama kolom dipakai oleh aplikasi dan fungsi di bawah. Jangan diganti lewat
-- Table Editor, karena pendaftaran akan gagal.
create table if not exists public.profil (
  id            uuid primary key references auth.users (id) on delete cascade,
  "Nama"        text not null default '' check (char_length("Nama") <= 120),
  "Perusahaan"  text not null default '' check (char_length("Perusahaan") <= 120),
  "Email Aktif" text not null default '',
  dibuat        timestamptz not null default now()
);

-- status: aktif, menunggu (perlu disetujui), nonaktif (diblokir pengelola)
alter table public.profil add column if not exists status text not null default 'aktif'
  check (status in ('aktif', 'menunggu', 'nonaktif'));

-- 2. Pengelola: mengatur pendaftar di aplikasi ---------------------------
create table if not exists public.pengelola (
  id uuid primary key references auth.users (id) on delete cascade
);
-- email yang otomatis menjadi pengelola setelah dikonfirmasi
create table if not exists public.calon_pengelola (
  email text primary key check (email = lower(email))
);
-- satu baris pengaturan pendaftaran
create table if not exists public.pengaturan (
  satu        boolean primary key default true check (satu),
  pendaftaran text    not null default 'otomatis' check (pendaftaran in ('otomatis', 'persetujuan', 'tutup')),
  bersih      boolean not null default false
);
insert into public.pengaturan (satu) values (true) on conflict do nothing;

-- 3. Proyek RAB ----------------------------------------------------------
create table if not exists public.proyek (
  pemilik uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  id      text   not null check (char_length(id) <= 40),
  nama    text   not null default '' check (char_length(nama) <= 300),
  upd     bigint not null,
  isi     text   not null check (octet_length(isi) <= 2000000),
  primary key (pemilik, id)
);

-- 4. Aturan akses: tiap orang hanya datanya sendiri ----------------------
alter table public.profil    enable row level security;
alter table public.pengelola enable row level security;
alter table public.proyek    enable row level security;
alter table public.calon_pengelola enable row level security;
alter table public.pengaturan      enable row level security;

revoke all on public.profil, public.pengelola, public.proyek, public.calon_pengelola, public.pengaturan from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.profil to authenticated;
grant update ("Nama", "Perusahaan") on public.profil to authenticated;
grant select, insert, update, delete on public.proyek to authenticated;

create or replace function public.saya_pengelola() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.pengelola where id = (select auth.uid())) $$;
revoke all on function public.saya_pengelola() from public, anon;
grant execute on function public.saya_pengelola() to authenticated;

create or replace function public.saya_aktif() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profil where id = (select auth.uid()) and status = 'aktif') $$;
revoke all on function public.saya_aktif() from public, anon;
grant execute on function public.saya_aktif() to authenticated;

drop policy if exists "lihat profil" on public.profil;
create policy "lihat profil" on public.profil for select to authenticated
  using (id = (select auth.uid()) or (select public.saya_pengelola()));

drop policy if exists "ubah profil sendiri" on public.profil;
create policy "ubah profil sendiri" on public.profil for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "proyek sendiri" on public.proyek;
create policy "proyek sendiri" on public.proyek for all to authenticated
  using (pemilik = (select auth.uid()) and (select public.saya_aktif()))
  with check (pemilik = (select auth.uid()) and (select public.saya_aktif()));

-- 5. Pendaftar dikelola otomatis ----------------------------------------
-- Saat mendaftar: profil dibuat dengan status sesuai pengaturan, atau ditolak bila
-- pendaftaran ditutup. Saat email calon pengelola dikonfirmasi: jadi pengelola.
create or replace function public.buat_profil() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  calon boolean := exists (select 1 from public.calon_pengelola c where c.email = lower(new.email));
  cara  text    := coalesce((select pendaftaran from public.pengaturan), 'otomatis');
begin
  if tg_op = 'INSERT' and cara = 'tutup' and not calon then
    raise exception 'pendaftaran_ditutup' using errcode = 'P0001';
  end if;
  insert into public.profil (id, "Nama", "Perusahaan", "Email Aktif", status)
  values (new.id,
          left(coalesce(new.raw_user_meta_data ->> 'nama', ''), 120),
          left(coalesce(new.raw_user_meta_data ->> 'perusahaan', ''), 120),
          coalesce(new.email, ''),
          case when cara = 'persetujuan' then 'menunggu' else 'aktif' end)
  on conflict (id) do update set "Email Aktif" = excluded."Email Aktif";
  if calon and new.email_confirmed_at is not null then
    insert into public.pengelola (id) values (new.id) on conflict do nothing;
    update public.profil set status = 'aktif' where id = new.id;
  end if;
  return new;
end $$;
revoke all on function public.buat_profil() from public, anon, authenticated;

drop trigger if exists profil_baru on auth.users;
create trigger profil_baru after insert or update of email, email_confirmed_at on auth.users
  for each row execute function public.buat_profil();

-- dibaca halaman Daftar sebelum orang masuk
create or replace function public.cara_daftar() returns text
language sql stable security definer set search_path = ''
as $$ select coalesce((select pendaftaran from public.pengaturan), 'otomatis') $$;
revoke all on function public.cara_daftar() from public;
grant execute on function public.cara_daftar() to anon, authenticated;

-- Fungsi khusus pengelola. Semuanya memeriksa dulu siapa yang memanggil.
create or replace function public.harus_pengelola() returns void
language plpgsql stable security definer set search_path = ''
as $$ begin
  if not public.saya_pengelola() then raise exception 'bukan_pengelola' using errcode = '42501'; end if;
end $$;
revoke all on function public.harus_pengelola() from public, anon, authenticated;

create or replace function public.kelola_daftar()
returns table (id uuid, nama text, perusahaan text, email text, dibuat timestamptz, status text,
               terkonfirmasi boolean, terakhir_masuk timestamptz, pengelola boolean)
language plpgsql stable security definer set search_path = ''
as $$ begin
  perform public.harus_pengelola();
  return query select p.id, p."Nama", p."Perusahaan", p."Email Aktif", p.dibuat, p.status,
      u.email_confirmed_at is not null, u.last_sign_in_at,
      exists (select 1 from public.pengelola k where k.id = p.id)
    from public.profil p join auth.users u on u.id = p.id
    order by (p.status = 'menunggu') desc, p.dibuat desc limit 1000;
end $$;

create or replace function public.kelola_pengaturan()
returns table (pendaftaran text, bersih boolean, jadwal boolean)
language plpgsql stable security definer set search_path = ''
as $$ begin
  perform public.harus_pengelola();
  return query select g.pendaftaran, g.bersih, exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
    from public.pengaturan g;
end $$;

create or replace function public.kelola_atur(cara text, hapus_basi boolean) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  perform public.harus_pengelola();
  update public.pengaturan set pendaftaran = cara, bersih = hapus_basi where satu;
end $$;

-- akun pengelola tidak bisa diblokir atau dihapus dari aplikasi
create or replace function public.kelola_status(akun uuid, jadi text) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  perform public.harus_pengelola();
  if jadi not in ('aktif', 'nonaktif') then raise exception 'status_salah'; end if;
  if exists (select 1 from public.pengelola k where k.id = akun) then raise exception 'akun_pengelola'; end if;
  update public.profil set status = jadi where id = akun;
end $$;

-- hanya akun yang tidak aktif yang bisa dihapus, proyeknya ikut terhapus
create or replace function public.kelola_hapus(akun uuid) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  perform public.harus_pengelola();
  if exists (select 1 from public.pengelola k where k.id = akun) then raise exception 'akun_pengelola'; end if;
  if not exists (select 1 from public.profil p where p.id = akun and p.status <> 'aktif') then raise exception 'masih_aktif'; end if;
  delete from auth.users where id = akun;
end $$;

revoke all on function public.kelola_daftar(), public.kelola_pengaturan(), public.kelola_atur(text, boolean),
  public.kelola_status(uuid, text), public.kelola_hapus(uuid) from public, anon;
grant execute on function public.kelola_daftar(), public.kelola_pengaturan(), public.kelola_atur(text, boolean),
  public.kelola_status(uuid, text), public.kelola_hapus(uuid) to authenticated;

-- Pembersihan harian: hanya bila dinyalakan pengelola, dan hanya pendaftar yang
-- tidak mengonfirmasi email selama 7 hari dan belum pernah masuk.
create or replace function public.bersih_pendaftar() returns integer
language plpgsql security definer set search_path = ''
as $$
declare n integer := 0;
begin
  if (select bersih from public.pengaturan) then
    delete from auth.users where email_confirmed_at is null and last_sign_in_at is null
      and created_at < now() - interval '7 days';
    get diagnostics n = row_count;
  end if;
  return n;
end $$;
revoke all on function public.bersih_pendaftar() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('mesarab-bersih-pendaftar', '20 19 * * *', 'select public.bersih_pendaftar()');
  end if;
end $$;

-- 6. Batas 200 proyek per akun -------------------------------------------
create or replace function public.batas_proyek() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.proyek where pemilik = new.pemilik and id = new.id)
     and (select count(*) from public.proyek where pemilik = new.pemilik) >= 200 then
    raise exception 'batas_proyek' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.batas_proyek() from public, anon, authenticated;

drop trigger if exists batas_proyek on public.proyek;
create trigger batas_proyek before insert on public.proyek
  for each row execute function public.batas_proyek();
