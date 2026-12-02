-- ============================================================
-- SMK JAYANEGARA — Data awal (seed)
-- Jalankan SETELAH schema.sql, di SQL Editor Supabase.
-- Isi di bawah ini sama persis dengan website awal (file index.html
-- asli): copy, langkah, syarat, dan pemetaan foto per kategori.
-- Nomor WA masih contoh 6281234567890 — ganti dengan nomor asli.
-- ============================================================

insert into public.settings (id, school_name, slogan, tagline, address, phone, email, whatsapp_number, established_year, accreditation)
values (1, 'SMK JAYANEGARA', 'HANDAL BERKARAKTER', 'Belajar Praktik Langsung, Terampil & Siap Kerja', 'Jl. Pendidikan Raya No. 8, Yogyakarta 55165', '(0274) 555-018', 'halo@smkjayanegara.sch.id', '6281234567890', 1998, 'A')
on conflict (id) do update set
  school_name = excluded.school_name,
  slogan = excluded.slogan,
  tagline = excluded.tagline,
  address = excluded.address,
  phone = excluded.phone,
  email = excluded.email,
  whatsapp_number = excluded.whatsapp_number,
  established_year = excluded.established_year,
  accreditation = excluded.accreditation,
  updated_at = now();

insert into public.majors (code, name, description, cover_photo_url, prospects, sort_order) values
  ('DKV', 'Desain Komunikasi Visual', 'Desain grafis, ilustrasi digital, fotografi, videografi & animasi — lulus dengan portofolio siap industri kreatif.', '/images/dkv.jpg', 'Desainer grafis, ilustrator, content creator, editor video, animator, hingga wirausaha studio desain & percetakan. Siswa DKV praktik dengan pen tablet, kamera, dan software standar industri sejak kelas X.', 1),
  ('TKR', 'Teknik Kendaraan Ringan', 'Perawatan & perbaikan kendaraan — mesin, kelistrikan, sasis & pemindah tenaga, praktik langsung di bengkel sekolah.', '/images/tkr.jpg', 'Teknisi bengkel resmi, mekanik dealer, service advisor, hingga membuka bengkel sendiri. Siswa TKR berlatih dengan unit kendaraan & engine stand asli, mengikuti standar industri otomotif.', 2)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  cover_photo_url = excluded.cover_photo_url,
  prospects = excluded.prospects,
  sort_order = excluded.sort_order;

insert into public.ppdb_info (id, title, wave_name, wave_period, quota, open_house_date, open_house_note, announcement_via, is_open)
values (1, 'PPDB 2026/2027', 'Gelombang 1', '1 Desember 2026 — 31 Januari 2027', 240, '2026-12-12', 'Sabtu, 12 Desember 2026, pukul 08.00–12.00 WIB', 'WhatsApp', true)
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

-- Langkah PPDB versi halaman beranda (timeline "Empat Langkah Masuk Sini").
delete from public.ppdb_steps;
insert into public.ppdb_steps (step_number, title, description, sort_order) values
  (1, 'Daftar Online', 'Isi formulir, pilih jurusan DKV atau TKR, & unggah rapor semester 1–5. 10 menit, dari HP bisa.', 1),
  (2, 'Tes & Wawancara', 'Tes akademik + ngobrol santai dengan calon siswa & orang tua.', 2),
  (3, 'Pengumuman', 'Hasil keluar 7 hari kerja via WhatsApp & email terdaftar.', 3),
  (4, 'Daftar Ulang', 'Ukur seragam, pilih ekstrakurikuler, dan kenalan dengan wali kelas & guru jurusan.', 4);

delete from public.ppdb_requirements;
insert into public.ppdb_requirements (requirement, sort_order) values
  ('Lulusan SMP / MTs atau sederajat (tahun berjalan atau sebelumnya)', 1),
  ('Fotokopi rapor semester 1–5', 2),
  ('Fotokopi Kartu Keluarga & Akta Kelahiran', 3),
  ('Pas foto terbaru ukuran 3×4 (4 lembar)', 4),
  ('Fotokopi ijazah / SKL — menyusul setelah diterbitkan sekolah asal', 5);

-- Foto — pemetaan persis file awal (13 file di public/images/).
-- category: showcase | dkv | tkr | kegiatan
delete from public.photos;
insert into public.photos (title, caption, category, image_url, sort_order) values
  ('Gedung Utama', 'Tampak depan — gerbang, lobi & halaman upacara. Wajah pertama Jayanegara yang menyambutmu setiap pagi.', 'showcase', '/images/sekolah.jpg', 1),
  ('Ruang Kelas', 'Sisi dalam — siswa belajar dengan laptop di kelas yang terang. Suasana fokus sejak bel pertama pukul 07.30 WIB.', 'showcase', '/images/siswa.png', 2),
  ('Lapangan Sekolah', 'Sisi samping — lapangan basket diapit gedung timur yang rindang. Ruang gerak, sportivitas & class meeting.', 'showcase', '/images/kelas.jpg', 3),
  ('Ilustrasi Digital', 'Menggambar karakter & ilustrasi dengan pen tablet — dari sketsa kasar sampai pewarnaan digital di studio DKV.', 'dkv', '/images/dkv.jpg', 1),
  ('Lab Desain & Layout', 'Menyusun layout majalah, poster, dan portofolio dengan software standar industri di lab komputer.', 'dkv', '/images/basket.jpg', 2),
  ('Kelas Fotografi', 'Belajar aperture, shutter speed, dan ISO langsung sambil memegang kamera — teori segitiga eksposur jadi praktik.', 'dkv', '/images/dkv-lab.jpg', 3),
  ('Kolaborasi & Review Karya', 'Sesi kritik karya bareng tim — konsep diuji, revisi dibahas, dan desain naik kelas sebelum naik cetak.', 'dkv', '/images/tkr-ban.jpg', 4),
  ('Pemindah Tenaga', 'Pembongkaran & pemeriksaan gardan dan sistem pemindah tenaga pada unit kendaraan praktik.', 'tkr', '/images/tkr.jpg', 1),
  ('Overhaul Mesin', 'Menurunkan & memeriksa blok mesin — mengukur, membersihkan, dan merakit kembali sesuai standar pabrikan.', 'tkr', '/images/dkv-tim.jpg', 2),
  ('Roda & Ganti Ban', 'Mengoperasikan tire changer & balancing roda dengan prosedur K3 — sarung tangan, posisi aman, alat terkalibrasi.', 'tkr', '/images/tkr-mesin.jpg', 3),
  ('Sistem Rem', 'Inspeksi kaliper, kampas, dan cakram rem di kendaraan yang terangkat — keselamatan adalah spesifikasi nomor satu.', 'tkr', '/images/tkr-rem.jpg', 4),
  ('Belajar yang interaktif', 'Diskusi kelompok dan laptop jadi alat bantu — guru tetap jadi mentor utamanya.', 'kegiatan', '/images/lab.jpg', 1),
  ('Praktik, bukan cuma teori', 'Siswa turun langsung mencoba — mengamati, gagal, lalu mencoba lagi sampai bisa.', 'kegiatan', '/images/dkv-foto.jpg', 2),
  ('Class Meeting & Basket', 'Persaingan sehat, suporter heboh, dan sportivitas yang dijaga sampai peluit akhir.', 'kegiatan', '/images/kelas.jpg', 3);
