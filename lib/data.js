// Data website: dibaca dari Supabase kalau sudah dikonfigurasi,
// kalau belum, pakai data fallback = isi website awal persis.
// Nomor WhatsApp resmi sekolah (dari Instagram @smkjayanegara_trowulan) — ganti lewat
// Supabase (tabel settings) atau .env, JANGAN disajikan sebagai nomor asli.
//
// PEMETAAN FOTO: diverifikasi byte-per-byte (md5) terhadap file awal
// index_0_m10a.html — termasuk pemetaan apa adanya di file awal
// (mis. galeri DKV memakai basket.jpg untuk "Lab Desain & Layout"
// dan tkr-ban.jpg untuk "Kolaborasi & Review Karya").
import { createServerSupabase, isSupabaseConfigured } from './supabase';

export const FALLBACK = {
  settings: {
    school_name: 'SMK JAYANEGARA',
    slogan: 'HANDAL BERKARAKTER',
    tagline: 'Belajar Praktik Langsung, Terampil & Siap Kerja',
    address: 'Jl. Raya Bicak No. 06, Mojokerto',
    phone: '(0274) 555-018',
    email: 'halo@smkjayanegara.sch.id',
    whatsapp_number: '628970005757',
    hero_photo_url: '/images/sekolah.jpg',
    established_year: 1998,
    accreditation: 'A',
    // Statistik, jam sekolah, teks statement & kutipan — bisa diedit
    // dari panel admin (tab Statistik & Kontak / Konten & Kata-kata)
    // dan tersimpan di tabel settings (lihat migration-admin-upgrade.sql).
    stat_students: 864,
    stat_graduates: 92,
    stat_partners: 120,
    stat_teachers: 48,
    school_hours: 'Senin–Jumat 07.00–16.00 WIB',
    statement_title1: 'Belajar Praktik Langsung,',
    statement_title2: 'Terampil & Siap Kerja.',
    statement_text:
      'Siswa kami tidak hanya duduk mendengarkan teori. Mereka mendesain di studio, membongkar mesin di bengkel, dan magang di industri — lalu lulus membawa portofolio dan keterampilan yang benar-benar dicari dunia kerja.',
    statement_note: 'Filosofi kami — keterampilan lahir dari praktik nyata',
    quote_text:
      '“Di DKV saya tidak cuma belajar desain — saya lulus membawa portofolio yang langsung dipakai melamar kerja.”',
    quote_cite:
      '— Contoh testimoni siswa, Kelas XII DKV (ganti dengan testimoni asli sekolah Anda)',
    // Semua teks hero & judul/intro section — bisa diedit dari panel
    // admin (tab Info Umum & Hero / Konten & Kata-kata) dan tersimpan
    // di tabel settings (lihat supabase/migration-admin-teks.sql).
    // Judul multi-baris memakai \n (satu baris per baris judul).
    hero_eyebrow: 'SMK Jayanegara — Sekolah Kejuruan Mojokerto',
    hero_intro:
      'Bukan sekadar kata di dinding — <b>Handal</b> berarti tangan yang terampil berkarya, <b class="grad-t">Berkarakter</b> berarti sikap yang siap dipercaya. Di Jayanegara, keduanya dilatih setiap hari: praktik nyata di studio & bengkel, dibimbing mentor industri.',
    hero_note1: 'Terampil Berkarya',
    hero_note2: 'Disiplin Berkarakter',
    campus_title: 'Jelajahi\nSekolah Kita',
    campus_intro:
      'Gedung utama, ruang kelas, dan lapangan — tiga sisi SMK Jayanegara. Klik foto kecil untuk menukarnya jadi foto utama.',
    jurusan_title: 'Dua Jurusan,\nDua Masa\nDepan',
    jurusan_intro:
      'Pilih jalurmu: berkarya di industri kreatif bersama DKV, atau menguasai teknologi otomotif bersama TKR. Klik jurusan untuk melihat yang dipelajari & prospek kerjanya.',
    galeri_title: 'Intip\nKegiatannya\nSendiri',
    galeri_intro:
      'Setiap jurusan punya halaman galerinya sendiri — dan gayanya beda. DKV tampil seperti moodboard studio, TKR tampil seperti blueprint bengkel. Klik untuk membuka, ada 4 foto kegiatan di dalamnya.',
    stats_title: 'Jayanegara dalam Angka',
    stat_label1: 'Siswa aktif\nDKV & TKR',
    stat_label2: 'Lulusan bekerja, kuliah\n& wirausaha 2025',
    stat_label3: 'Mitra industri (DU/DI)\nuntuk PKL & rekrutmen',
    stat_label4: 'Guru & instruktur\npraktisi bersertifikat',
    life_title: 'Hari-Hari\nDi Jayanegara',
    life_intro:
      'Suasana kelas, ruang praktik, dan lapangan di SMK Jayanegara. Ketuk foto untuk melihatnya lebih dekat — geser strip ke samping untuk menjelajah.',
    ppdb_section_title: 'Empat Langkah\nMasuk Sini',
    cta_title: 'Mulai\nDari Sini.',
    cta_text:
      'Keliling sekolah, coba praktik di studio DKV & bengkel TKR, dan ngobrol langsung dengan guru & siswa.',
  },
  majors: [
    {
      code: 'DKV',
      name: 'Desain Komunikasi Visual',
      subtitle:
        'Desain grafis, ilustrasi digital, fotografi, videografi & animasi — lulus dengan portofolio siap industri kreatif.',
      description:
        'Desain grafis, ilustrasi digital, fotografi, videografi & animasi — lulus dengan portofolio siap industri kreatif.',
      cover_photo_url: '/images/dkv.jpg',
      photo_alt: 'Siswa DKV praktik ilustrasi digital dengan pen tablet di lab komputer',
      learned: [
        'Desain Grafis',
        'Ilustrasi Digital',
        'Fotografi & Videografi',
        'Animasi 2D',
        'Branding & Percetakan',
        'Desain Media Sosial',
      ],
      prospects:
        'Desainer grafis, ilustrator, content creator, editor video, animator, hingga wirausaha studio desain & percetakan. Siswa DKV praktik dengan pen tablet, kamera, dan software standar industri sejak kelas X.',
      pathway_tag: 'Kreatif',
      pathway_text: 'Desain Komunikasi Visual — studio, ilustrasi & fotografi',
      gallery_title: 'Moodboard\nStudio DKV',
      gallery_intro:
        'Empat momen dari studio DKV — ditempel seperti moodboard di dinding studio: ada selotip, palet warna, dan karya yang sedang tumbuh. Klik foto untuk melihatnya lebih besar.',
      gallery_card_text:
        'Polaroid miring, selotip, dan palet warna — galeri rasa papan inspirasi anak desain. Isinya: ilustrasi digital, lab layout, kelas fotografi, dan review karya bareng tim.',
      sort_order: 1,
    },
    {
      code: 'TKR',
      name: 'Teknik Kendaraan Ringan',
      subtitle:
        'Perawatan & perbaikan kendaraan — mesin, kelistrikan, sasis & pemindah tenaga, praktik langsung di bengkel sekolah.',
      description:
        'Perawatan & perbaikan kendaraan — mesin, kelistrikan, sasis & pemindah tenaga, praktik langsung di bengkel sekolah.',
      cover_photo_url: '/images/tkr.jpg',
      photo_alt: 'Siswa TKR praktik memeriksa gardan kendaraan di bengkel otomotif',
      learned: [
        'Mesin & Tune-Up',
        'Kelistrikan Otomotif',
        'Sasis & Sistem Rem',
        'Pemindah Tenaga',
        'Diagnostik Scanner',
        'K3 Bengkel',
      ],
      prospects:
        'Teknisi bengkel resmi, mekanik dealer, service advisor, hingga membuka bengkel sendiri. Siswa TKR berlatih dengan unit kendaraan & engine stand asli, mengikuti standar industri otomotif.',
      pathway_tag: 'Terampil',
      pathway_text: 'Teknik Kendaraan Ringan — bengkel, mesin & diagnostik',
      gallery_title: 'Blueprint\nBengkel TKR',
      gallery_intro:
        'Empat stasiun kerja di bengkel TKR — disusun seperti gambar kerja teknis: ada kode spesifikasi, bracket sudut, dan urutan pengerjaan. Klik foto untuk melihatnya lebih besar.',
      gallery_card_text:
        'Grid teknis, bracket sudut, dan kode spesifikasi — galeri rasa gambar kerja bengkel. Isinya: pemindah tenaga, overhaul mesin, ganti ban, dan sistem rem.',
      sort_order: 2,
    },
  ],
  photos: {
    showcase: [
      {
        title: 'Gedung Utama',
        title_html: 'Gedung <em>Utama</em>',
        caption: 'Tampak depan — gerbang, lobi & halaman upacara. Wajah pertama Jayanegara yang menyambutmu setiap pagi.',
        side_chip: '01 — Sisi Depan',
        side_desc: 'Gerbang, lobi & halaman upacara — wajah pertama sekolah.',
        image_url: '/images/sekolah.jpg',
        image_alt: 'Gedung utama SMK Jayanegara tampak dari depan',
        sort_order: 1,
      },
      {
        title: 'Ruang Kelas',
        title_html: 'Ruang <em>Kelas</em>',
        caption: 'Sisi dalam — siswa belajar dengan laptop di kelas yang terang. Suasana fokus sejak bel pertama pukul 07.30 WIB.',
        side_chip: '02 — Sisi Dalam',
        side_desc: 'Siswa belajar dengan laptop — kelas yang hidup sejak 07.30 WIB.',
        image_url: '/images/siswa.png',
        image_alt: 'Suasana belajar siswa di ruang kelas SMK Jayanegara',
        sort_order: 2,
      },
      {
        title: 'Lapangan Sekolah',
        title_html: 'Lapangan <em>Sekolah</em>',
        caption: 'Sisi samping — lapangan basket diapit gedung timur yang rindang. Ruang gerak, sportivitas & class meeting.',
        side_chip: '03 — Sisi Samping',
        side_desc: 'Lapangan basket & gedung timur — ruang gerak & sportivitas.',
        image_url: '/images/kelas.jpg',
        image_alt: 'Lapangan basket dan sisi samping gedung SMK Jayanegara',
        sort_order: 3,
      },
    ],
    dkv: [
      {
        title: 'Ilustrasi Digital',
        caption: 'Menggambar karakter & ilustrasi dengan pen tablet — dari sketsa kasar sampai pewarnaan digital di studio DKV.',
        image_url: '/images/dkv.jpg',
        image_alt: 'Siswa DKV praktik ilustrasi digital dengan pen tablet',
        sort_order: 1,
      },
      {
        title: 'Lab Desain & Layout',
        caption: 'Menyusun layout majalah, poster, dan portofolio dengan software standar industri di lab komputer.',
        image_url: '/images/basket.jpg',
        image_alt: 'Siswa DKV mengerjakan layout desain di lab komputer',
        sort_order: 2,
      },
      {
        title: 'Kelas Fotografi',
        caption: 'Belajar aperture, shutter speed, dan ISO langsung sambil memegang kamera — teori segitiga eksposur jadi praktik.',
        image_url: '/images/dkv-lab.jpg',
        image_alt: 'Siswa belajar fotografi dan memegang kamera DSLR bersama guru',
        sort_order: 3,
      },
      {
        title: 'Kolaborasi & Review Karya',
        caption: 'Sesi kritik karya bareng tim — konsep diuji, revisi dibahas, dan desain naik kelas sebelum naik cetak.',
        image_url: '/images/tkr-ban.jpg',
        image_alt: 'Tim siswa DKV berdiskusi dan mereview karya desain di depan komputer',
        sort_order: 4,
      },
    ],
    tkr: [
      {
        title: 'Pemindah Tenaga',
        caption: 'Pembongkaran & pemeriksaan gardan dan sistem pemindah tenaga pada unit kendaraan praktik.',
        image_url: '/images/tkr.jpg',
        image_alt: 'Siswa TKR memeriksa gardan dan pemindah tenaga kendaraan',
        spec: 'TKR—01 / Drivetrain',
        spec_label: 'UNIT PRAKTIK',
        sort_order: 1,
      },
      {
        title: 'Overhaul Mesin',
        caption: 'Menurunkan & memeriksa blok mesin — mengukur, membersihkan, dan merakit kembali sesuai standar pabrikan.',
        image_url: '/images/dkv-tim.jpg',
        image_alt: 'Teknisi memeriksa blok mesin saat overhaul di bengkel',
        spec: 'TKR—02 / Engine',
        spec_label: 'OVERHAUL',
        sort_order: 2,
      },
      {
        title: 'Roda & Ganti Ban',
        caption: 'Mengoperasikan tire changer & balancing roda dengan prosedur K3 — sarung tangan, posisi aman, alat terkalibrasi.',
        image_url: '/images/tkr-mesin.jpg',
        image_alt: 'Siswa TKR mengoperasikan mesin ganti ban di bengkel',
        spec: 'TKR—03 / Wheels',
        spec_label: 'TIRE CHANGER',
        sort_order: 3,
      },
      {
        title: 'Sistem Rem',
        caption: 'Inspeksi kaliper, kampas, dan cakram rem di kendaraan yang terangkat — keselamatan adalah spesifikasi nomor satu.',
        image_url: '/images/tkr-rem.jpg',
        image_alt: 'Siswa TKR memeriksa kaliper rem kendaraan yang terangkat',
        spec: 'TKR—04 / Brake System',
        spec_label: 'INSPEKSI',
        sort_order: 4,
      },
    ],
    kegiatan: [
      {
        title: 'Belajar yang interaktif',
        label: 'KELAS',
        caption: 'Diskusi kelompok dan laptop jadi alat bantu — guru tetap jadi mentor utamanya.',
        image_url: '/images/lab.jpg',
        image_alt: 'Siswa belajar bersama dengan laptop di kelas',
        sort_order: 1,
      },
      {
        title: 'Praktik, bukan cuma teori',
        label: 'PRAKTIKUM',
        caption: 'Siswa turun langsung mencoba — mengamati, gagal, lalu mencoba lagi sampai bisa.',
        image_url: '/images/siswa.png',
        image_alt: 'Siswa praktik langsung dengan laptop di ruang praktik',
        sort_order: 2,
      },
      {
        title: 'Class Meeting & Basket',
        label: 'LAPANGAN',
        caption: 'Persaingan sehat, suporter heboh, dan sportivitas yang dijaga sampai peluit akhir.',
        image_url: '/images/kelas.jpg',
        image_alt: 'Tim basket sekolah bertanding di lapangan luar',
        sort_order: 3,
      },
    ],
  },
  statement: {
    title_line1: 'Belajar <span class="grad">Praktik</span> Langsung,',
    title_line2: 'Terampil & Siap Kerja.',
    text: 'Siswa kami tidak hanya duduk mendengarkan teori. Mereka mendesain di studio, membongkar mesin di bengkel, dan magang di industri — lalu lulus membawa portofolio dan keterampilan yang benar-benar dicari dunia kerja.',
    note: 'Filosofi kami — keterampilan lahir dari praktik nyata',
  },
  quote: {
    text_html:
      '“Di DKV saya tidak cuma belajar desain — saya lulus membawa <span class="grad">portofolio</span> yang langsung dipakai melamar kerja.”',
    cite: '— Contoh testimoni siswa, Kelas XII DKV (ganti dengan testimoni asli sekolah Anda)',
  },
  ppdb: {
    title: 'PPDB 2026/2027',
    wave_name: 'Gelombang 1',
    wave_period: '1 Des – 31 Jan',
    wave_period_long: '1 Desember 2026 — 31 Januari 2027',
    quota: 240,
    open_house_date: '2026-12-12',
    open_house_note: 'Sabtu, 12 Desember 2026',
    open_house_long: 'Sabtu, 12 Desember 2026, pukul 08.00–12.00 WIB',
    announcement_via: 'WhatsApp',
    is_open: true,
    // Teks halaman PPDB — bisa diedit dari panel admin (tab Informasi
    // PPDB), tersimpan di tabel ppdb_info (migration-admin-teks.sql).
    page_title: 'Daftar di\nJayanegara',
    page_intro:
      'Satu halaman khusus untuk semua info pendaftaran — jadwal, syarat, langkah daftar, sampai tombol WhatsApp ke panitia. Isi formulir singkat di bawah, pesanmu langsung tersusun rapi dan terkirim ke WA panitia.',
    cta_title: 'Masih Ragu?\nNgobrol Dulu.',
    cta_text:
      'Panitia siap menjawab soal jurusan, biaya, beasiswa, dan jadwal — tanpa wajib langsung daftar.',
    scholarship_note:
      'Beasiswa prestasi & afirmasi tersedia — tanyakan ketersediaannya langsung ke panitia lewat WhatsApp.',
    form_title: 'Formulir Singkat — Kirim via WhatsApp',
  },
  ppdbSteps: [
    { step_number: 1, title: 'Daftar Online', description: 'Isi formulir, pilih jurusan DKV atau TKR, & unggah rapor semester 1–5. 10 menit, dari HP bisa.' },
    { step_number: 2, title: 'Tes & Wawancara', description: 'Tes akademik + ngobrol santai dengan calon siswa & orang tua.' },
    { step_number: 3, title: 'Pengumuman', description: 'Hasil keluar 7 hari kerja via WhatsApp & email terdaftar.' },
    { step_number: 4, title: 'Daftar Ulang', description: 'Ukur seragam, pilih ekstrakurikuler, dan kenalan dengan wali kelas & guru jurusan.' },
  ],
  ppdbPageSteps: [
    { step_number: 1, title: 'Isi formulir & kirim via WhatsApp', description: 'Isi nama, asal sekolah, dan jurusan pilihan di formulir sebelah — atau chat panitia langsung.' },
    { step_number: 2, title: 'Tes & wawancara', description: 'Tes akademik ringan + ngobrol santai dengan calon siswa & orang tua di sekolah.' },
    { step_number: 3, title: 'Pengumuman', description: 'Hasil keluar maksimal 7 hari kerja, dikirim via WhatsApp & email yang terdaftar.' },
    { step_number: 4, title: 'Daftar ulang', description: 'Ukur seragam, pilih ekstrakurikuler, dan kenalan dengan wali kelas & guru jurusan.' },
  ],
  ppdbRequirements: [
    'Lulusan SMP / MTs atau sederajat (tahun berjalan atau sebelumnya)',
    'Fotokopi rapor semester 1–5',
    'Fotokopi Kartu Keluarga & Akta Kelahiran',
    'Pas foto terbaru ukuran 3×4 (4 lembar)',
    'Fotokopi ijazah / SKL — menyusul setelah diterbitkan sekolah asal',
  ],
  stats: [
    { value: 864, suffix: '', label: 'Siswa aktif<br>DKV & TKR' },
    { value: 92, suffix: '%', label: 'Lulusan bekerja, kuliah<br>& wirausaha 2025' },
    { value: 120, suffix: '+', label: 'Mitra industri (DU/DI)<br>untuk PKL & rekrutmen' },
    { value: 48, suffix: '', label: 'Guru & instruktur<br>praktisi bersertifikat' },
  ],
  schoolHours: 'Senin–Jumat 07.00–16.00 WIB',
};

// Bungkus kata pertama yang cocok dengan <span class="grad">…</span>
// supaya tampil ber-gradasi orange seperti website awal. Kalau teks
// sudah mengandung span.grad (mis. diketik manual), biarkan apa adanya.
export function gradWord(text, word) {
  if (!text || typeof text !== 'string') return text;
  if (text.includes('class="grad"') || !text.includes(word)) return text;
  return text.replace(word, `<span class="grad">${word}</span>`);
}

// Pecah teks judul multi-baris (dipisah \n) jadi array baris bersih.
export function titleLines(text) {
  if (!text || typeof text !== 'string') return [];
  return text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

// Kapitalisasi kata pertama saja ("BERKARAKTER" -> "Berkarakter").
export function capWord(word) {
  if (!word || typeof word !== 'string') return '';
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export async function getSiteData() {
  const data = JSON.parse(JSON.stringify(FALLBACK));
  if (!isSupabaseConfigured()) return { ...data, supabaseConfigured: false };
  try {
    const sb = createServerSupabase();
    const [settings, majors, photos, ppdb, steps, reqs] = await Promise.all([
      sb.from('settings').select('*').eq('id', 1).single(),
      sb.from('majors').select('*').eq('is_active', true).order('sort_order'),
      sb.from('photos').select('*').eq('is_active', true).order('sort_order'),
      sb.from('ppdb_info').select('*').eq('id', 1).single(),
      sb.from('ppdb_steps').select('*').order('sort_order'),
      sb.from('ppdb_requirements').select('*').eq('is_active', true).order('sort_order'),
    ]);
    if (settings.data) {
      data.settings = { ...data.settings, ...settings.data };
      // Turunkan field settings baru ke bagian data yang dipakai halaman
      // publik — hanya bila data memang dibaca dari Supabase.
      const s = settings.data;
      const num = (v, fb) => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
      data.stats[0].value = num(s.stat_students, data.stats[0].value);
      data.stats[1].value = num(s.stat_graduates, data.stats[1].value);
      data.stats[2].value = num(s.stat_partners, data.stats[2].value);
      data.stats[3].value = num(s.stat_teachers, data.stats[3].value);
      // Label statistik bisa diedit (textarea di admin, \n = ganti baris).
      for (let i = 0; i < 4; i += 1) {
        const lbl = s[`stat_label${i + 1}`];
        if (typeof lbl === 'string' && lbl.trim()) {
          data.stats[i].label = lbl.replace(/\r?\n/g, '<br>');
        }
      }
      if (typeof s.school_hours === 'string' && s.school_hours.trim()) {
        data.schoolHours = s.school_hours;
      }
      if (typeof s.statement_title1 === 'string' && s.statement_title1.trim()) {
        data.statement.title_line1 = gradWord(s.statement_title1, 'Praktik');
      }
      if (typeof s.statement_title2 === 'string' && s.statement_title2.trim()) {
        data.statement.title_line2 = s.statement_title2;
      }
      if (typeof s.statement_text === 'string' && s.statement_text.trim()) {
        data.statement.text = s.statement_text;
      }
      if (typeof s.statement_note === 'string' && s.statement_note.trim()) {
        data.statement.note = s.statement_note;
      }
      if (typeof s.quote_text === 'string' && s.quote_text.trim()) {
        data.quote.text_html = gradWord(s.quote_text, 'portofolio');
      }
      if (typeof s.quote_cite === 'string' && s.quote_cite.trim()) {
        data.quote.cite = s.quote_cite;
      }
    }
    if (majors.data?.length) {
      // Gabungkan ke fallback berdasarkan kode, supaya field yang hanya
      // ada di fallback (subtitle, learned, photo_alt) tetap ada.
      data.majors = majors.data.map((m) => {
        const fb = FALLBACK.majors.find((x) => x.code === m.code) || {};
        const merged = { ...fb, ...m };
        // Kolom teks baru yang masih kosong di DB (migrasi teks belum
        // dijalankan) tetap memakai nilai fallback, supaya jurusan tidak
        // tampil kosong. Ini juga memperbaiki bug lama: subtitle fallback
        // menutupi description yang diedit admin — kini subtitle DB yang
        // diedit admin yang dipakai, fallback hanya bila DB kosong.
        for (const key of ['subtitle', 'photo_alt', 'pathway_tag', 'pathway_text', 'gallery_title', 'gallery_intro', 'gallery_card_text']) {
          if (merged[key] == null || merged[key] === '') merged[key] = fb[key] || '';
        }
        if (!merged.subtitle) merged.subtitle = merged.description || '';
        // learned dari DB hanya dipakai bila terisi; kalau kosong,
        // pakai daftar chip bawaan supaya jurusan tidak tampil kosong.
        if (!Array.isArray(merged.learned) || !merged.learned.length) {
          merged.learned = fb.learned || [];
        }
        return merged;
      });
    }
    if (photos.data?.length) {
      const grouped = { showcase: [], dkv: [], tkr: [], kegiatan: [] };
      for (const p of photos.data) {
        // Kategori yang tidak dikenal (mis. "hero" lama) diabaikan —
        // sebelumnya foto seperti itu nyasar ke kategori Kegiatan.
        if (!grouped[p.category]) continue;
        grouped[p.category].push(p);
      }
      // Gabungkan ke fallback berdasarkan urutan, supaya field yang hanya
      // ada di fallback (title_html, side_chip, side_desc, spec, label)
      // tetap ada saat data dibaca dari Supabase.
      for (const k of Object.keys(grouped)) {
        if (!grouped[k].length) continue;
        data.photos[k] = grouped[k].map((p, i) => {
          const fb = data.photos[k][i] || {};
          const merged = { ...fb, ...p };
          // Kolom tampilan yang masih kosong di DB (baris lama / migrasi
          // teks belum dijalankan) tetap memakai nilai fallback se-index;
          // bila fallback juga tidak punya, turunkan dari judul foto.
          for (const key of ['title_html', 'side_chip', 'side_desc', 'spec', 'spec_label', 'label', 'image_alt']) {
            if (merged[key] == null || merged[key] === '') merged[key] = fb[key] || '';
          }
          if (!merged.label) merged.label = (merged.title || '').toUpperCase();
          if (!merged.title_html) merged.title_html = merged.title || '';
          return merged;
        });
      }
    }
    if (ppdb.data) data.ppdb = { ...data.ppdb, ...ppdb.data };
    if (steps.data?.length) {
      // Nomor langkah dihitung ulang dari urutan tampil, supaya setelah
      // hapus/tambah langkah nomornya tetap berurutan 1,2,3… (sebelumnya
      // nomor DB yang bolong ikut tampil: 01, 03, 04).
      const ordered = [...steps.data].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      data.ppdbSteps = ordered.map((st, i) => ({ ...st, step_number: i + 1 }));
      // SATU daftar langkah untuk beranda & halaman PPDB — yang diedit di
      // admin tampil di kedua tempat. Sebelumnya halaman PPDB memakai
      // daftar fallback (ppdbPageSteps) yang tidak pernah bisa diedit.
      data.ppdbPageSteps = data.ppdbSteps;
    }
    if (reqs.data?.length) data.ppdbRequirements = reqs.data.map((r) => r.requirement);
    return { ...data, supabaseConfigured: true };
  } catch (e) {
    console.error('[data] Supabase read failed, using fallback:', e?.message);
    return { ...data, supabaseConfigured: false };
  }
}

export function waLink(waNumber, message) {
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export const WA_CHAT_MESSAGE =
  'Halo Panitia PPDB SMK Jayanegara, saya ingin bertanya tentang pendaftaran siswa baru 2026/2027.';
