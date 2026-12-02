-- ============================================================
-- SMK JAYANEGARA — Skema Supabase
-- Cara pakai: Supabase Dashboard > SQL Editor > New query >
-- tempel file ini > Run. Ulangi aman (idempotent).
-- ============================================================

-- 1) Pengaturan umum sekolah (satu baris, id = 1)
create table if not exists public.settings (
  id int primary key default 1,
  school_name text not null default 'SMK JAYANEGARA',
  slogan text not null default 'HANDAL BERKARAKTER',
  tagline text default 'Belajar Praktik Langsung, Terampil & Siap Kerja',
  address text default 'Jl. Raya Bicak No. 06, Mojokerto',
  phone text default '',
  email text default '',
  whatsapp_number text default '628970005757', -- nomor WA resmi sekolah (Instagram @smkjayanegara_trowulan)
  hero_photo_url text default '',
  established_year int default 1998,
  accreditation text default 'A',
  updated_at timestamptz not null default now(),
  constraint settings_single_row check (id = 1)
);

-- 2) Foto sekolah / showcase / galeri
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text default '',
  category text not null default 'showcase', -- showcase | hero | dkv | tkr | kegiatan
  image_url text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists photos_category_idx on public.photos (category, sort_order);

-- 3) Jurusan (DKV & TKR)
create table if not exists public.majors (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, -- DKV | TKR
  name text not null,
  description text default '',
  cover_photo_url text default '',
  prospects text default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4) Info PPDB (satu baris, id = 1)
create table if not exists public.ppdb_info (
  id int primary key default 1,
  title text not null default 'PPDB 2026/2027',
  wave_name text default 'Gelombang 1',
  wave_period text default '1 Des – 31 Jan',
  quota int not null default 240,
  open_house_date date default '2026-12-12',
  open_house_note text default 'Sabtu, 12 Desember 2026',
  announcement_via text default 'WhatsApp',
  is_open boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint ppdb_single_row check (id = 1)
);

-- 5) Langkah pendaftaran PPDB
create table if not exists public.ppdb_steps (
  id uuid primary key default gen_random_uuid(),
  step_number int not null,
  title text not null,
  description text default '',
  sort_order int not null default 0,
  unique (step_number)
);

-- 6) Syarat pendaftaran PPDB
create table if not exists public.ppdb_requirements (
  id uuid primary key default gen_random_uuid(),
  requirement text not null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

-- 7) Pendaftar PPDB (dari formulir di website)
create table if not exists public.ppdb_registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  origin_school text not null, -- asal SMP/MTs
  major_code text not null, -- DKV | TKR
  message text default '',
  whatsapp_number text default '',
  status text not null default 'baru', -- baru | dihubungi | diterima | ditolak
  created_at timestamptz not null default now()
);
create index if not exists ppdb_registrations_created_idx on public.ppdb_registrations (created_at desc);

-- ============================================================
-- Row Level Security (RLS)
-- Publik: hanya BOLEH BACA konten. Tulis hanya admin (auth).
-- Pendaftar: hanya boleh INSERT ke ppdb_registrations.
-- ============================================================
alter table public.settings enable row level security;
alter table public.photos enable row level security;
alter table public.majors enable row level security;
alter table public.ppdb_info enable row level security;
alter table public.ppdb_steps enable row level security;
alter table public.ppdb_requirements enable row level security;
alter table public.ppdb_registrations enable row level security;

-- Hapus policy lama bila file dijalankan ulang
drop policy if exists "public read settings" on public.settings;
drop policy if exists "public read photos" on public.photos;
drop policy if exists "public read majors" on public.majors;
drop policy if exists "public read ppdb_info" on public.ppdb_info;
drop policy if exists "public read ppdb_steps" on public.ppdb_steps;
drop policy if exists "public read ppdb_requirements" on public.ppdb_requirements;
drop policy if exists "public insert ppdb_registrations" on public.ppdb_registrations;
drop policy if exists "admin all settings" on public.settings;
drop policy if exists "admin all photos" on public.photos;
drop policy if exists "admin all majors" on public.majors;
drop policy if exists "admin all ppdb_info" on public.ppdb_info;
drop policy if exists "admin all ppdb_steps" on public.ppdb_steps;
drop policy if exists "admin all ppdb_requirements" on public.ppdb_requirements;
drop policy if exists "admin all ppdb_registrations" on public.ppdb_registrations;

create policy "public read settings" on public.settings
  for select using (true);
create policy "public read photos" on public.photos
  for select using (is_active = true);
create policy "public read majors" on public.majors
  for select using (is_active = true);
create policy "public read ppdb_info" on public.ppdb_info
  for select using (true);
create policy "public read ppdb_steps" on public.ppdb_steps
  for select using (true);
create policy "public read ppdb_requirements" on public.ppdb_requirements
  for select using (is_active = true);
create policy "public insert ppdb_registrations" on public.ppdb_registrations
  for insert with check (true);

-- Admin = pengguna yang login via Supabase Auth.
-- Untuk membatasi ke admin tertentu, tambahkan kolom role di auth
-- atau cek email di policy ini. Sementara: semua user login boleh tulis.
create policy "admin all settings" on public.settings
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all photos" on public.photos
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all majors" on public.majors
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all ppdb_info" on public.ppdb_info
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all ppdb_steps" on public.ppdb_steps
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all ppdb_requirements" on public.ppdb_requirements
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all ppdb_registrations" on public.ppdb_registrations
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================================
-- Storage: bucket untuk foto (jalankan di SQL Editor)
-- Upload foto lewat Dashboard > Storage > buat bucket "photos"
-- (public), lalu simpan URL-nya ke kolom image_url di atas.
-- ============================================================
-- insert into storage.buckets (id, name, public)
-- values ('photos', 'photos', true)
-- on conflict (id) do nothing;
