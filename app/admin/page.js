'use client';

import { useEffect, useRef, useState } from 'react';
import { createBrowserSupabase, getSupabaseUrl } from '../../lib/supabase';
import styles from './admin.module.css';

// Panel Administrator — login via Supabase Auth (email + password).
// Login diperiksa oleh server Supabase, BUKAN oleh kode di browser.
// TIDAK ADA password apa pun yang disimpan di kode.
// Tanpa Supabase yang dikonfigurasi, panel menampilkan petunjuk setup.
//
// Fitur: edit info umum & foto hero (upload), edit SEMUA teks website
// (hero, judul & intro tiap section, testimoni, halaman PPDB, galeri),
// manajemen Foto Sekolah lengkap (tambah/edit/ganti foto via upload ke
// Supabase Storage, hapus), edit jurusan penuh, edit statistik & jam
// sekolah, edit langkah & syarat PPDB inline, kelola status pendaftar.
// Setiap perubahan data memanggil POST /api/revalidate supaya frontend
// langsung ikut berubah. Logo header SUDAH PASTI (SVG resmi, inline di
// header) — tidak ada lagi fitur ganti logo di panel ini.
// Tombol Simpan tiap form menempel di bawah (sticky bar) supaya selalu
// terlihat walau form panjang.
const TABS = [
  'Ringkasan',
  'Info Umum & Hero',
  'Konten & Kata-kata',
  'Foto Sekolah',
  'Jurusan',
  'Galeri Kegiatan',
  'Informasi PPDB',
  'Statistik & Kontak',
  'Akun & Keamanan',
];

const CATEGORIES = [
  { key: 'showcase', label: 'Showcase' },
  { key: 'dkv', label: 'DKV' },
  { key: 'tkr', label: 'TKR' },
  { key: 'kegiatan', label: 'Kegiatan' },
];

// Di bagian website mana tiap kategori foto tampil (label di tabel foto).
// Kategori "hero" lama sengaja tidak ada di daftar: foto hero diatur lewat
// settings.hero_photo_url (tab Info Umum & Hero), dan foto berkategori
// "hero" tidak pernah tampil di website — foto seperti itu muncul di
// bawah sebagai "Lainnya" supaya bisa dipindah kategorinya.
const USED_IN = {
  showcase: 'Beranda — Kampus (Showcase)',
  dkv: 'Galeri DKV + Beranda — Galeri Jurusan',
  tkr: 'Galeri TKR + Beranda — Galeri Jurusan',
  kegiatan: 'Beranda — Kehidupan',
};

const LOCAL_PHOTOS = [
  '/images/sekolah.jpg', '/images/kelas.jpg', '/images/siswa.png', '/images/basket.jpg',
  '/images/lab.jpg', '/images/dkv.jpg', '/images/dkv-foto.jpg', '/images/dkv-lab.jpg',
  '/images/dkv-tim.jpg', '/images/tkr.jpg', '/images/tkr-ban.jpg', '/images/tkr-mesin.jpg',
  '/images/tkr-rem.jpg',
];

// Nilai default field settings baru (lihat supabase/migration-admin-upgrade.sql
// dan supabase/migration-admin-teks.sql). Dipakai bila baris settings belum
// punya kolom-kolom ini (migrasi belum dijalankan).
const SETTINGS_DEFAULTS = {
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
};

// Nilai default field ppdb_info baru (migration-admin-teks.sql).
const PPDB_DEFAULTS = {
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
  page_title: 'Daftar di\nJayanegara',
  page_intro:
    'Satu halaman khusus untuk semua info pendaftaran — jadwal, syarat, langkah daftar, sampai tombol WhatsApp ke panitia. Isi formulir singkat di bawah, pesanmu langsung tersusun rapi dan terkirim ke WA panitia.',
  cta_title: 'Masih Ragu?\nNgobrol Dulu.',
  cta_text:
    'Panitia siap menjawab soal jurusan, biaya, beasiswa, dan jadwal — tanpa wajib langsung daftar.',
  scholarship_note:
    'Beasiswa prestasi & afirmasi tersedia — tanyakan ketersediaannya langsung ke panitia lewat WhatsApp.',
  form_title: 'Formulir Singkat — Kirim via WhatsApp',
};

// Nilai default field jurusan baru per kode (dipakai bila kolom di DB
// masih kosong karena migration-admin-teks.sql belum dijalankan).
const MAJOR_FIELD_DEFAULTS = {
  DKV: {
    pathway_tag: 'Kreatif',
    pathway_text: 'Desain Komunikasi Visual — studio, ilustrasi & fotografi',
    gallery_title: 'Moodboard\nStudio DKV',
    gallery_intro:
      'Empat momen dari studio DKV — ditempel seperti moodboard di dinding studio: ada selotip, palet warna, dan karya yang sedang tumbuh. Klik foto untuk melihatnya lebih besar.',
    gallery_card_text:
      'Polaroid miring, selotip, dan palet warna — galeri rasa papan inspirasi anak desain. Isinya: ilustrasi digital, lab layout, kelas fotografi, dan review karya bareng tim.',
  },
  TKR: {
    pathway_tag: 'Terampil',
    pathway_text: 'Teknik Kendaraan Ringan — bengkel, mesin & diagnostik',
    gallery_title: 'Blueprint\nBengkel TKR',
    gallery_intro:
      'Empat stasiun kerja di bengkel TKR — disusun seperti gambar kerja teknis: ada kode spesifikasi, bracket sudut, dan urutan pengerjaan. Klik foto untuk melihatnya lebih besar.',
    gallery_card_text:
      'Grid teknis, bracket sudut, dan kode spesifikasi — galeri rasa gambar kerja bengkel. Isinya: pemindah tenaga, overhaul mesin, ganti ban, dan sistem rem.',
  },
};

const PHOTO_BUCKET = 'photos';

function migrationHint(error) {
  const m = (error?.message || '').toLowerCase();
  if (m.includes('column') || m.includes('does not exist') || m.includes('schema cache')) {
    return ' Kemungkinan migrasi belum dijalankan — jalankan supabase/migration-admin-upgrade.sql di SQL Editor Supabase, lalu coba lagi.';
  }
  return '';
}

export default function AdminPage() {
  const [configured, setConfigured] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState(TABS[0]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const [ppdb, setPpdb] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [majors, setMajors] = useState([]);
  const [steps, setSteps] = useState([]);
  const [reqs, setReqs] = useState([]);
  const [regs, setRegs] = useState([]);
  const [newPassword, setNewPassword] = useState('');

  // --- Foto Sekolah: tambah & edit ---
  const [newPhoto, setNewPhoto] = useState({ title: '', caption: '', category: 'showcase', image_url: '/images/sekolah.jpg', sort_order: '', image_alt: '' });
  const [addFile, setAddFile] = useState(null);
  const [addPreview, setAddPreview] = useState(null); // URL.createObjectURL(addFile)
  const [addUploading, setAddUploading] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null); // salinan foto yang sedang diedit
  const [editFile, setEditFile] = useState(null);
  const [editPreview, setEditPreview] = useState(null); // URL.createObjectURL(editFile)
  const [editUploading, setEditUploading] = useState(false);
  // Ref input file — supaya setelah simpan berhasil, nama file lama tidak
  // nyangkut di input (input file tidak bisa dikosongkan lewat state).
  const addFileRef = useRef(null);
  const editFileRef = useRef(null);
  const heroFileRef = useRef(null);

  // --- Hero: upload ---
  const [heroFile, setHeroFile] = useState(null);
  const [heroUploading, setHeroUploading] = useState(false);

  // --- Jurusan: form edit per jurusan ---
  const [majorForms, setMajorForms] = useState([]);
  const [majorCoverFile, setMajorCoverFile] = useState({});
  const [majorUploading, setMajorUploading] = useState({});
  // Kunci untuk mereset input file sampul jurusan setelah upload berhasil.
  const [coverInputKey, setCoverInputKey] = useState({});

  // --- PPDB: edit inline + tambah inline ---
  const [editingStep, setEditingStep] = useState(null);
  const [editingReq, setEditingReq] = useState(null);
  // Konfirmasi hapus dua langkah di halaman (tanpa window.confirm() —
  // dialog bawaan browser tidak tampil di sebagian browser otomatis).
  // Berisi kunci baris yang sedang "dipersenjatai": klik pertama mengubah
  // tombol jadi "Yakin hapus?", klik kedua baru menjalankan hapus.
  const [armingDelete, setArmingDelete] = useState(null);
  function armOrDelete(key, fn) {
    if (armingDelete === key) { setArmingDelete(null); fn(); }
    else setArmingDelete(key);
  }
  const [newStep, setNewStep] = useState({ title: '', description: '' });
  const [newReq, setNewReq] = useState('');

  useEffect(() => {
    const sb = createBrowserSupabase();
    setConfigured(Boolean(sb));
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setUser(data?.session?.user || null));
    const { data: listener } = sb.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null);
    });
    return () => listener?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Gulir halus ke sebuah elemen formulir edit. PENTING: situs ini memakai
  // Lenis (smooth scroll global, Motion.js) yang menguasai posisi scroll
  // lewat loop rAF-nya — scrollIntoView() bawaan akan dilawan/dibatalkan
  // Lenis, sehingga halaman tampak tidak menggulir sama sekali. Karena itu
  // pakai lenis.scrollTo() bila tersedia, fallback ke scrollIntoView.
  // Offset -120 supaya formulir tidak tertutup header lengket (~90px).
  // Gulir ke formulir edit — dibuat berlapis karena Lenis (smooth scroll
  // global) bisa membatalkan scroll bawaan: coba lewat Lenis dulu, lalu
  // VERIFIKASI posisi elemen; bila masih di luar layar, lompat keras
  // dengan scroll native + paksa state Lenis ke posisi itu.
  function scrollToEdit(el) {
    if (!el) return;
    const targetTop = () => el.getBoundingClientRect().top + window.scrollY - 120;
    const lenis = typeof window !== 'undefined' ? window.__lenis : null;
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(el, { offset: -120, duration: 1.0, force: true });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) {
        const y = targetTop();
        if (lenis && typeof lenis.scrollTo === 'function') lenis.scrollTo(y, { immediate: true, force: true });
        window.scrollTo(0, y);
      }
    }, 1200);
  }

  // Form Edit Foto dirender di bawah semua tabel kategori — tanpa ini,
  // klik Edit tampak "tidak terjadi apa-apa" karena formnya muncul jauh
  // di bawah layar. Begitu form edit dibuka, gulir halaman ke formnya.
  useEffect(() => {
    if (!editingPhoto) return;
    const t = setTimeout(() => {
      scrollToEdit(document.getElementById('edit-foto-form'));
    }, 80);
    return () => clearTimeout(t);
  }, [editingPhoto]);

  // Sama untuk edit Langkah & Syarat PPDB (form inline di dalam daftar —
  // tetap digulir supaya baris yang diedit selalu terlihat penuh,
  // terutama bila daftarnya panjang dan barisnya di bawah lipatan).
  useEffect(() => {
    if (!editingStep) return;
    const t = setTimeout(() => {
      scrollToEdit(document.getElementById(`edit-step-${editingStep.id}`));
    }, 80);
    return () => clearTimeout(t);
  }, [editingStep]);

  useEffect(() => {
    if (!editingReq) return;
    const t = setTimeout(() => {
      scrollToEdit(document.getElementById(`edit-req-${editingReq.id}`));
    }, 80);
    return () => clearTimeout(t);
  }, [editingReq]);

  async function loadAll() {
    const sb = createBrowserSupabase();
    if (!sb) return;
    setLoading(true);
    const [s, p, ph, mj, st, rq, rg] = await Promise.all([
      sb.from('settings').select('*').eq('id', 1).single(),
      sb.from('ppdb_info').select('*').eq('id', 1).single(),
      sb.from('photos').select('*').order('sort_order'),
      sb.from('majors').select('*').order('sort_order'),
      sb.from('ppdb_steps').select('*').order('sort_order'),
      sb.from('ppdb_requirements').select('*').order('sort_order'),
      sb.from('ppdb_registrations').select('*').order('created_at', { ascending: false }).limit(50),
    ]);
    if (s.data) setSettings({ ...SETTINGS_DEFAULTS, ...s.data });
    else if (s.error) setErr('Gagal memuat pengaturan: ' + s.error.message + migrationHint(s.error));
    if (p.data) setPpdb({ ...PPDB_DEFAULTS, ...p.data });
    else if (p.error) setErr('Gagal memuat info PPDB: ' + p.error.message);
    if (ph.data) setPhotos(ph.data);
    if (mj.data) {
      setMajors(mj.data);
      setMajorForms(mj.data.map((m) => {
        const d = MAJOR_FIELD_DEFAULTS[m.code] || {};
        // Field teks baru yang masih kosong di DB diisi nilai bawaan
        // supaya form tidak tampil kosong sebelum migrasi teks dijalankan.
        const filled = { ...m };
        for (const k of ['subtitle', 'photo_alt', 'pathway_tag', 'pathway_text', 'gallery_title', 'gallery_intro', 'gallery_card_text']) {
          if (filled[k] == null || filled[k] === '') filled[k] = d[k] || '';
        }
        if (!filled.subtitle) filled.subtitle = m.description || '';
        return { ...filled, learned_text: (m.learned || []).join('\n') };
      }));
    }
    if (st.data) setSteps(st.data);
    if (rq.data) setReqs(rq.data);
    if (rg.data) setRegs(rg.data);
    setLoading(false);
  }

  // Minta Next.js menyegarkan halaman publik supaya perubahan langsung tampil.
  async function revalidateSite() {
    try { await fetch('/api/revalidate', { method: 'POST' }); } catch { /* abaikan */ }
  }

  function clearNotice() { setErr(''); setMsg(''); }

  // Simpan baris dengan kolom-kolom baru; bila migrasi teks belum
  // dijalankan, Supabase menolak kolom yang tidak ada — simpan ulang
  // hanya dengan field lama (core) supaya perubahan inti tetap tersimpan,
  // dan laporkan bahwa field baru menunggu migrasi.
  // Mengembalikan { error, partial }.
  async function saveWithFallback(table, payload, corePayload, match) {
    const sb = createBrowserSupabase();
    const r1 = await sb.from(table).update(payload).match(match);
    if (!r1.error) return { error: null, partial: false };
    if (/column|does not exist|schema cache/i.test(r1.error.message || '')) {
      const r2 = await sb.from(table).update(corePayload).match(match);
      if (!r2.error) return { error: null, partial: true };
      return { error: r2.error, partial: false };
    }
    return { error: r1.error, partial: false };
  }

  const PARTIAL_WARN = ' Sebagian tersimpan — field teks baru belum tersimpan karena migrasi supabase/migration-admin-teks.sql belum dijalankan di SQL Editor Supabase.';

  // --- Validasi sebelum simpan (bukan sesudah gagal di server) ---
  function isValidImageUrl(v) {
    if (!v) return true; // kosong = pakai bawaan / wajib diisi ditangani pemanggil
    return v.startsWith('/') || v.startsWith('http://') || v.startsWith('https://');
  }
  function isValidWa(v) {
    return /^\d{9,15}$/.test((v || '').replace(/[\s+]/g, ''));
  }
  function isValidEmail(v) {
    return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  function isValidImageFile(file) {
    if (!file) return 'Pilih dulu file gambar.';
    if (!file.type.startsWith('image/')) return 'File harus berupa gambar (JPG/PNG/WebP).';
    if (file.size > 8 * 1024 * 1024) return 'Ukuran file maksimal 8 MB.';
    return null;
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(okMsg || '✓ Disalin ke clipboard.');
    } catch {
      // Fallback bila clipboard API diblokir (iframe / HTTP).
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); setMsg(okMsg || '✓ Disalin ke clipboard.'); }
      catch { setErr('Gagal menyalin — salin manual dari layar.'); }
      document.body.removeChild(ta);
    }
  }

  // --- Preview file foto (URL.createObjectURL disimpan di state, bukan
  // dibuat ulang tiap render — sebelumnya dibuat di JSX sehingga bocor) ---
  function setAddFileWithPreview(file) {
    if (addPreview) URL.revokeObjectURL(addPreview);
    setAddFile(file);
    setAddPreview(file ? URL.createObjectURL(file) : null);
  }
  function setEditFileWithPreview(file) {
    if (editPreview) URL.revokeObjectURL(editPreview);
    setEditFile(file);
    setEditPreview(file ? URL.createObjectURL(file) : null);
  }
  function clearEditFile() {
    if (editPreview) URL.revokeObjectURL(editPreview);
    setEditFile(null);
    setEditPreview(null);
    if (editFileRef.current) editFileRef.current.value = '';
  }

  // --- Pendaftar PPDB: ubah status & salin ringkasan ---
  async function updateRegStatus(id, status) {
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_registrations').update({ status }).eq('id', id);
    if (error) { setErr('Gagal mengubah status: ' + error.message); return; }
    setRegs((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    setMsg('✓ Status pendaftar diperbarui.');
  }
  function copyReg(r) {
    const date = r.created_at ? new Date(r.created_at).toLocaleDateString('id-ID') : '-';
    copyText(
      `PPDB SMK Jayanegara — ${r.name} (${r.major_code})\nAsal: ${r.origin_school}\nTanggal: ${date}\nStatus: ${r.status}\nPesan: ${r.message || '-'}`,
      `✓ Data ${r.name} disalin ke clipboard.`,
    );
  }

  // Upload satu file gambar ke Storage bucket "photos", kembalikan URL publiknya.
  async function uploadToStorage(file, prefix = 'upload') {
    const sb = createBrowserSupabase();
    const safeName = (file.name || 'foto').replace(/[^a-zA-Z0-9._-]/g, '_');
    const ext = (safeName.split('.').pop() || 'jpg').toLowerCase();
    const path = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) throw error;
    const { data } = sb.storage.from(PHOTO_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  // Ambil path file di bucket dari URL publik Supabase Storage (null bila bukan dari bucket).
  function storagePathFromUrl(url) {
    if (!url || typeof url !== 'string') return null;
    const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
    const i = url.indexOf(marker);
    if (i === -1) return null;
    return url.slice(i + marker.length);
  }

  // Hapus file dari Storage — best effort, kegagalan tidak menggagalkan hapus baris DB.
  async function deleteStorageFileBestEffort(url) {
    const path = storagePathFromUrl(url);
    if (!path) return;
    try {
      const sb = createBrowserSupabase();
      await sb.storage.from(PHOTO_BUCKET).remove([path]);
    } catch { /* abaikan */ }
  }

  async function login(e) {
    e.preventDefault();
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) setErr('Login gagal: ' + error.message);
    else setMsg('✓ Login berhasil. Selamat datang, ' + email);
  }

  async function logout() {
    const sb = createBrowserSupabase();
    await sb.auth.signOut();
    setUser(null);
  }

  async function saveSettings(e) {
    e.preventDefault();
    clearNotice();
    if (!settings.school_name?.trim()) { setErr('Nama sekolah wajib diisi.'); return; }
    if (!isValidWa(settings.whatsapp_number)) { setErr('Nomor WhatsApp tidak valid — isi hanya angka, contoh: 628970005757.'); return; }
    if (!isValidEmail(settings.email)) { setErr('Format email tidak valid.'); return; }
    if (!isValidImageUrl(settings.hero_photo_url)) { setErr('URL foto hero tidak valid — harus diawali / atau https://'); return; }
    const year = Number(settings.established_year);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) { setErr('Tahun berdiri harus angka 1900–2100.'); return; }
    const core = {
      school_name: settings.school_name.trim(),
      slogan: settings.slogan,
      tagline: settings.tagline,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      whatsapp_number: (settings.whatsapp_number || '').replace(/[\s+]/g, ''),
      hero_photo_url: settings.hero_photo_url,
      established_year: year,
      accreditation: settings.accreditation,
      updated_at: new Date().toISOString(),
    };
    const payload = {
      ...core,
      hero_eyebrow: settings.hero_eyebrow,
      hero_intro: settings.hero_intro,
      hero_note1: settings.hero_note1,
      hero_note2: settings.hero_note2,
    };
    const { error, partial } = await saveWithFallback('settings', payload, core, { id: 1 });
    if (error) setErr('Gagal menyimpan: ' + error.message + migrationHint(error));
    else {
      setMsg('✓ Info umum & hero tersimpan — website sudah diperbarui.' + (partial ? PARTIAL_WARN : ''));
      await revalidateSite();
    }
  }

  async function uploadHeroPhoto() {
    const fileErr = isValidImageFile(heroFile);
    if (fileErr) { setErr(fileErr); return; }
    clearNotice();
    setHeroUploading(true);
    try {
      setMsg('⏳ Langkah 1/2: mengupload foto hero…');
      const url = await uploadToStorage(heroFile, 'hero');
      setSettings((s) => ({ ...s, hero_photo_url: url }));
      setMsg('✓ Foto hero terupload. Klik “Simpan Perubahan” di bawah supaya tersimpan & tampil di website.');
      setHeroFile(null);
      if (heroFileRef.current) heroFileRef.current.value = '';
    } catch (e) {
      setErr('Gagal mengupload foto hero: ' + (e?.message || e));
    } finally {
      setHeroUploading(false);
    }
  }

  async function saveContent(e) {
    e.preventDefault();
    clearNotice();
    const core = {
      statement_title1: settings.statement_title1,
      statement_title2: settings.statement_title2,
      statement_text: settings.statement_text,
      statement_note: settings.statement_note,
      quote_text: settings.quote_text,
      quote_cite: settings.quote_cite,
      updated_at: new Date().toISOString(),
    };
    const payload = {
      ...core,
      campus_title: settings.campus_title,
      campus_intro: settings.campus_intro,
      jurusan_title: settings.jurusan_title,
      jurusan_intro: settings.jurusan_intro,
      galeri_title: settings.galeri_title,
      galeri_intro: settings.galeri_intro,
      stats_title: settings.stats_title,
      life_title: settings.life_title,
      life_intro: settings.life_intro,
      ppdb_section_title: settings.ppdb_section_title,
      cta_title: settings.cta_title,
      cta_text: settings.cta_text,
    };
    const { error, partial } = await saveWithFallback('settings', payload, core, { id: 1 });
    if (error) setErr('Gagal menyimpan konten: ' + error.message + migrationHint(error));
    else {
      setMsg('✓ Konten & kata-kata tersimpan — website sudah diperbarui.' + (partial ? PARTIAL_WARN : ''));
      await revalidateSite();
    }
  }

  async function saveStats(e) {
    e.preventDefault();
    clearNotice();
    const grad = Number(settings.stat_graduates);
    if (!Number.isFinite(grad) || grad < 0 || grad > 100) { setErr('Persentase lulusan harus angka 0–100.'); return; }
    const core = {
      stat_students: Number(settings.stat_students) || 0,
      stat_graduates: grad,
      stat_partners: Number(settings.stat_partners) || 0,
      stat_teachers: Number(settings.stat_teachers) || 0,
      school_hours: settings.school_hours,
      updated_at: new Date().toISOString(),
    };
    const payload = {
      ...core,
      stat_label1: settings.stat_label1,
      stat_label2: settings.stat_label2,
      stat_label3: settings.stat_label3,
      stat_label4: settings.stat_label4,
    };
    const { error, partial } = await saveWithFallback('settings', payload, core, { id: 1 });
    if (error) setErr('Gagal menyimpan statistik: ' + error.message + migrationHint(error));
    else {
      setMsg('✓ Statistik & jam sekolah tersimpan — website sudah diperbarui.' + (partial ? PARTIAL_WARN : ''));
      await revalidateSite();
    }
  }

  async function savePpdb(e) {
    e.preventDefault();
    clearNotice();
    const quota = Number(ppdb.quota);
    if (!Number.isInteger(quota) || quota < 0) { setErr('Kuota harus angka 0 atau lebih.'); return; }
    const core = {
      title: ppdb.title, wave_name: ppdb.wave_name, wave_period: ppdb.wave_period,
      quota, open_house_date: ppdb.open_house_date,
      open_house_note: ppdb.open_house_note, announcement_via: ppdb.announcement_via,
      is_open: ppdb.is_open, updated_at: new Date().toISOString(),
    };
    const payload = {
      ...core,
      wave_period_long: ppdb.wave_period_long,
      open_house_long: ppdb.open_house_long,
      page_title: ppdb.page_title,
      page_intro: ppdb.page_intro,
      cta_title: ppdb.cta_title,
      cta_text: ppdb.cta_text,
      scholarship_note: ppdb.scholarship_note,
      form_title: ppdb.form_title,
    };
    const { error, partial } = await saveWithFallback('ppdb_info', payload, core, { id: 1 });
    if (error) setErr('Gagal menyimpan PPDB: ' + error.message);
    else {
      setMsg('✓ Informasi PPDB tersimpan — website sudah diperbarui.' + (partial ? PARTIAL_WARN : ''));
      await revalidateSite();
    }
  }

  // ---------- Foto Sekolah ----------
  async function addPhoto(e) {
    e.preventDefault();
    clearNotice();
    if (!newPhoto.title.trim()) { setErr('Judul foto wajib diisi.'); return; }
    if (addFile) {
      const fileErr = isValidImageFile(addFile);
      if (fileErr) { setErr(fileErr); return; }
    }
    const urlTyped = newPhoto.image_url.trim();
    if (!addFile && !isValidImageUrl(urlTyped)) { setErr('URL foto tidak valid — harus diawali / atau https://'); return; }
    setAddUploading(true);
    try {
      let imageUrl = urlTyped;
      if (addFile) {
        setMsg('⏳ Langkah 1/2: mengupload foto…');
        imageUrl = await uploadToStorage(addFile, newPhoto.category);
      }
      if (!imageUrl) { setErr('Pilih file foto untuk diupload atau isi URL foto.'); return; }
      setMsg('⏳ Langkah 2/2: menyimpan foto…');
      const sb = createBrowserSupabase();
      const inCat = photos.filter((p) => p.category === newPhoto.category).length;
      const coreRow = {
        title: newPhoto.title.trim(),
        caption: newPhoto.caption.trim(),
        category: newPhoto.category,
        image_url: imageUrl,
        sort_order: Number(newPhoto.sort_order) || inCat + 1,
      };
      const fullRow = { ...coreRow, image_alt: (newPhoto.image_alt || '').trim() };
      let { error } = await sb.from('photos').insert([fullRow]);
      let partial = false;
      if (error && /column|does not exist|schema cache/i.test(error.message || '')) {
        ({ error } = await sb.from('photos').insert([coreRow]));
        partial = !error;
      }
      if (error) throw error;
      setMsg('✓ Foto ditambahkan — website sudah diperbarui.' + (partial ? PARTIAL_WARN : ''));
      setNewPhoto({ title: '', caption: '', category: 'showcase', image_url: '/images/sekolah.jpg', sort_order: '', image_alt: '' });
      setAddFileWithPreview(null);
      if (addFileRef.current) addFileRef.current.value = '';
      await revalidateSite();
      loadAll();
    } catch (err2) {
      setErr('Gagal menambah foto: ' + (err2?.message || err2) + migrationHint(err2));
    } finally {
      setAddUploading(false);
    }
  }

  async function savePhotoEdit(e) {
    e.preventDefault();
    clearNotice();
    if (!editingPhoto || !editingPhoto.title.trim()) { setErr('Judul foto wajib diisi.'); return; }
    if (editFile) {
      const fileErr = isValidImageFile(editFile);
      if (fileErr) { setErr(fileErr); return; }
    }
    if (!editFile && !isValidImageUrl(editingPhoto.image_url.trim())) { setErr('URL foto tidak valid — harus diawali / atau https://'); return; }
    setEditUploading(true);
    try {
      let imageUrl = editingPhoto.image_url.trim();
      if (editFile) {
        setMsg('⏳ Langkah 1/2: mengupload foto pengganti…');
        const newUrl = await uploadToStorage(editFile, editingPhoto.category);
        await deleteStorageFileBestEffort(editingPhoto.image_url);
        imageUrl = newUrl;
      }
      setMsg('⏳ Langkah 2/2: menyimpan perubahan foto…');
      const core = {
        title: editingPhoto.title.trim(),
        caption: (editingPhoto.caption || '').trim(),
        category: editingPhoto.category,
        image_url: imageUrl,
        sort_order: Number(editingPhoto.sort_order) || 0,
      };
      const payload = {
        ...core,
        title_html: (editingPhoto.title_html || '').trim(),
        side_chip: (editingPhoto.side_chip || '').trim(),
        side_desc: (editingPhoto.side_desc || '').trim(),
        spec: (editingPhoto.spec || '').trim(),
        spec_label: (editingPhoto.spec_label || '').trim(),
        label: (editingPhoto.label || '').trim(),
        image_alt: (editingPhoto.image_alt || '').trim(),
      };
      const { error, partial } = await saveWithFallback('photos', payload, core, { id: editingPhoto.id });
      if (error) throw error;
      setMsg('✓ Foto diperbarui — website sudah diperbarui.' + (partial ? PARTIAL_WARN : ''));
      setEditingPhoto(null);
      clearEditFile();
      await revalidateSite();
      loadAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err2) {
      setErr('Gagal menyimpan foto: ' + (err2?.message || err2));
    } finally {
      setEditUploading(false);
    }
  }

  async function deletePhoto(photo) {
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('photos').delete().eq('id', photo.id);
    if (error) { setErr('Gagal menghapus: ' + error.message); return; }
    await deleteStorageFileBestEffort(photo.image_url);
    setMsg('✓ Foto dihapus — website sudah diperbarui.');
    await revalidateSite();
    loadAll();
  }

  // ---------- Jurusan ----------
  function setMajorField(id, field, value) {
    setMajorForms((forms) => forms.map((f) => (f.id === id ? { ...f, [field]: value } : f)));
  }

  async function uploadMajorCover(majorId, file) {
    const fileErr = isValidImageFile(file);
    if (fileErr) { setErr(fileErr); return; }
    clearNotice();
    setMajorUploading((u) => ({ ...u, [majorId]: true }));
    try {
      setMsg('⏳ Mengupload foto sampul…');
      const url = await uploadToStorage(file, 'majors');
      setMajorField(majorId, 'cover_photo_url', url);
      setMajorCoverFile((m) => ({ ...m, [majorId]: null }));
      setCoverInputKey((k) => ({ ...k, [majorId]: (k[majorId] || 0) + 1 }));
      setMsg('✓ Foto sampul terupload. Klik “Simpan Jurusan” supaya tersimpan & tampil di website.');
    } catch (err2) {
      setErr('Gagal mengupload foto sampul: ' + (err2?.message || err2));
    } finally {
      setMajorUploading((u) => ({ ...u, [majorId]: false }));
    }
  }

  async function saveMajor(form) {
    clearNotice();
    if (!form.name.trim()) { setErr('Nama jurusan wajib diisi.'); return; }
    if (!isValidImageUrl(form.cover_photo_url)) { setErr(`URL foto sampul ${form.code} tidak valid — harus diawali / atau https://`); return; }
    const learned = (form.learned_text || '')
      .split('\n').map((s) => s.trim()).filter(Boolean);
    const core = {
      name: form.name.trim(),
      description: form.description || '',
      prospects: form.prospects || '',
      cover_photo_url: form.cover_photo_url || '',
      learned,
    };
    const payload = {
      ...core,
      // Subtitle disimpan juga ke description supaya keduanya tidak
      // berpisah: yang tampil di bawah nama jurusan adalah subtitle.
      subtitle: (form.subtitle || '').trim() || core.description,
      description: (form.subtitle || '').trim() || core.description,
      photo_alt: (form.photo_alt || '').trim(),
      pathway_tag: (form.pathway_tag || '').trim(),
      pathway_text: (form.pathway_text || '').trim(),
      gallery_title: (form.gallery_title || '').trim(),
      gallery_intro: (form.gallery_intro || '').trim(),
      gallery_card_text: (form.gallery_card_text || '').trim(),
    };
    const { error, partial } = await saveWithFallback('majors', payload, core, { id: form.id });
    if (error) { setErr('Gagal menyimpan jurusan: ' + error.message + migrationHint(error)); return; }
    setMsg(`✓ Jurusan ${form.code} tersimpan — website sudah diperbarui.` + (partial ? PARTIAL_WARN : ''));
    await revalidateSite();
    loadAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- PPDB: langkah & syarat (edit inline) ----------
  async function saveStep(e) {
    e.preventDefault();
    clearNotice();
    if (!editingStep || !editingStep.title.trim()) { setErr('Judul langkah wajib diisi.'); return; }
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_steps').update({
      title: editingStep.title.trim(),
      description: editingStep.description || '',
    }).eq('id', editingStep.id);
    if (error) { setErr('Gagal menyimpan langkah: ' + error.message); return; }
    setMsg('✓ Langkah diperbarui — website sudah diperbarui.');
    setEditingStep(null);
    await revalidateSite();
    loadAll();
  }

  async function addStep(e) {
    e.preventDefault();
    clearNotice();
    if (!newStep.title.trim()) { setErr('Judul langkah baru wajib diisi.'); return; }
    const sb = createBrowserSupabase();
    const maxNum = steps.reduce((m, s) => Math.max(m, s.step_number || 0), 0);
    const { error } = await sb.from('ppdb_steps').insert([{
      step_number: maxNum + 1,
      title: newStep.title.trim(),
      description: newStep.description || '',
      sort_order: steps.length + 1,
    }]);
    if (error) { setErr('Gagal menambah langkah: ' + error.message); return; }
    setMsg('✓ Langkah ditambahkan — website sudah diperbarui.');
    setNewStep({ title: '', description: '' });
    await revalidateSite();
    loadAll();
  }

  async function deleteStep(id, title) {
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_steps').delete().eq('id', id);
    if (error) { setErr('Gagal menghapus langkah: ' + error.message); return; }
    setMsg('✓ Langkah dihapus — website sudah diperbarui.');
    await revalidateSite();
    loadAll();
  }

  async function saveReq(e) {
    e.preventDefault();
    clearNotice();
    if (!editingReq || !editingReq.requirement.trim()) { setErr('Teks syarat wajib diisi.'); return; }
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_requirements').update({
      requirement: editingReq.requirement.trim(),
    }).eq('id', editingReq.id);
    if (error) { setErr('Gagal menyimpan syarat: ' + error.message); return; }
    setMsg('✓ Syarat diperbarui — website sudah diperbarui.');
    setEditingReq(null);
    await revalidateSite();
    loadAll();
  }

  async function addReq(e) {
    e.preventDefault();
    clearNotice();
    if (!newReq.trim()) { setErr('Teks syarat baru wajib diisi.'); return; }
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_requirements').insert([{
      requirement: newReq.trim(), sort_order: reqs.length + 1,
    }]);
    if (error) { setErr('Gagal menambah syarat: ' + error.message); return; }
    setMsg('✓ Syarat ditambahkan — website sudah diperbarui.');
    setNewReq('');
    await revalidateSite();
    loadAll();
  }

  async function deleteReq(id, text) {
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_requirements').delete().eq('id', id);
    if (error) { setErr('Gagal menghapus syarat: ' + error.message); return; }
    setMsg('✓ Syarat dihapus — website sudah diperbarui.');
    await revalidateSite();
    loadAll();
  }

  async function changePassword(e) {
    e.preventDefault();
    clearNotice();
    if (newPassword.length < 8) { setErr('Password baru minimal 8 karakter.'); return; }
    const sb = createBrowserSupabase();
    const { error } = await sb.auth.updateUser({ password: newPassword });
    if (error) setErr('Gagal ganti password: ' + error.message);
    else { setMsg('✓ Password berhasil diganti.'); setNewPassword(''); }
  }

  if (configured === false) {
    return (
      <main className="admin-wrap">
        <h1>Administrator</h1>
        <div className="notice warn">
          <b>Supabase belum dikonfigurasi.</b>
          <p>
            Panel admin butuh Supabase. Caranya: buat project di supabase.com, jalankan
            <code> supabase/schema.sql</code> lalu <code>supabase/seed.sql</code> di SQL Editor,
            buat akun admin di <b>Authentication → Users</b>, lalu isi{' '}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{' '}
            di Vercel (Environment Variables) atau <code>.env.local</code>. Website publik tetap
            tampil penuh tanpa Supabase — hanya panel admin yang menunggu konfigurasi ini.
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="admin-wrap" style={{ maxWidth: 480 }}>
        <h1>Administrator</h1>
        <p style={{ color: 'var(--muted)' }}>
          Login khusus admin SMK Jayanegara. Login diperiksa oleh Supabase Auth di server.
        </p>
        <form className="admin-card" onSubmit={login}>
          <div className="field">
            <label htmlFor="admin-email">Email admin</label>
            <input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@smkjayanegara.sch.id" required />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="btn" type="submit" style={{ width: '100%', justifyContent: 'center' }}>Masuk Panel Admin</button>
          {err && <p className="notice err" style={{ marginTop: 14 }}>{err}</p>}
          {msg && <p className="notice ok" style={{ marginTop: 14 }}>{msg}</p>}
        </form>
        <p className="form-note">
          Belum punya akun admin? Buat di Supabase Dashboard → Authentication → Users → Add user.
        </p>
      </main>
    );
  }

  return (
    <main className="admin-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>Panel Admin</h1>
          <p style={{ color: 'var(--muted)', margin: 0 }}>Masuk sebagai {user.email}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn ghost" href="/" target="_blank" rel="noopener noreferrer">Lihat Website ↗</a>
          <button className="btn ghost" type="button" onClick={logout}>Keluar</button>
        </div>
      </div>
      {msg && <p className="notice ok">{msg}</p>}
      {err && <p className="notice err">{err}</p>}
      {loading && <p>Memuat data…</p>}

      <div className="admin-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Ringkasan' && (
        <div className="admin-card">
          <h2>Ringkasan</h2>
          <div className={styles.quickLinks}>
            <a href="/" target="_blank" rel="noopener noreferrer">Beranda ↗</a>
            <a href="/ppdb" target="_blank" rel="noopener noreferrer">Halaman PPDB ↗</a>
            <a href="/galeri/dkv" target="_blank" rel="noopener noreferrer">Galeri DKV ↗</a>
            <a href="/galeri/tkr" target="_blank" rel="noopener noreferrer">Galeri TKR ↗</a>
          </div>
          <div className="ppdb-facts">
            <div className="ppdb-fact"><b>{photos.length}</b><span>foto di database</span></div>
            <div className="ppdb-fact"><b>{majors.length}</b><span>jurusan</span></div>
            <div className="ppdb-fact"><b>{ppdb?.quota ?? '—'}</b><span>kuota PPDB</span></div>
            <div className="ppdb-fact"><b>{regs.length}</b><span>pendaftar terbaru (maks. 50)</span></div>
            <div className="ppdb-fact"><b>{regs.filter((r) => r.major_code === 'DKV').length} DKV • {regs.filter((r) => r.major_code === 'TKR').length} TKR{regs.some((r) => r.major_code !== 'DKV' && r.major_code !== 'TKR') ? ` • ${regs.filter((r) => r.major_code !== 'DKV' && r.major_code !== 'TKR').length} lain` : ''}</b><span>pendaftar per jurusan</span></div>
            <div className="ppdb-fact"><b>{ppdb?.is_open ? 'Dibuka' : 'Ditutup'}</b><span>status pendaftaran {ppdb?.wave_name || ''}</span></div>
          </div>
          <h3 style={{ marginTop: 24 }}>Pendaftar PPDB Terbaru</h3>
          <p style={{ color: 'var(--muted)' }}>Ubah status pendaftar langsung di tabel (baru → dihubungi → diterima/ditolak). Tombol “Salin” menyalin ringkasan pendaftar untuk dibalas lewat WhatsApp — nomor WA pendaftar tidak disimpan formulir, jadi hubungi lewat pesan yang disalin ini.</p>
          <table className="admin-table">
            <thead><tr><th>Nama</th><th>Asal SMP/MTs</th><th>Jurusan</th><th>Status</th><th>Tanggal</th><th>Aksi</th></tr></thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td><td>{r.origin_school}</td><td>{r.major_code}</td>
                  <td>
                    <select value={r.status || 'baru'} onChange={(e) => updateRegStatus(r.id, e.target.value)} aria-label={`Status ${r.name}`}>
                      <option value="baru">baru</option>
                      <option value="dihubungi">dihubungi</option>
                      <option value="diterima">diterima</option>
                      <option value="ditolak">ditolak</option>
                    </select>
                  </td><td>{new Date(r.created_at).toLocaleDateString('id-ID')}</td>
                  <td><button className="btn btn-sm" type="button" onClick={() => copyReg(r)}>Salin</button></td>
                </tr>
              ))}
              {!regs.length && <tr><td colSpan={6}>Belum ada pendaftar.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Info Umum & Hero' && settings && (
        <form className="admin-card" onSubmit={saveSettings}>
          <h2>Info Umum &amp; Hero</h2>
          <div className="field"><label>Nama sekolah</label><input value={settings.school_name} onChange={(e) => setSettings({ ...settings, school_name: e.target.value })} /></div>
          <div className="field"><label>Slogan</label><input value={settings.slogan} onChange={(e) => setSettings({ ...settings, slogan: e.target.value })} /><p className="form-note" style={{ marginTop: 6 }}>Slogan tampil besar di hero beranda (kata pertama baris 1, sisanya baris 2). Contoh: HANDAL BERKARAKTER.</p></div>
          <div className="field"><label>Tagline</label><input value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} /></div>
          <h3 className={styles.subhead}>Teks Hero (Beranda)</h3>
          <div className="field"><label>Baris kecil di atas slogan (eyebrow)</label><input value={settings.hero_eyebrow || ''} onChange={(e) => setSettings({ ...settings, hero_eyebrow: e.target.value })} placeholder="SMK Jayanegara — Sekolah Kejuruan Mojokerto" /></div>
          <div className="field"><label>Paragraf pengantar di bawah slogan</label><textarea value={settings.hero_intro || ''} onChange={(e) => setSettings({ ...settings, hero_intro: e.target.value })} rows={3} /><p className="form-note" style={{ marginTop: 6 }}>Boleh pakai &lt;b&gt;…&lt;/b&gt; untuk tebal. Kata “Berkarakter” otomatis ber-gradasi orange bila ditulis &lt;b class="grad-t"&gt;Berkarakter&lt;/b&gt;.</p></div>
          <div className="field"><label>Catatan slogan — baris 1</label><input value={settings.hero_note1 || ''} onChange={(e) => setSettings({ ...settings, hero_note1: e.target.value })} /></div>
          <div className="field"><label>Catatan slogan — baris 2</label><input value={settings.hero_note2 || ''} onChange={(e) => setSettings({ ...settings, hero_note2: e.target.value })} /></div>
          <h3 className={styles.subhead}>Kontak</h3>
          <div className="field"><label>Alamat</label><input value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} /></div>
          <div className="field"><label>Telepon</label><input value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
          <div className="field"><label>Email</label><input value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} /></div>
          <div className="field"><label>Nomor WhatsApp PPDB</label><input value={settings.whatsapp_number || ''} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} /></div>
          <div className="field">
            <label>Foto hero</label>
            {settings.hero_photo_url ? (
              <p style={{ margin: '0 0 8px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={settings.hero_photo_url} alt="Foto hero saat ini" style={{ width: 220, height: 120, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
              </p>
            ) : null}
            <input value={settings.hero_photo_url || ''} onChange={(e) => setSettings({ ...settings, hero_photo_url: e.target.value })} placeholder="URL foto hero, atau upload file di bawah" />
          </div>
          <div className="field">
            <label>Ganti foto hero dengan upload file</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <input ref={heroFileRef} type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} />
              <button className="btn btn-sm" type="button" onClick={uploadHeroPhoto} disabled={heroUploading || !heroFile}>
                {heroUploading ? '⏳ Mengupload…' : '⬆ Upload Foto Hero'}
              </button>
            </div>
            {heroFile && <p className="form-note" style={{ margin: '6px 0 0' }}>Dipilih: <b>{heroFile.name}</b> ({Math.round(heroFile.size / 1024)} KB) — klik “Upload Foto Hero”, lalu “Simpan Perubahan” di bawah.</p>}
            <p className="form-note" style={{ marginTop: 6 }}>Setelah upload, klik “Simpan Perubahan” di bawah supaya foto hero tersimpan &amp; tampil di website.</p>
          </div>
          <div className="field"><label>Tahun berdiri</label><input type="number" value={settings.established_year} onChange={(e) => setSettings({ ...settings, established_year: e.target.value })} /></div>
          <div className="field"><label>Akreditasi</label><input value={settings.accreditation || ''} onChange={(e) => setSettings({ ...settings, accreditation: e.target.value })} /></div>
          <div className={styles.saveBar}>
            <button className="btn" type="submit">✓ Simpan Perubahan</button>
            <span>Logo header sudah pasti (SVG resmi) — tidak bisa diganti dari sini.</span>
          </div>
        </form>
      )}

      {tab === 'Konten & Kata-kata' && settings && (
        <form className="admin-card" onSubmit={saveContent}>
          <h2>Konten &amp; Kata-kata</h2>
          <p style={{ color: 'var(--muted)' }}>
            Semua teks utama website bisa diedit di sini. Kata “Praktik” di judul statement
            dan kata “portofolio” di kutipan otomatis tampil ber-gradasi orange seperti
            website awal — cukup ketik kata-katanya seperti biasa. Untuk judul yang
            tampil beberapa baris, isi satu baris per baris (tekan Enter untuk baris baru).
          </p>
          <h3 className={styles.subhead}>Tentang &amp; Testimoni</h3>
          <div className="field"><label>Judul statement — baris 1</label><input value={settings.statement_title1 || ''} onChange={(e) => setSettings({ ...settings, statement_title1: e.target.value })} /></div>
          <div className="field"><label>Judul statement — baris 2</label><input value={settings.statement_title2 || ''} onChange={(e) => setSettings({ ...settings, statement_title2: e.target.value })} /></div>
          <div className="field"><label>Isi statement (paragraf filosofi)</label><textarea value={settings.statement_text || ''} onChange={(e) => setSettings({ ...settings, statement_text: e.target.value })} rows={4} /></div>
          <div className="field"><label>Catatan kecil di bawah statement</label><input value={settings.statement_note || ''} onChange={(e) => setSettings({ ...settings, statement_note: e.target.value })} /></div>
          <div className="field"><label>Kutipan / testimoni</label><textarea value={settings.quote_text || ''} onChange={(e) => setSettings({ ...settings, quote_text: e.target.value })} rows={3} /></div>
          <div className="field"><label>Sumber kutipan</label><input value={settings.quote_cite || ''} onChange={(e) => setSettings({ ...settings, quote_cite: e.target.value })} /></div>
          <h3 className={styles.subhead}>Judul &amp; Intro Tiap Section (Beranda)</h3>
          <div className="field"><label>Judul section Kampus <span className={styles.usedIn}>Beranda — Kampus</span></label><textarea value={settings.campus_title || ''} onChange={(e) => setSettings({ ...settings, campus_title: e.target.value })} rows={2} /></div>
          <div className="field"><label>Intro section Kampus</label><textarea value={settings.campus_intro || ''} onChange={(e) => setSettings({ ...settings, campus_intro: e.target.value })} rows={2} /></div>
          <div className="field"><label>Judul section Jurusan <span className={styles.usedIn}>Beranda — Jurusan</span></label><textarea value={settings.jurusan_title || ''} onChange={(e) => setSettings({ ...settings, jurusan_title: e.target.value })} rows={3} /></div>
          <div className="field"><label>Intro section Jurusan</label><textarea value={settings.jurusan_intro || ''} onChange={(e) => setSettings({ ...settings, jurusan_intro: e.target.value })} rows={2} /></div>
          <div className="field"><label>Judul section Galeri Jurusan <span className={styles.usedIn}>Beranda — Galeri Jurusan</span></label><textarea value={settings.galeri_title || ''} onChange={(e) => setSettings({ ...settings, galeri_title: e.target.value })} rows={3} /></div>
          <div className="field"><label>Intro section Galeri Jurusan</label><textarea value={settings.galeri_intro || ''} onChange={(e) => setSettings({ ...settings, galeri_intro: e.target.value })} rows={3} /></div>
          <div className="field"><label>Judul section Statistik <span className={styles.usedIn}>Beranda — Statistik</span></label><input value={settings.stats_title || ''} onChange={(e) => setSettings({ ...settings, stats_title: e.target.value })} /><p className="form-note" style={{ marginTop: 6 }}>Kata “Angka” otomatis ber-gradasi orange.</p></div>
          <div className="field"><label>Judul section Kehidupan <span className={styles.usedIn}>Beranda — Kehidupan</span></label><textarea value={settings.life_title || ''} onChange={(e) => setSettings({ ...settings, life_title: e.target.value })} rows={2} /></div>
          <div className="field"><label>Intro section Kehidupan</label><textarea value={settings.life_intro || ''} onChange={(e) => setSettings({ ...settings, life_intro: e.target.value })} rows={2} /></div>
          <div className="field"><label>Judul section PPDB <span className={styles.usedIn}>Beranda — PPDB</span></label><textarea value={settings.ppdb_section_title || ''} onChange={(e) => setSettings({ ...settings, ppdb_section_title: e.target.value })} rows={2} /></div>
          <h3 className={styles.subhead}>Ajakan Daftar (CTA, paling bawah beranda)</h3>
          <div className="field"><label>Judul CTA</label><textarea value={settings.cta_title || ''} onChange={(e) => setSettings({ ...settings, cta_title: e.target.value })} rows={2} /></div>
          <div className="field"><label>Teks CTA (setelah “Datang ke Open House — …”)</label><textarea value={settings.cta_text || ''} onChange={(e) => setSettings({ ...settings, cta_text: e.target.value })} rows={2} /></div>
          <div className={styles.saveBar}>
            <button className="btn" type="submit">✓ Simpan Konten</button>
            <span>Perubahan langsung tampil di website setelah disimpan.</span>
          </div>
        </form>
      )}

      {tab === 'Foto Sekolah' && (
        <div className="admin-card">
          <h2>Foto Sekolah</h2>
          <p style={{ color: 'var(--muted)' }}>
            Upload file foto langsung dari perangkat — foto tersimpan di Supabase Storage
            dan otomatis tampil di website setelah disimpan. Bisa juga tetap pakai URL
            atau pilih foto bawaan dari daftar.
          </p>
          <form onSubmit={addPhoto} style={{ display: 'grid', gap: 10, marginBottom: 8, border: '1px solid var(--line)', borderRadius: 16, padding: 18, background: 'var(--bg)' }}>
            <h3 style={{ margin: 0 }}>+ Tambah Foto Baru</h3>
            <div className="field" style={{ margin: 0 }}><label>Judul foto *</label><input value={newPhoto.title} onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })} placeholder="Contoh: Gedung Utama" /></div>
            <div className="field" style={{ margin: 0 }}><label>Caption (opsional)</label><input value={newPhoto.caption} onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })} placeholder="Keterangan singkat foto" /></div>
            <div className="field" style={{ margin: 0 }}><label>Kategori</label>
              <select value={newPhoto.category} onChange={(e) => setNewPhoto({ ...newPhoto, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            </div>
            <div className="field" style={{ margin: 0 }}><label>Urutan tampil (kosongkan = paling akhir di kategori ini)</label><input type="number" min="1" value={newPhoto.sort_order} onChange={(e) => setNewPhoto({ ...newPhoto, sort_order: e.target.value })} placeholder="Otomatis" /></div>
            <div className="field" style={{ margin: 0 }}>
              <label>Upload file foto (disarankan)</label>
              <input ref={addFileRef} type="file" accept="image/*" onChange={(e) => setAddFileWithPreview(e.target.files?.[0] || null)} />
              {addFile && <p className="form-note" style={{ margin: '6px 0 0' }}>Dipilih: <b>{addFile.name}</b> ({Math.round(addFile.size / 1024)} KB)</p>}
              {addPreview && (
                <p style={{ margin: '8px 0 0' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={addPreview} alt="Preview foto baru" style={{ width: 220, height: 120, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
                  <small style={{ color: 'var(--muted)' }}>Preview file baru — pastikan fotonya benar sebelum disimpan.</small>
                </p>
              )}
            </div>
            <div className="field" style={{ margin: 0 }}><label>atau URL foto / pilih foto bawaan</label>
              <input list="local-photos" value={newPhoto.image_url} onChange={(e) => setNewPhoto({ ...newPhoto, image_url: e.target.value })} placeholder="/images/… atau https://…" />
              <datalist id="local-photos">
                {LOCAL_PHOTOS.map((u) => <option key={u} value={u} />)}
              </datalist>
            </div>
            <div className="field" style={{ margin: 0 }}><label>Teks alt foto (opsional, untuk aksesibilitas)</label><input value={newPhoto.image_alt || ''} onChange={(e) => setNewPhoto({ ...newPhoto, image_alt: e.target.value })} placeholder="Contoh: Siswa DKV praktik ilustrasi digital" /></div>
            <button className="btn" type="submit" disabled={addUploading}>{addUploading ? '⏳ Mengupload & menyimpan…' : '+ Tambah Foto'}</button>
          </form>

          {CATEGORIES.map((cat) => {
            const list = photos.filter((p) => p.category === cat.key);
            return (
              <div key={cat.key} style={{ marginTop: 26 }}>
                <h3 style={{ margin: '0 0 4px' }}>{cat.label} <span style={{ color: 'var(--muted)', fontWeight: 500, fontSize: 14 }}>({list.length} foto)</span></h3>
                {!list.length && <p style={{ color: 'var(--muted)' }}>Belum ada foto di kategori ini.</p>}
                {list.length > 0 && (
                  <table className="admin-table">
                    <thead><tr><th>Foto</th><th>Judul</th><th>Urutan</th><th>Aksi</th></tr></thead>
                    <tbody>
                      {list.map((p) => (
                        <tr key={p.id}>
                          <td>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.image_url} alt={p.title} />
                          </td>
                          <td>
                            {p.title}
                            <br /><small style={{ color: 'var(--muted)' }}>{p.image_url}</small>
                            <br /><span className={styles.usedIn}>Dipakai di: {USED_IN[p.category] || '—'}</span>
                            {p.caption ? <><br /><small style={{ color: 'var(--muted)' }}>{p.caption}</small></> : null}
                          </td>
                          <td>{p.sort_order}</td>
                          <td>
                            <div className="row-actions">
                              <button className="btn btn-sm" type="button" onClick={() => { setEditingPhoto({ ...p }); clearEditFile(); clearNotice(); }}>Edit</button>
                              <button className="btn btn-sm btn-danger" type="button" onClick={() => armOrDelete(`photo:${p.id}`, () => deletePhoto(p))}>{armingDelete === `photo:${p.id}` ? 'Yakin hapus?' : 'Hapus'}</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            );
          })}

          {(() => {
            const other = photos.filter((p) => !CATEGORIES.some((c) => c.key === p.category));
            if (!other.length) return null;
            return (
              <div style={{ marginTop: 26 }}>
                <h3 style={{ margin: '0 0 4px' }}>Lainnya <span style={{ color: 'var(--muted)', fontWeight: 500, fontSize: 14 }}>({other.length} foto — tidak tampil di website)</span></h3>
                <p style={{ color: 'var(--muted)' }}>Foto-foto ini berkategori lama (mis. “hero”) yang tidak dipakai halaman mana pun. Edit lalu pindah ke kategori di atas, atau hapus.</p>
                <table className="admin-table">
                  <thead><tr><th>Foto</th><th>Judul</th><th>Urutan</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {other.map((p) => (
                      <tr key={p.id}>
                        <td>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.image_url} alt={p.title} />
                        </td>
                        <td>
                          {p.title}
                          <br /><small style={{ color: 'var(--muted)' }}>{p.image_url} • kategori: {p.category}</small>
                        </td>
                        <td>{p.sort_order}</td>
                        <td>
                          <div className="row-actions">
                            <button className="btn btn-sm" type="button" onClick={() => { setEditingPhoto({ ...p }); clearEditFile(); clearNotice(); }}>Edit</button>
                            <button className="btn btn-sm btn-danger" type="button" onClick={() => armOrDelete(`photo:${p.id}`, () => deletePhoto(p))}>{armingDelete === `photo:${p.id}` ? 'Yakin hapus?' : 'Hapus'}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}

          {editingPhoto && (
            <form id="edit-foto-form" onSubmit={savePhotoEdit} style={{ marginTop: 28, border: '1.5px solid var(--orange)', borderRadius: 16, padding: 18, background: '#FFF8F1', scrollMarginTop: 120 }}>
              <h3 style={{ marginTop: 0 }}>Edit Foto — {editingPhoto.title}</h3>
              <p style={{ color: 'var(--muted)', marginTop: 0 }}>
                <span className={styles.usedIn}>Dipakai di: {USED_IN[editingPhoto.category] || 'tidak tampil di website'}</span>
              </p>
              <p style={{ margin: '0 0 10px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={editPreview || editingPhoto.image_url} alt="Preview foto" style={{ width: 220, height: 120, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
                <small style={{ color: 'var(--muted)' }}>{editFile ? `Preview file baru: ${editFile.name} — klik “Simpan Perubahan Foto” untuk mengganti.` : 'Foto saat ini'}</small>
              </p>
              <div className="field"><label>Judul foto *</label><input value={editingPhoto.title} onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })} /></div>
              <div className="field"><label>Caption</label><input value={editingPhoto.caption || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })} /></div>
              <div className="field"><label>Kategori</label>
                <select value={editingPhoto.category} onChange={(e) => setEditingPhoto({ ...editingPhoto, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>
              <div className="field"><label>Urutan tampil</label><input type="number" min="0" value={editingPhoto.sort_order} onChange={(e) => setEditingPhoto({ ...editingPhoto, sort_order: e.target.value })} /></div>
              <div className="field"><label>Teks alt foto (aksesibilitas)</label><input value={editingPhoto.image_alt || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, image_alt: e.target.value })} placeholder="Deskripsi singkat isi foto" /></div>
              {editingPhoto.category === 'showcase' && (
                <>
                  <div className="field"><label>Judul besar (boleh pakai &lt;em&gt;…&lt;/em&gt; untuk miring)</label><input value={editingPhoto.title_html || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, title_html: e.target.value })} placeholder="Contoh: Gedung <em>Utama</em>" /></div>
                  <div className="field"><label>Chip kartu samping</label><input value={editingPhoto.side_chip || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, side_chip: e.target.value })} placeholder="Contoh: 01 — Sisi Depan" /></div>
                  <div className="field"><label>Deskripsi singkat kartu samping</label><input value={editingPhoto.side_desc || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, side_desc: e.target.value })} placeholder="Contoh: Gerbang, lobi & halaman upacara — wajah pertama sekolah." /></div>
                </>
              )}
              {editingPhoto.category === 'tkr' && (
                <>
                  <div className="field"><label>Kode spesifikasi (galeri TKR)</label><input value={editingPhoto.spec || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, spec: e.target.value })} placeholder="Contoh: TKR—01 / Drivetrain" /></div>
                  <div className="field"><label>Label spesifikasi</label><input value={editingPhoto.spec_label || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, spec_label: e.target.value })} placeholder="Contoh: UNIT PRAKTIK" /></div>
                </>
              )}
              {editingPhoto.category === 'kegiatan' && (
                <div className="field"><label>Label kartu (huruf besar, tampil di kartu Kehidupan)</label><input value={editingPhoto.label || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, label: e.target.value })} placeholder="Contoh: KELAS" /></div>
              )}
              <div className="field"><label>Ganti foto (upload file baru — foto lama di Storage ikut dihapus)</label><input ref={editFileRef} type="file" accept="image/*" onChange={(e) => setEditFileWithPreview(e.target.files?.[0] || null)} /></div>
              <div className="field"><label>atau URL foto</label><input value={editingPhoto.image_url} onChange={(e) => setEditingPhoto({ ...editingPhoto, image_url: e.target.value })} /></div>
              <div className={styles.saveBar}>
                <button className="btn" type="submit" disabled={editUploading}>{editUploading ? '⏳ Mengupload & menyimpan…' : '✓ Simpan Perubahan Foto'}</button>
                <button className="btn ghost" type="button" onClick={() => { setEditingPhoto(null); clearEditFile(); }}>Batal</button>
                <span>{editFile ? 'File baru sudah dipilih — simpan untuk mengganti foto.' : 'Foto lama tetap dipakai bila tidak memilih file baru.'}</span>
              </div>
            </form>
          )}
        </div>
      )}

      {tab === 'Jurusan' && (
        <div>
          {majorForms.map((f) => (
            <form key={f.id} className="admin-card" onSubmit={(e) => { e.preventDefault(); saveMajor(f); }}>
              <h2 style={{ marginTop: 0 }}>{f.code} — {f.name}</h2>
              <div className="field"><label>Kode jurusan</label><input value={f.code} disabled /></div>
              <div className="field"><label>Nama jurusan *</label><input value={f.name} onChange={(e) => setMajorField(f.id, 'name', e.target.value)} /></div>
              <div className="field"><label>Subtitle (teks di bawah nama jurusan di beranda)</label><textarea value={f.subtitle || ''} onChange={(e) => setMajorField(f.id, 'subtitle', e.target.value)} rows={3} /></div>
              <div className="field"><label>Prospek kerja</label><textarea value={f.prospects || ''} onChange={(e) => setMajorField(f.id, 'prospects', e.target.value)} rows={3} /></div>
              <div className="field">
                <label>Yang dipelajari (satu chip per baris)</label>
                <textarea value={f.learned_text || ''} onChange={(e) => setMajorField(f.id, 'learned_text', e.target.value)} rows={6} placeholder={'Desain Grafis\nIlustrasi Digital\nFotografi & Videografi'} />
              </div>
              <h3 className={styles.subhead}>Kartu Jalur di Hero &amp; Kartu Galeri (Beranda)</h3>
              <div className="field"><label>Label singkat jalur (di kartu hero)</label><input value={f.pathway_tag || ''} onChange={(e) => setMajorField(f.id, 'pathway_tag', e.target.value)} placeholder="Contoh: Kreatif" /></div>
              <div className="field"><label>Teks jalur (di kartu hero)</label><input value={f.pathway_text || ''} onChange={(e) => setMajorField(f.id, 'pathway_text', e.target.value)} placeholder="Contoh: Desain Komunikasi Visual — studio, ilustrasi & fotografi" /></div>
              <div className="field"><label>Deskripsi kartu galeri (beranda)</label><textarea value={f.gallery_card_text || ''} onChange={(e) => setMajorField(f.id, 'gallery_card_text', e.target.value)} rows={3} /></div>
              <h3 className={styles.subhead}>Halaman Galeri {f.code}</h3>
              <div className="field"><label>Judul halaman galeri — juga dipakai sebagai judul kartu galeri di beranda (satu baris per baris)</label><textarea value={f.gallery_title || ''} onChange={(e) => setMajorField(f.id, 'gallery_title', e.target.value)} rows={2} /></div>
              <div className="field"><label>Intro halaman galeri</label><textarea value={f.gallery_intro || ''} onChange={(e) => setMajorField(f.id, 'gallery_intro', e.target.value)} rows={3} /></div>
              <div className="field">
                <label>Foto sampul</label>
                {f.cover_photo_url ? (
                  <p style={{ margin: '0 0 8px' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.cover_photo_url} alt={`Sampul ${f.code}`} style={{ width: 220, height: 120, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
                  </p>
                ) : null}
                <input value={f.cover_photo_url || ''} onChange={(e) => setMajorField(f.id, 'cover_photo_url', e.target.value)} placeholder="URL foto sampul" />
              </div>
              <div className="field">
                <label>Teks alt foto sampul (aksesibilitas)</label>
                <input value={f.photo_alt || ''} onChange={(e) => setMajorField(f.id, 'photo_alt', e.target.value)} placeholder="Contoh: Siswa DKV praktik ilustrasi digital dengan pen tablet" />
              </div>
              <div className="field">
                <label>Ganti foto sampul dengan upload file</label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input key={coverInputKey[f.id] || 0} type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setMajorCoverFile((m) => ({ ...m, [f.id]: file })); } }} />
                  <button className="btn btn-sm" type="button" disabled={majorUploading[f.id] || !majorCoverFile[f.id]} onClick={() => uploadMajorCover(f.id, majorCoverFile[f.id])}>
                    {majorUploading[f.id] ? '⏳ Mengupload…' : '⬆ Upload Sampul'}
                  </button>
                </div>
                <p className="form-note" style={{ marginTop: 6 }}>Setelah upload, klik “Simpan Jurusan” supaya tersimpan &amp; tampil di website.</p>
              </div>
              <div className={styles.saveBar}>
                <button className="btn" type="submit">✓ Simpan Jurusan {f.code}</button>
                <span>Foto sampul yang baru diupload ikut tersimpan.</span>
              </div>
            </form>
          ))}
          {!majorForms.length && <div className="admin-card"><p style={{ color: 'var(--muted)' }}>Belum ada data jurusan.</p></div>}
        </div>
      )}

      {tab === 'Galeri Kegiatan' && (
        <div className="admin-card">
          <h2>Galeri Kegiatan</h2>
          <p style={{ color: 'var(--muted)' }}>
            Galeri DKV, TKR, dan Kegiatan adalah foto-foto dengan kategori tersebut di tabel photos.
            Tambah, edit, ganti, dan hapus lewat tab <b>Foto Sekolah</b> — pilih kategori DKV / TKR / Kegiatan.
            Judul &amp; intro tiap halaman galeri diedit di tab <b>Jurusan</b> (bagian “Halaman Galeri”).
            Setiap perubahan langsung tampil di halaman galeri setelah disimpan.
          </p>
          <div className="gallery-strip">
            {photos.filter((p) => ['dkv', 'tkr', 'kegiatan'].includes(p.category)).map((p) => (
              <figure key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image_url} alt={p.title} />
                <figcaption>{p.title}<small>{p.category}</small></figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {tab === 'Informasi PPDB' && ppdb && (
        <div>
          <form className="admin-card" onSubmit={savePpdb}>
            <h2>Informasi PPDB</h2>
            <div className="field"><label>Judul</label><input value={ppdb.title} onChange={(e) => setPpdb({ ...ppdb, title: e.target.value })} /></div>
            <div className="field"><label>Nama gelombang</label><input value={ppdb.wave_name} onChange={(e) => setPpdb({ ...ppdb, wave_name: e.target.value })} /></div>
            <div className="field"><label>Periode gelombang (singkat — tampil di beranda)</label><input value={ppdb.wave_period} onChange={(e) => setPpdb({ ...ppdb, wave_period: e.target.value })} placeholder="Contoh: 1 Des – 31 Jan" /></div>
            <div className="field"><label>Periode gelombang (panjang — tampil di halaman PPDB)</label><input value={ppdb.wave_period_long || ''} onChange={(e) => setPpdb({ ...ppdb, wave_period_long: e.target.value })} placeholder="Contoh: 1 Desember 2026 — 31 Januari 2027" /></div>
            <div className="field"><label>Kuota</label><input type="number" value={ppdb.quota} onChange={(e) => setPpdb({ ...ppdb, quota: e.target.value })} /></div>
            <div className="field"><label>Tanggal Open House</label><input type="date" value={ppdb.open_house_date} onChange={(e) => setPpdb({ ...ppdb, open_house_date: e.target.value })} /></div>
            <div className="field"><label>Catatan Open House (singkat — tampil di marquee &amp; chip CTA)</label><input value={ppdb.open_house_note} onChange={(e) => setPpdb({ ...ppdb, open_house_note: e.target.value })} /></div>
            <div className="field"><label>Catatan Open House (panjang — tampil di halaman PPDB &amp; CTA beranda)</label><input value={ppdb.open_house_long || ''} onChange={(e) => setPpdb({ ...ppdb, open_house_long: e.target.value })} placeholder="Contoh: Sabtu, 12 Desember 2026, pukul 08.00–12.00 WIB" /></div>
            <div className="field"><label>Pengumuman via</label><input value={ppdb.announcement_via} onChange={(e) => setPpdb({ ...ppdb, announcement_via: e.target.value })} /></div>
            <div className="field"><label><input type="checkbox" checked={ppdb.is_open} onChange={(e) => setPpdb({ ...ppdb, is_open: e.target.checked })} /> Pendaftaran dibuka</label></div>
            <h3 className={styles.subhead}>Teks Halaman PPDB (/ppdb)</h3>
            <div className="field"><label>Judul halaman (satu baris per baris)</label><textarea value={ppdb.page_title || ''} onChange={(e) => setPpdb({ ...ppdb, page_title: e.target.value })} rows={2} /></div>
            <div className="field"><label>Intro halaman</label><textarea value={ppdb.page_intro || ''} onChange={(e) => setPpdb({ ...ppdb, page_intro: e.target.value })} rows={3} /></div>
            <div className="field"><label>Catatan beasiswa</label><textarea value={ppdb.scholarship_note || ''} onChange={(e) => setPpdb({ ...ppdb, scholarship_note: e.target.value })} rows={2} /><p className="form-note" style={{ marginTop: 6 }}>Tampil di beranda (section PPDB) dan di halaman PPDB (kartu Syarat).</p></div>
            <div className="field"><label>Judul ajakan “Masih Ragu?” (satu baris per baris)</label><textarea value={ppdb.cta_title || ''} onChange={(e) => setPpdb({ ...ppdb, cta_title: e.target.value })} rows={2} /></div>
            <div className="field"><label>Teks ajakan “Masih Ragu?”</label><textarea value={ppdb.cta_text || ''} onChange={(e) => setPpdb({ ...ppdb, cta_text: e.target.value })} rows={2} /></div>
            <div className="field"><label>Judul formulir</label><input value={ppdb.form_title || ''} onChange={(e) => setPpdb({ ...ppdb, form_title: e.target.value })} /><p className="form-note" style={{ marginTop: 6 }}>Bagian setelah “ — ” tampil ber-gradasi orange.</p></div>
            <div className={styles.saveBar}>
              <button className="btn" type="submit">✓ Simpan Informasi PPDB</button>
              <span>Perubahan langsung tampil di beranda &amp; halaman PPDB.</span>
            </div>
          </form>
          <div className="admin-card">
            <h3>Langkah Pendaftaran</h3>
            <p style={{ color: 'var(--muted)' }}>Klik “Edit” pada langkah untuk mengubah judul &amp; deskripsinya langsung di sini. Langkah yang diedit tampil di beranda (section PPDB) DAN di halaman PPDB.</p>
            <ol className="steps">
              {steps.map((st) => (
                <li key={st.id} id={`edit-step-${st.id}`} style={{ scrollMarginTop: 120 }}>
                  <b className="num">{String(st.step_number).padStart(2, '0')}</b>
                  {editingStep?.id === st.id ? (
                    <form onSubmit={saveStep} style={{ flex: 1, display: 'grid', gap: 8 }}>
                      <input value={editingStep.title} onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })} placeholder="Judul langkah" />
                      <textarea value={editingStep.description || ''} onChange={(e) => setEditingStep({ ...editingStep, description: e.target.value })} rows={2} placeholder="Deskripsi langkah" />
                      <div className="row-actions">
                        <button className="btn btn-sm" type="submit">✓ Simpan</button>
                        <button className="btn btn-sm ghost" type="button" onClick={() => setEditingStep(null)}>Batal</button>
                      </div>
                    </form>
                  ) : (
                    <span style={{ flex: 1 }}><h3>{st.title}</h3><p>{st.description}</p></span>
                  )}
                  {editingStep?.id !== st.id && (
                    <div className="row-actions">
                      <button className="btn btn-sm" type="button" onClick={() => { setEditingStep({ ...st }); clearNotice(); }}>Edit</button>
                      <button className="btn btn-sm btn-danger" type="button" onClick={() => armOrDelete(`step:${st.id}`, () => deleteStep(st.id, st.title))}>{armingDelete === `step:${st.id}` ? 'Yakin hapus?' : 'Hapus'}</button>
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <form onSubmit={addStep} style={{ display: 'grid', gap: 8, marginTop: 14, border: '1px solid var(--line)', borderRadius: 14, padding: 14 }}>
              <b>+ Tambah Langkah</b>
              <input value={newStep.title} onChange={(e) => setNewStep({ ...newStep, title: e.target.value })} placeholder="Judul langkah baru" />
              <textarea value={newStep.description} onChange={(e) => setNewStep({ ...newStep, description: e.target.value })} rows={2} placeholder="Deskripsi langkah (opsional)" />
              <div><button className="btn btn-sm" type="submit">+ Tambah Langkah</button></div>
            </form>
            <h3 style={{ marginTop: 24 }}>Syarat Pendaftaran</h3>
            <ul className="reqs">
              {reqs.map((r) => (
                <li key={r.id} id={`edit-req-${r.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start', scrollMarginTop: 120 }}>
                  {editingReq?.id === r.id ? (
                    <form onSubmit={saveReq} style={{ flex: 1, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <input style={{ flex: 1, minWidth: 200 }} value={editingReq.requirement} onChange={(e) => setEditingReq({ ...editingReq, requirement: e.target.value })} />
                      <button className="btn btn-sm" type="submit">✓ Simpan</button>
                      <button className="btn btn-sm ghost" type="button" onClick={() => setEditingReq(null)}>Batal</button>
                    </form>
                  ) : (
                    <>
                      <span style={{ flex: 1 }}>{r.requirement}</span>
                      <span className="row-actions">
                        <button className="btn btn-sm" type="button" onClick={() => { setEditingReq({ ...r }); clearNotice(); }}>Edit</button>
                        <button className="btn btn-sm btn-danger" type="button" onClick={() => armOrDelete(`req:${r.id}`, () => deleteReq(r.id, r.requirement))}>{armingDelete === `req:${r.id}` ? 'Yakin hapus?' : 'Hapus'}</button>
                      </span>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <form onSubmit={addReq} style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <input style={{ flex: 1, minWidth: 220 }} value={newReq} onChange={(e) => setNewReq(e.target.value)} placeholder="Tulis syarat baru…" />
              <button className="btn btn-sm" type="submit">+ Tambah Syarat</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'Statistik & Kontak' && settings && (
        <form className="admin-card" onSubmit={saveStats}>
          <h2>Statistik &amp; Kontak</h2>
          <p style={{ color: 'var(--muted)' }}>
            Angka-angka yang tampil di bagian statistik website (di bawah galeri) dan jam
            sekolah. Simpan, dan angka di website langsung berubah.
          </p>
          <div className="field"><label>Jumlah siswa aktif</label><input type="number" min="0" value={settings.stat_students ?? 864} onChange={(e) => setSettings({ ...settings, stat_students: e.target.value })} /></div>
          <div className="field"><label>Label siswa aktif (satu baris per baris)</label><textarea value={settings.stat_label1 || ''} onChange={(e) => setSettings({ ...settings, stat_label1: e.target.value })} rows={2} /></div>
          <div className="field"><label>Lulusan bekerja / kuliah / wirausaha (%)</label><input type="number" min="0" max="100" value={settings.stat_graduates ?? 92} onChange={(e) => setSettings({ ...settings, stat_graduates: e.target.value })} /></div>
          <div className="field"><label>Label lulusan (satu baris per baris)</label><textarea value={settings.stat_label2 || ''} onChange={(e) => setSettings({ ...settings, stat_label2: e.target.value })} rows={2} /></div>
          <div className="field"><label>Mitra industri (DU/DI)</label><input type="number" min="0" value={settings.stat_partners ?? 120} onChange={(e) => setSettings({ ...settings, stat_partners: e.target.value })} /></div>
          <div className="field"><label>Label mitra industri (satu baris per baris)</label><textarea value={settings.stat_label3 || ''} onChange={(e) => setSettings({ ...settings, stat_label3: e.target.value })} rows={2} /></div>
          <div className="field"><label>Guru &amp; instruktur</label><input type="number" min="0" value={settings.stat_teachers ?? 48} onChange={(e) => setSettings({ ...settings, stat_teachers: e.target.value })} /></div>
          <div className="field"><label>Label guru &amp; instruktur (satu baris per baris)</label><textarea value={settings.stat_label4 || ''} onChange={(e) => setSettings({ ...settings, stat_label4: e.target.value })} rows={2} /></div>
          <div className="field"><label>Jam sekolah</label><input value={settings.school_hours || ''} onChange={(e) => setSettings({ ...settings, school_hours: e.target.value })} placeholder="Contoh: Senin–Jumat 07.00–16.00 WIB" /></div>
          <div className={styles.saveBar}>
            <button className="btn" type="submit">✓ Simpan Statistik</button>
            <span>Angka &amp; label langsung berubah di website.</span>
          </div>
          <h3 style={{ marginTop: 28 }}>Kontak Saat Ini (ringkasan)</h3>
          <p>Alamat: <b>{settings.address || '—'}</b></p>
          <p>Telepon: <b>{settings.phone || '—'}</b> • Email: <b>{settings.email || '—'}</b></p>
          <p style={{ color: 'var(--muted)' }}>Alamat, telepon, dan email diubah di tab <b>Info Umum &amp; Hero</b>.</p>
        </form>
      )}

      {tab === 'Akun & Keamanan' && (
        <form className="admin-card" onSubmit={changePassword}>
          <h2>Akun &amp; Keamanan</h2>
          <p style={{ color: 'var(--muted)' }}>
            Akun admin dikelola Supabase Auth. Ganti password di sini (minimal 8 karakter).
            Jangan pernah membagikan password admin ke siapa pun.
          </p>
          <div className="field"><label>Password baru</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimal 8 karakter" /></div>
          <div className={styles.saveBar}>
            <button className="btn" type="submit">Ganti Password</button>
          </div>
        </form>
      )}
    </main>
  );
}
