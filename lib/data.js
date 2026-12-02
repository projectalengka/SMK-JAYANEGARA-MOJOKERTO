// Data website: dibaca dari Supabase kalau sudah dikonfigurasi,
// kalau belum, pakai data fallback = isi website sekarang persis.
// Nomor WhatsApp di sini masih CONTOH (6281234567890) — ganti lewat
// Supabase (tabel settings) atau .env, JANGAN disajikan sebagai nomor asli.
import { createServerSupabase, isSupabaseConfigured } from './supabase';

export const FALLBACK = {
  settings: {
    school_name: 'SMK JAYANEGARA',
    slogan: 'HANDAL BERKARAKTER',
    tagline: 'Belajar Praktik Langsung, Terampil & Siap Kerja',
    address: 'Jl. Pendidikan Raya No. 8, Yogyakarta',
    phone: '',
    email: '',
    whatsapp_number: '6281234567890',
    hero_photo_url: '/images/sekolah.jpg',
    established_year: 1998,
    accreditation: 'A',
  },
  majors: [
    {
      code: 'DKV',
      name: 'Desain Komunikasi Visual',
      description:
        'Desain grafis, ilustrasi digital, fotografi, dan layout. Belajar berkarya di studio desain dengan mentor praktisi industri kreatif.',
      cover_photo_url: '/images/dkv.jpg',
      prospects:
        'Desainer grafis, ilustrator, fotografer, content creator, dan studio kreatif.',
      sort_order: 1,
    },
    {
      code: 'TKR',
      name: 'Teknik Kendaraan Ringan',
      description:
        'Perawatan dan perbaikan kendaraan ringan — mesin, pemindah tenaga, sistem rem, dan roda — dengan prosedur K3 di bengkel sekolah.',
      cover_photo_url: '/images/tkr.jpg',
      prospects:
        'Mekanik bengkel, teknisi otomotif, wirausaha bengkel, dan industri otomotif.',
      sort_order: 2,
    },
  ],
  photos: {
    showcase: [
      { title: 'Gedung Utama', caption: 'Tampak depan — gerbang, lobi & halaman upacara.', image_url: '/images/sekolah.jpg', sort_order: 1 },
      { title: 'Ruang Kelas', caption: 'Siswa belajar dengan laptop — kelas yang hidup sejak 07.30 WIB.', image_url: '/images/kelas.jpg', sort_order: 2 },
      { title: 'Lapangan Sekolah', caption: 'Lapangan basket & area olahraga di sisi sekolah.', image_url: '/images/basket.jpg', sort_order: 3 },
    ],
    dkv: [
      { title: 'Ilustrasi Digital', caption: 'Menggambar ilustrasi digital di studio desain.', image_url: '/images/dkv-foto.jpg', sort_order: 1 },
      { title: 'Lab Desain & Layout', caption: 'Praktik layout dan desain grafis di lab komputer.', image_url: '/images/dkv-lab.jpg', sort_order: 2 },
      { title: 'Kelas Fotografi', caption: 'Belajar aperture, shutter speed, dan ISO sambil memegang kamera.', image_url: '/images/dkv.jpg', sort_order: 3 },
      { title: 'Kolaborasi Review Karya', caption: 'Review karya bersama tim — kritik yang membangun.', image_url: '/images/dkv-tim.jpg', sort_order: 4 },
    ],
    tkr: [
      { title: 'Pemindah Tenaga', caption: 'Praktik sistem pemindah tenaga di bengkel.', image_url: '/images/tkr.jpg', sort_order: 1 },
      { title: 'Overhaul Mesin', caption: 'Bongkar-pasang dan overhaul mesin dengan prosedur K3.', image_url: '/images/tkr-mesin.jpg', sort_order: 2 },
      { title: 'Ganti Ban', caption: 'Mengoperasikan tire changer & balancing roda.', image_url: '/images/tkr-ban.jpg', sort_order: 3 },
      { title: 'Sistem Rem', caption: 'Inspeksi dan perawatan sistem rem.', image_url: '/images/tkr-rem.jpg', sort_order: 4 },
    ],
    kegiatan: [
      { title: 'Suasana Kelas', caption: 'Belajar yang interaktif — diskusi kelompok dan laptop.', image_url: '/images/siswa.png', sort_order: 1 },
      { title: 'Ruang Praktik', caption: 'Praktik langsung di ruang praktik sekolah.', image_url: '/images/lab.jpg', sort_order: 2 },
      { title: 'Lapangan', caption: 'Kegiatan olahraga dan upacara di lapangan.', image_url: '/images/basket.jpg', sort_order: 3 },
    ],
  },
  ppdb: {
    title: 'PPDB 2026/2027',
    wave_name: 'Gelombang 1',
    wave_period: '1 Des – 31 Jan',
    quota: 240,
    open_house_date: '2026-12-12',
    open_house_note: 'Sabtu, 12 Desember 2026',
    announcement_via: 'WhatsApp',
    is_open: true,
  },
  ppdbSteps: [
    { step_number: 1, title: 'Daftar Online', description: 'Isi formulir PPDB di website ini.' },
    { step_number: 2, title: 'Verifikasi Berkas', description: 'Panitia memeriksa berkas pendaftaran.' },
    { step_number: 3, title: 'Pengumuman', description: 'Hasil diumumkan melalui WhatsApp.' },
    { step_number: 4, title: 'Daftar Ulang', description: 'Calon siswa yang diterima melakukan daftar ulang.' },
  ],
  ppdbRequirements: [
    'Fotokopi ijazah / SKL SMP/MTs',
    'Fotokopi rapor semester 1–5',
    'Fotokopi KK dan akta kelahiran',
    'Pas foto 3x4 sebanyak 4 lembar',
    'Mengisi formulir PPDB online',
  ],
  stats: [
    { value: 864, suffix: '', label: 'Siswa aktif DKV & TKR' },
    { value: 92, suffix: '%', label: 'Lulusan bekerja, kuliah & wirausaha 2025' },
    { value: 120, suffix: '+', label: 'Mitra industri (DU/DI) untuk PKL & rekrutmen' },
    { value: 48, suffix: '', label: 'Guru & instruktur praktisi bersertifikat' },
  ],
  schoolHours: '07.00–15.30 WIB, Senin–Jumat',
};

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
    if (settings.data) data.settings = { ...data.settings, ...settings.data };
    if (majors.data?.length) data.majors = majors.data;
    if (photos.data?.length) {
      const grouped = { showcase: [], dkv: [], tkr: [], kegiatan: [] };
      for (const p of photos.data) {
        const cat = grouped[p.category] ? p.category : 'kegiatan';
        grouped[cat].push(p);
      }
      for (const k of Object.keys(grouped)) if (grouped[k].length) data.photos[k] = grouped[k];
    }
    if (ppdb.data) data.ppdb = { ...data.ppdb, ...ppdb.data };
    if (steps.data?.length) data.ppdbSteps = steps.data;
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
