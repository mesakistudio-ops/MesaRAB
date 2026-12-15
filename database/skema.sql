-- MesaRAB: akun pengguna dan penyimpanan proyek di Supabase.
-- Jalankan sekali di SQL Editor. Aman dijalankan ulang; data yang ada tidak dihapus.

-- 1. Daftar akun ---------------------------------------------------------
create table if not exists public.profil (
  id         uuid primary key references auth.users (id) on delete cascade,
  nama       text not null default '' check (char_length(nama) <= 120),
  perusahaan text not null default '' check (char_length(perusahaan) <= 120),
  email      text not null default '',
  dibuat     timestamptz not null default now()
);

-- 2. Pengelola: boleh melihat daftar akun di aplikasi --------------------
create table if not exists public.pengelola (
  id uuid primary key references auth.users (id) on delete cascade
);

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

revoke all on public.profil, public.pengelola, public.proyek from anon, authenticated;
grant usage on schema public to authenticated;
grant select on public.profil to authenticated;
grant update (nama, perusahaan) on public.profil to authenticated;
grant select, insert, update, delete on public.proyek to authenticated;

create or replace function public.saya_pengelola() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.pengelola where id = (select auth.uid())) $$;
revoke all on function public.saya_pengelola() from public, anon;
grant execute on function public.saya_pengelola() to authenticated;

drop policy if exists "lihat profil" on public.profil;
create policy "lihat profil" on public.profil for select to authenticated
  using (id = (select auth.uid()) or (select public.saya_pengelola()));

drop policy if exists "ubah profil sendiri" on public.profil;
create policy "ubah profil sendiri" on public.profil for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "proyek sendiri" on public.proyek;
create policy "proyek sendiri" on public.proyek for all to authenticated
  using (pemilik = (select auth.uid())) with check (pemilik = (select auth.uid()));

-- 5. Profil dibuat otomatis saat orang mendaftar -------------------------
create or replace function public.buat_profil() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profil (id, nama, perusahaan, email)
  values (new.id,
          left(coalesce(new.raw_user_meta_data ->> 'nama', ''), 120),
          left(coalesce(new.raw_user_meta_data ->> 'perusahaan', ''), 120),
          coalesce(new.email, ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
revoke all on function public.buat_profil() from public, anon, authenticated;

drop trigger if exists profil_baru on auth.users;
create trigger profil_baru after insert or update of email on auth.users
  for each row execute function public.buat_profil();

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
