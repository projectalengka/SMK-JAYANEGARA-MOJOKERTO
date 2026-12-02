-- ============================================================
-- SMK JAYANEGARA — Migrasi upgrade panel admin
-- Jalankan SETELAH schema.sql + seed.sql, di SQL Editor Supabase.
-- Isi: (1) bucket Storage "photos" + policy upload admin,
-- (2) kolom baru di settings: statistik, jam sekolah, teks
-- statement & kutipan, (3) kolom learned di majors.
-- Aman diulang (idempotent). Default = isi website saat ini.
-- ============================================================

-- ---------- (1) Storage bucket untuk foto ----------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "public read photos bucket" on storage.objects;
drop policy if exists "admin upload photos bucket" on storage.objects;
drop policy if exists "admin update photos bucket" on storage.objects;
drop policy if exists "admin delete photos bucket" on storage.objects;

create policy "public read photos bucket" on storage.objects
  for select using (bucket_id = 'photos');
create policy "admin upload photos bucket" on storage.objects
  for insert with check (bucket_id = 'photos' and auth.role() = 'authenticated');
create policy "admin update photos bucket" on storage.objects
  for update using (bucket_id = 'photos' and auth.role() = 'authenticated')
  with check (bucket_id = 'photos' and auth.role() = 'authenticated');
create policy "admin delete photos bucket" on storage.objects
  for delete using (bucket_id = 'photos' and auth.role() = 'authenticated');

-- ---------- (2) Kolom baru di settings ----------
alter table public.settings
  add column if not exists stat_students int not null default 864,
  add column if not exists stat_graduates int not null default 92,
  add column if not exists stat_partners int not null default 120,
  add column if not exists stat_teachers int not null default 48,
  add column if not exists school_hours text not null default 'Senin–Jumat 07.00–16.00 WIB',
  add column if not exists statement_title1 text not null default 'Belajar Praktik Langsung,',
  add column if not exists statement_title2 text not null default 'Terampil & Siap Kerja.',
  add column if not exists statement_text text not null default 'Siswa kami tidak hanya duduk mendengarkan teori. Mereka mendesain di studio, membongkar mesin di bengkel, dan magang di industri — lalu lulus membawa portofolio dan keterampilan yang benar-benar dicari dunia kerja.',
  add column if not exists statement_note text not null default 'Filosofi kami — keterampilan lahir dari praktik nyata',
  add column if not exists quote_text text not null default '“Di DKV saya tidak cuma belajar desain — saya lulus membawa portofolio yang langsung dipakai melamar kerja.”',
  add column if not exists quote_cite text not null default '— Contoh testimoni siswa, Kelas XII DKV (ganti dengan testimoni asli sekolah Anda)';

-- ---------- (3) Kolom learned di majors ----------
alter table public.majors
  add column if not exists learned text[] not null default '{}';

update public.majors set learned = array[
  'Desain Grafis', 'Ilustrasi Digital', 'Fotografi & Videografi',
  'Animasi 2D', 'Branding & Percetakan', 'Desain Media Sosial'
] where code = 'DKV';

update public.majors set learned = array[
  'Mesin & Tune-Up', 'Kelistrikan Otomotif', 'Sasis & Sistem Rem',
  'Pemindah Tenaga', 'Diagnostik Scanner', 'K3 Bengkel'
] where code = 'TKR';
