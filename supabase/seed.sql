-- ============================================================
-- SMK JAYANEGARA — Data awal (seed)
-- Jalankan SETELAH schema.sql, di SQL Editor Supabase.
-- Nilai di bawah ini sama dengan yang tampil di website sekarang.
-- Nomor WA masih contoh 6281234567890 — ganti dengan nomor asli.
-- ============================================================

insert into public.settings (id, school_name, slogan, tagline, address, whatsapp_number, established_year, accreditation)
values (1, 'SMK JAYANEGARA', 'HANDAL BERKARAKTER', 'Belajar Praktik Langsung, Terampil & Siap Kerja', 'Jl. Pendidikan Raya No. 8, Yogyakarta', '6281234567890', 1998, 'A')
on conflict (id) do update set
  school_name = excluded.school_name,
  slogan = excluded.slogan,
  tagline = excluded.tagline,
  address = excluded.address,
  whatsapp_number = excluded.whatsapp_number,
  established_year = excluded.established_year,
  accreditation = excluded.accreditation,
  updated_at = now();

insert into public.majors (code, name, description, sort_order) values
  ('DKV', 'Desain Komunikasi Visual', 'Desain grafis, ilustrasi digital, fotografi, dan layout.', 1),
  ('TKR', 'Teknik Kendaraan Ringan', 'Perawatan dan perbaikan kendaraan ringan, mesin, dan sistem rem.', 2)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;

insert into public.ppdb_info (id, title, wave_name, wave_period, quota, open_house_date, open_house_note, announcement_via, is_open)
values (1, 'PPDB 2026/2027', 'Gelombang 1', '1 Des – 31 Jan', 240, '2026-12-12', 'Sabtu, 12 Desember 2026', 'WhatsApp', true)
on conflict (id) do update set
  title = excluded.title,
  wave_name = excluded.wave_name,
  wave_period = excluded.wave_period,
  quota = excluded.quota,
  open_house_date = excluded.open_house_date,
  open_house_note = excluded.open_house_note,
  announcement_via = excluded.announcement_via,
  is_open = excluded.is_open,
  updated_at = now();

insert into public.ppdb_steps (step_number, title, description, sort_order) values
  (1, 'Daftar Online', 'Isi formulir PPDB di website ini.', 1),
  (2, 'Verifikasi Berkas', 'Panitia memeriksa berkas pendaftaran.', 2),
  (3, 'Pengumuman', 'Hasil diumumkan melalui WhatsApp.', 3),
  (4, 'Daftar Ulang', 'Calon siswa yang diterima melakukan daftar ulang.', 4)
on conflict (step_number) do update set
  title = excluded.title,
  description = excluded.description,
  sort_order = excluded.sort_order;

insert into public.ppdb_requirements (requirement, sort_order) values
  ('Fotokopi ijazah / SKL SMP/MTs', 1),
  ('Fotokopi rapor semester 1–5', 2),
  ('Fotokopi KK dan akta kelahiran', 3),
  ('Pas foto 3x4 sebanyak 4 lembar', 4),
  ('Mengisi formulir PPDB online', 5)
on conflict do nothing;
