-- ============================================================
-- SMK JAYANEGARA — Migrasi teks website (semua teks bisa diedit)
-- Jalankan SETELAH schema.sql + seed.sql + migration-admin-upgrade.sql,
-- di SQL Editor Supabase (Dashboard > SQL Editor > New query).
-- Isi: kolom teks baru di settings / ppdb_info / majors / photos
-- supaya SETIAP teks yang tampil di website punya field edit di
-- panel admin. Aman diulang (idempotent). Semua default = teks yang
-- saat ini tampil di website (tidak ada konten yang berubah).
-- Judul multi-baris memakai baris baru di dalam teks (satu baris
-- per baris judul) — admin mengeditnya lewat textarea.
-- ============================================================

-- ---------- (1) settings: teks hero & judul/intro tiap section ----------
alter table public.settings
  add column if not exists hero_eyebrow text not null default 'SMK Jayanegara — Sekolah Kejuruan Mojokerto',
  add column if not exists hero_intro text not null default 'Bukan sekadar kata di dinding — <b>Handal</b> berarti tangan yang terampil berkarya, <b class="grad-t">Berkarakter</b> berarti sikap yang siap dipercaya. Di Jayanegara, keduanya dilatih setiap hari: praktik nyata di studio & bengkel, dibimbing mentor industri.',
  add column if not exists hero_note1 text not null default 'Terampil Berkarya',
  add column if not exists hero_note2 text not null default 'Disiplin Berkarakter',
  add column if not exists campus_title text not null default 'Jelajahi
Sekolah Kita',
  add column if not exists campus_intro text not null default 'Gedung utama, ruang kelas, dan lapangan — tiga sisi SMK Jayanegara. Klik foto kecil untuk menukarnya jadi foto utama.',
  add column if not exists jurusan_title text not null default 'Dua Jurusan,
Dua Masa
Depan',
  add column if not exists jurusan_intro text not null default 'Pilih jalurmu: berkarya di industri kreatif bersama DKV, atau menguasai teknologi otomotif bersama TKR. Klik jurusan untuk melihat yang dipelajari & prospek kerjanya.',
  add column if not exists galeri_title text not null default 'Intip
Kegiatannya
Sendiri',
  add column if not exists galeri_intro text not null default 'Setiap jurusan punya halaman galerinya sendiri — dan gayanya beda. DKV tampil seperti moodboard studio, TKR tampil seperti blueprint bengkel. Klik untuk membuka, ada 4 foto kegiatan di dalamnya.',
  add column if not exists stats_title text not null default 'Jayanegara dalam Angka',
  add column if not exists stat_label1 text not null default 'Siswa aktif
DKV & TKR',
  add column if not exists stat_label2 text not null default 'Lulusan bekerja, kuliah
& wirausaha 2025',
  add column if not exists stat_label3 text not null default 'Mitra industri (DU/DI)
untuk PKL & rekrutmen',
  add column if not exists stat_label4 text not null default 'Guru & instruktur
praktisi bersertifikat',
  add column if not exists life_title text not null default 'Hari-Hari
Di Jayanegara',
  add column if not exists life_intro text not null default 'Suasana kelas, ruang praktik, dan lapangan di SMK Jayanegara. Ketuk foto untuk melihatnya lebih dekat — geser strip ke samping untuk menjelajah.',
  add column if not exists ppdb_section_title text not null default 'Empat Langkah
Masuk Sini',
  add column if not exists cta_title text not null default 'Mulai
Dari Sini.',
  add column if not exists cta_text text not null default 'Keliling sekolah, coba praktik di studio DKV & bengkel TKR, dan ngobrol langsung dengan guru & siswa.';

-- ---------- (2) ppdb_info: teks halaman PPDB ----------
alter table public.ppdb_info
  add column if not exists wave_period_long text not null default '1 Desember 2026 — 31 Januari 2027',
  add column if not exists open_house_long text not null default 'Sabtu, 12 Desember 2026, pukul 08.00–12.00 WIB',
  add column if not exists page_title text not null default 'Daftar di
Jayanegara',
  add column if not exists page_intro text not null default 'Satu halaman khusus untuk semua info pendaftaran — jadwal, syarat, langkah daftar, sampai tombol WhatsApp ke panitia. Isi formulir singkat di bawah, pesanmu langsung tersusun rapi dan terkirim ke WA panitia.',
  add column if not exists cta_title text not null default 'Masih Ragu?
Ngobrol Dulu.',
  add column if not exists cta_text text not null default 'Panitia siap menjawab soal jurusan, biaya, beasiswa, dan jadwal — tanpa wajib langsung daftar.',
  add column if not exists scholarship_note text not null default 'Beasiswa prestasi & afirmasi tersedia — tanyakan ketersediaannya langsung ke panitia lewat WhatsApp.',
  add column if not exists form_title text not null default 'Formulir Singkat — Kirim via WhatsApp';

-- ---------- (3) majors: subtitle, alt foto, teks pathway & galeri ----------
alter table public.majors
  add column if not exists subtitle text not null default '',
  add column if not exists photo_alt text not null default '',
  add column if not exists pathway_tag text not null default '',
  add column if not exists pathway_text text not null default '',
  add column if not exists gallery_title text not null default '',
  add column if not exists gallery_intro text not null default '',
  add column if not exists gallery_card_text text not null default '';

update public.majors set
  subtitle = 'Desain grafis, ilustrasi digital, fotografi, videografi & animasi — lulus dengan portofolio siap industri kreatif.',
  photo_alt = 'Siswa DKV praktik ilustrasi digital dengan pen tablet di lab komputer',
  pathway_tag = 'Kreatif',
  pathway_text = 'Desain Komunikasi Visual — studio, ilustrasi & fotografi',
  gallery_title = 'Moodboard
Studio DKV',
  gallery_intro = 'Empat momen dari studio DKV — ditempel seperti moodboard di dinding studio: ada selotip, palet warna, dan karya yang sedang tumbuh. Klik foto untuk melihatnya lebih besar.',
  gallery_card_text = 'Polaroid miring, selotip, dan palet warna — galeri rasa papan inspirasi anak desain. Isinya: ilustrasi digital, lab layout, kelas fotografi, dan review karya bareng tim.'
where code = 'DKV';

update public.majors set
  subtitle = 'Perawatan & perbaikan kendaraan — mesin, kelistrikan, sasis & pemindah tenaga, praktik langsung di bengkel sekolah.',
  photo_alt = 'Siswa TKR praktik memeriksa gardan kendaraan di bengkel otomotif',
  pathway_tag = 'Terampil',
  pathway_text = 'Teknik Kendaraan Ringan — bengkel, mesin & diagnostik',
  gallery_title = 'Blueprint
Bengkel TKR',
  gallery_intro = 'Empat stasiun kerja di bengkel TKR — disusun seperti gambar kerja teknis: ada kode spesifikasi, bracket sudut, dan urutan pengerjaan. Klik foto untuk melihatnya lebih besar.',
  gallery_card_text = 'Grid teknis, bracket sudut, dan kode spesifikasi — galeri rasa gambar kerja bengkel. Isinya: pemindah tenaga, overhaul mesin, ganti ban, dan sistem rem.'
where code = 'TKR';

-- ---------- (4) photos: teks tampilan per foto ----------
alter table public.photos
  add column if not exists title_html text not null default '',
  add column if not exists side_chip text not null default '',
  add column if not exists side_desc text not null default '',
  add column if not exists spec text not null default '',
  add column if not exists spec_label text not null default '',
  add column if not exists label text not null default '',
  add column if not exists image_alt text not null default '';

-- Showcase (cocokkan dengan seed: category + sort_order)
update public.photos set
  title_html = 'Gedung <em>Utama</em>', side_chip = '01 — Sisi Depan',
  side_desc = 'Gerbang, lobi & halaman upacara — wajah pertama sekolah.',
  image_alt = 'Gedung utama SMK Jayanegara tampak dari depan'
where category = 'showcase' and sort_order = 1;
update public.photos set
  title_html = 'Ruang <em>Kelas</em>', side_chip = '02 — Sisi Dalam',
  side_desc = 'Siswa belajar dengan laptop — kelas yang hidup sejak 07.30 WIB.',
  image_alt = 'Suasana belajar siswa di ruang kelas SMK Jayanegara'
where category = 'showcase' and sort_order = 2;
update public.photos set
  title_html = 'Lapangan <em>Sekolah</em>', side_chip = '03 — Sisi Samping',
  side_desc = 'Lapangan basket & gedung timur — ruang gerak & sportivitas.',
  image_alt = 'Lapangan basket dan sisi samping gedung SMK Jayanegara'
where category = 'showcase' and sort_order = 3;

-- Galeri DKV (alt foto)
update public.photos set image_alt = 'Siswa DKV praktik ilustrasi digital dengan pen tablet'
where category = 'dkv' and sort_order = 1;
update public.photos set image_alt = 'Siswa DKV mengerjakan layout desain di lab komputer'
where category = 'dkv' and sort_order = 2;
update public.photos set image_alt = 'Siswa belajar fotografi dan memegang kamera DSLR bersama guru'
where category = 'dkv' and sort_order = 3;
update public.photos set image_alt = 'Tim siswa DKV berdiskusi dan mereview karya desain di depan komputer'
where category = 'dkv' and sort_order = 4;

-- Galeri TKR (kode spesifikasi + alt foto)
update public.photos set spec = 'TKR—01 / Drivetrain', spec_label = 'UNIT PRAKTIK',
  image_alt = 'Siswa TKR memeriksa gardan dan pemindah tenaga kendaraan'
where category = 'tkr' and sort_order = 1;
update public.photos set spec = 'TKR—02 / Engine', spec_label = 'OVERHAUL',
  image_alt = 'Teknisi memeriksa blok mesin saat overhaul di bengkel'
where category = 'tkr' and sort_order = 2;
update public.photos set spec = 'TKR—03 / Wheels', spec_label = 'TIRE CHANGER',
  image_alt = 'Siswa TKR mengoperasikan mesin ganti ban di bengkel'
where category = 'tkr' and sort_order = 3;
update public.photos set spec = 'TKR—04 / Brake System', spec_label = 'INSPEKSI',
  image_alt = 'Siswa TKR memeriksa kaliper rem kendaraan yang terangkat'
where category = 'tkr' and sort_order = 4;

-- Kegiatan / Kehidupan (label kartu + alt foto)
update public.photos set label = 'KELAS',
  image_alt = 'Siswa belajar bersama dengan laptop di kelas'
where category = 'kegiatan' and sort_order = 1;
update public.photos set label = 'PRAKTIKUM',
  image_alt = 'Siswa praktik langsung dengan laptop di ruang praktik'
where category = 'kegiatan' and sort_order = 2;
update public.photos set label = 'LAPANGAN',
  image_alt = 'Tim basket sekolah bertanding di lapangan luar'
where category = 'kegiatan' and sort_order = 3;
