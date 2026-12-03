'use client';

import { useEffect, useState } from 'react';
import { createBrowserSupabase, getSupabaseUrl } from '../../lib/supabase';

// Panel Administrator — login via Supabase Auth (email + password).
// Login diperiksa oleh server Supabase, BUKAN oleh kode di browser.
// TIDAK ADA password apa pun yang disimpan di kode.
// Tanpa Supabase yang dikonfigurasi, panel menampilkan petunjuk setup.
//
// Fitur: edit info umum & foto hero (upload), edit konten & kata-kata,
// manajemen Foto Sekolah lengkap (tambah/edit/ganti foto via upload ke
// Supabase Storage, hapus), edit jurusan penuh, edit statistik & jam
// sekolah, edit langkah & syarat PPDB inline. Setiap perubahan data
// memanggil POST /api/revalidate supaya frontend langsung ikut berubah.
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
  { key: 'hero', label: 'Hero' },
  { key: 'dkv', label: 'DKV' },
  { key: 'tkr', label: 'TKR' },
  { key: 'kegiatan', label: 'Kegiatan' },
];

const LOCAL_PHOTOS = [
  '/images/sekolah.jpg', '/images/kelas.jpg', '/images/siswa.png', '/images/basket.jpg',
  '/images/lab.jpg', '/images/dkv.jpg', '/images/dkv-foto.jpg', '/images/dkv-lab.jpg',
  '/images/dkv-tim.jpg', '/images/tkr.jpg', '/images/tkr-ban.jpg', '/images/tkr-mesin.jpg',
  '/images/tkr-rem.jpg',
];

// Nilai default field settings baru (lihat supabase/migration-admin-upgrade.sql).
// Dipakai bila baris settings belum punya kolom-kolom ini (migrasi belum dijalankan).
const SETTINGS_DEFAULTS = {
  school_logo_url: '/images/logo-sekolah.png',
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
  const [newPhoto, setNewPhoto] = useState({ title: '', caption: '', category: 'showcase', image_url: '/images/sekolah.jpg', sort_order: '' });
  const [addFile, setAddFile] = useState(null);
  const [addUploading, setAddUploading] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null); // salinan foto yang sedang diedit
  const [editFile, setEditFile] = useState(null);
  const [editUploading, setEditUploading] = useState(false);

  // --- Hero: upload ---
  const [heroFile, setHeroFile] = useState(null);
  const [heroUploading, setHeroUploading] = useState(false);

  // --- Logo sekolah: upload ---
  const [logoFile, setLogoFile] = useState(null);
  const [logoUploading, setLogoUploading] = useState(false);

  // --- Jurusan: form edit per jurusan ---
  const [majorForms, setMajorForms] = useState([]);
  const [majorCoverFile, setMajorCoverFile] = useState({});
  const [majorUploading, setMajorUploading] = useState({});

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

  // Form Edit Foto dirender di bawah semua tabel kategori — tanpa ini,
  // klik Edit tampak "tidak terjadi apa-apa" karena formnya muncul jauh
  // di bawah layar. Begitu form edit dibuka, gulir halaman ke formnya.
  useEffect(() => {
    if (!editingPhoto) return;
    const t = setTimeout(() => {
      document.getElementById('edit-foto-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(t);
  }, [editingPhoto]);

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
    if (p.data) setPpdb(p.data);
    if (ph.data) setPhotos(ph.data);
    if (mj.data) {
      setMajors(mj.data);
      setMajorForms(mj.data.map((m) => ({
        ...m,
        learned_text: (m.learned || []).join('\n'),
      })));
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
    const sb = createBrowserSupabase();
    const { error } = await sb.from('settings').update({
      school_name: settings.school_name,
      slogan: settings.slogan,
      tagline: settings.tagline,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      whatsapp_number: settings.whatsapp_number,
      hero_photo_url: settings.hero_photo_url,
      school_logo_url: settings.school_logo_url,
      established_year: Number(settings.established_year) || 1998,
      accreditation: settings.accreditation,
      updated_at: new Date().toISOString(),
    }).eq('id', 1);
    if (error) setErr('Gagal menyimpan: ' + error.message + migrationHint(error));
    else { setMsg('✓ Info umum tersimpan — website sudah diperbarui.'); await revalidateSite(); }
  }

  async function uploadHeroPhoto() {
    if (!heroFile) { setErr('Pilih dulu file foto hero yang mau diupload.'); return; }
    clearNotice();
    setHeroUploading(true);
    try {
      const url = await uploadToStorage(heroFile, 'hero');
      setSettings((s) => ({ ...s, hero_photo_url: url }));
      setMsg('✓ Foto hero terupload. Klik “Simpan Perubahan” di bawah supaya tersimpan & tampil di website.');
      setHeroFile(null);
    } catch (e) {
      setErr('Gagal mengupload foto hero: ' + (e?.message || e));
    } finally {
      setHeroUploading(false);
    }
  }

  async function uploadLogo() {
    if (!logoFile) { setErr('Pilih dulu file logo yang mau diupload.'); return; }
    clearNotice();
    setLogoUploading(true);
    try {
      const url = await uploadToStorage(logoFile, 'logos');
      setSettings((s) => ({ ...s, school_logo_url: url }));
      setMsg('✓ Logo terupload. Klik “Simpan Perubahan” di bawah supaya logo tersimpan & tampil di header.');
      setLogoFile(null);
    } catch (e) {
      setErr('Gagal mengupload logo: ' + (e?.message || e));
    } finally {
      setLogoUploading(false);
    }
  }

  async function saveContent(e) {
    e.preventDefault();
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('settings').update({
      statement_title1: settings.statement_title1,
      statement_title2: settings.statement_title2,
      statement_text: settings.statement_text,
      statement_note: settings.statement_note,
      quote_text: settings.quote_text,
      quote_cite: settings.quote_cite,
      updated_at: new Date().toISOString(),
    }).eq('id', 1);
    if (error) setErr('Gagal menyimpan konten: ' + error.message + migrationHint(error));
    else { setMsg('✓ Konten & kata-kata tersimpan — website sudah diperbarui.'); await revalidateSite(); }
  }

  async function saveStats(e) {
    e.preventDefault();
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('settings').update({
      stat_students: Number(settings.stat_students) || 0,
      stat_graduates: Number(settings.stat_graduates) || 0,
      stat_partners: Number(settings.stat_partners) || 0,
      stat_teachers: Number(settings.stat_teachers) || 0,
      school_hours: settings.school_hours,
      updated_at: new Date().toISOString(),
    }).eq('id', 1);
    if (error) setErr('Gagal menyimpan statistik: ' + error.message + migrationHint(error));
    else { setMsg('✓ Statistik & jam sekolah tersimpan — website sudah diperbarui.'); await revalidateSite(); }
  }

  async function savePpdb(e) {
    e.preventDefault();
    clearNotice();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_info').update({
      title: ppdb.title, wave_name: ppdb.wave_name, wave_period: ppdb.wave_period,
      quota: Number(ppdb.quota) || 240, open_house_date: ppdb.open_house_date,
      open_house_note: ppdb.open_house_note, announcement_via: ppdb.announcement_via,
      is_open: ppdb.is_open, updated_at: new Date().toISOString(),
    }).eq('id', 1);
    if (error) setErr('Gagal menyimpan PPDB: ' + error.message);
    else { setMsg('✓ Informasi PPDB tersimpan — website sudah diperbarui.'); await revalidateSite(); }
  }

  // ---------- Foto Sekolah ----------
  async function addPhoto(e) {
    e.preventDefault();
    clearNotice();
    if (!newPhoto.title.trim()) { setErr('Judul foto wajib diisi.'); return; }
    setAddUploading(true);
    try {
      let imageUrl = newPhoto.image_url.trim();
      if (addFile) {
        setMsg('⏳ Mengupload foto…');
        imageUrl = await uploadToStorage(addFile, newPhoto.category);
      }
      if (!imageUrl) { setErr('Pilih file foto untuk diupload atau isi URL foto.'); return; }
      const sb = createBrowserSupabase();
      const inCat = photos.filter((p) => p.category === newPhoto.category).length;
      const { error } = await sb.from('photos').insert([{
        title: newPhoto.title.trim(),
        caption: newPhoto.caption.trim(),
        category: newPhoto.category,
        image_url: imageUrl,
        sort_order: Number(newPhoto.sort_order) || inCat + 1,
      }]);
      if (error) throw error;
      setMsg('✓ Foto ditambahkan — website sudah diperbarui.');
      setNewPhoto({ title: '', caption: '', category: 'showcase', image_url: '/images/sekolah.jpg', sort_order: '' });
      setAddFile(null);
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
    setEditUploading(true);
    try {
      let imageUrl = editingPhoto.image_url.trim();
      if (editFile) {
        setMsg('⏳ Mengupload foto pengganti…');
        const newUrl = await uploadToStorage(editFile, editingPhoto.category);
        await deleteStorageFileBestEffort(editingPhoto.image_url);
        imageUrl = newUrl;
      }
      const sb = createBrowserSupabase();
      const { error } = await sb.from('photos').update({
        title: editingPhoto.title.trim(),
        caption: (editingPhoto.caption || '').trim(),
        category: editingPhoto.category,
        image_url: imageUrl,
        sort_order: Number(editingPhoto.sort_order) || 0,
      }).eq('id', editingPhoto.id);
      if (error) throw error;
      setMsg('✓ Foto diperbarui — website sudah diperbarui.');
      setEditingPhoto(null);
      setEditFile(null);
      await revalidateSite();
      loadAll();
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
    if (!file) return;
    clearNotice();
    setMajorUploading((u) => ({ ...u, [majorId]: true }));
    try {
      const url = await uploadToStorage(file, 'majors');
      setMajorField(majorId, 'cover_photo_url', url);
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
    const learned = (form.learned_text || '')
      .split('\n').map((s) => s.trim()).filter(Boolean);
    const sb = createBrowserSupabase();
    const { error } = await sb.from('majors').update({
      name: form.name.trim(),
      description: form.description || '',
      prospects: form.prospects || '',
      cover_photo_url: form.cover_photo_url || '',
      learned,
    }).eq('id', form.id);
    if (error) { setErr('Gagal menyimpan jurusan: ' + error.message + migrationHint(error)); return; }
    setMsg(`✓ Jurusan ${form.code} tersimpan — website sudah diperbarui.`);
    await revalidateSite();
    loadAll();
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
        <button className="btn ghost" type="button" onClick={logout}>Keluar</button>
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
          <div className="ppdb-facts">
            <div className="ppdb-fact"><b>{photos.length}</b><span>foto di database</span></div>
            <div className="ppdb-fact"><b>{majors.length}</b><span>jurusan</span></div>
            <div className="ppdb-fact"><b>{ppdb?.quota ?? '—'}</b><span>kuota PPDB</span></div>
            <div className="ppdb-fact"><b>{regs.length}</b><span>pendaftar terbaru (maks. 50)</span></div>
          </div>
          <h3 style={{ marginTop: 24 }}>Pendaftar PPDB Terbaru</h3>
          <table className="admin-table">
            <thead><tr><th>Nama</th><th>Asal SMP/MTs</th><th>Jurusan</th><th>Status</th><th>Tanggal</th></tr></thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td><td>{r.origin_school}</td><td>{r.major_code}</td>
                  <td>{r.status}</td><td>{new Date(r.created_at).toLocaleDateString('id-ID')}</td>
                </tr>
              ))}
              {!regs.length && <tr><td colSpan={5}>Belum ada pendaftar.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Info Umum & Hero' && settings && (
        <form className="admin-card" onSubmit={saveSettings}>
          <h2>Info Umum &amp; Hero</h2>
          <div className="field"><label>Nama sekolah</label><input value={settings.school_name} onChange={(e) => setSettings({ ...settings, school_name: e.target.value })} /></div>
          <div className="field"><label>Slogan</label><input value={settings.slogan} onChange={(e) => setSettings({ ...settings, slogan: e.target.value })} /></div>
          <div className="field"><label>Tagline</label><input value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} /></div>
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
              <input type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} />
              <button className="btn btn-sm" type="button" onClick={uploadHeroPhoto} disabled={heroUploading || !heroFile}>
                {heroUploading ? '⏳ Mengupload…' : '⬆ Upload Foto Hero'}
              </button>
            </div>
            <p className="form-note" style={{ marginTop: 6 }}>Setelah upload, klik “Simpan Perubahan” di bawah supaya foto hero tersimpan &amp; tampil di website.</p>
          </div>
          <div className="field">
            <label>Logo Sekolah (header)</label>
            {settings.school_logo_url ? (
              <p style={{ margin: '0 0 8px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={settings.school_logo_url} alt="Logo sekolah saat ini" style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: '50%', display: 'block', background: '#fff' }} />
              </p>
            ) : null}
            <input value={settings.school_logo_url || ''} onChange={(e) => setSettings({ ...settings, school_logo_url: e.target.value })} placeholder="URL logo sekolah, atau upload file di bawah" />
          </div>
          <div className="field">
            <label>Ganti logo sekolah dengan upload file</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
              <button className="btn btn-sm" type="button" onClick={uploadLogo} disabled={logoUploading || !logoFile}>
                {logoUploading ? '⏳ Mengupload…' : '⬆ Upload Logo'}
              </button>
            </div>
            <p className="form-note" style={{ marginTop: 6 }}>Logo tampil di header website (kiri atas, menggantikan ikon topi toga). Setelah upload, klik “Simpan Perubahan” di bawah supaya logo tersimpan &amp; tampil di website.</p>
          </div>
          <div className="field"><label>Tahun berdiri</label><input type="number" value={settings.established_year} onChange={(e) => setSettings({ ...settings, established_year: e.target.value })} /></div>
          <div className="field"><label>Akreditasi</label><input value={settings.accreditation || ''} onChange={(e) => setSettings({ ...settings, accreditation: e.target.value })} /></div>
          <button className="btn" type="submit">✓ Simpan Perubahan</button>
        </form>
      )}

      {tab === 'Konten & Kata-kata' && settings && (
        <form className="admin-card" onSubmit={saveContent}>
          <h2>Konten &amp; Kata-kata</h2>
          <p style={{ color: 'var(--muted)' }}>
            Semua teks utama website bisa diedit di sini. Kata “Praktik” di judul statement
            dan kata “portofolio” di kutipan otomatis tampil ber-gradasi orange seperti
            website awal — cukup ketik kata-katanya seperti biasa.
          </p>
          <div className="field"><label>Judul statement — baris 1</label><input value={settings.statement_title1 || ''} onChange={(e) => setSettings({ ...settings, statement_title1: e.target.value })} /></div>
          <div className="field"><label>Judul statement — baris 2</label><input value={settings.statement_title2 || ''} onChange={(e) => setSettings({ ...settings, statement_title2: e.target.value })} /></div>
          <div className="field"><label>Isi statement (paragraf filosofi)</label><textarea value={settings.statement_text || ''} onChange={(e) => setSettings({ ...settings, statement_text: e.target.value })} rows={4} /></div>
          <div className="field"><label>Catatan kecil di bawah statement</label><input value={settings.statement_note || ''} onChange={(e) => setSettings({ ...settings, statement_note: e.target.value })} /></div>
          <div className="field"><label>Kutipan / testimoni</label><textarea value={settings.quote_text || ''} onChange={(e) => setSettings({ ...settings, quote_text: e.target.value })} rows={3} /></div>
          <div className="field"><label>Sumber kutipan</label><input value={settings.quote_cite || ''} onChange={(e) => setSettings({ ...settings, quote_cite: e.target.value })} /></div>
          <button className="btn" type="submit">✓ Simpan Konten</button>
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
              <input type="file" accept="image/*" onChange={(e) => setAddFile(e.target.files?.[0] || null)} />
              {addFile && <p className="form-note" style={{ margin: '6px 0 0' }}>Dipilih: <b>{addFile.name}</b> ({Math.round(addFile.size / 1024)} KB)</p>}
            </div>
            <div className="field" style={{ margin: 0 }}><label>atau URL foto / pilih foto bawaan</label>
              <input list="local-photos" value={newPhoto.image_url} onChange={(e) => setNewPhoto({ ...newPhoto, image_url: e.target.value })} placeholder="/images/… atau https://…" />
              <datalist id="local-photos">
                {LOCAL_PHOTOS.map((u) => <option key={u} value={u} />)}
              </datalist>
            </div>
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
                            {p.caption ? <><br /><small style={{ color: 'var(--muted)' }}>{p.caption}</small></> : null}
                          </td>
                          <td>{p.sort_order}</td>
                          <td>
                            <div className="row-actions">
                              <button className="btn btn-sm" type="button" onClick={() => { setEditingPhoto({ ...p }); setEditFile(null); clearNotice(); }}>Edit</button>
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

          {editingPhoto && (
            <form id="edit-foto-form" onSubmit={savePhotoEdit} style={{ marginTop: 28, border: '1.5px solid var(--orange)', borderRadius: 16, padding: 18, background: '#FFF8F1', scrollMarginTop: 104 }}>
              <h3 style={{ marginTop: 0 }}>Edit Foto — {editingPhoto.title}</h3>
              <p style={{ margin: '0 0 10px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={editFile ? URL.createObjectURL(editFile) : editingPhoto.image_url} alt="Preview foto" style={{ width: 220, height: 120, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
                <small style={{ color: 'var(--muted)' }}>{editFile ? `Preview file baru: ${editFile.name}` : 'Foto saat ini'}</small>
              </p>
              <div className="field"><label>Judul foto *</label><input value={editingPhoto.title} onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })} /></div>
              <div className="field"><label>Caption</label><input value={editingPhoto.caption || ''} onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })} /></div>
              <div className="field"><label>Kategori</label>
                <select value={editingPhoto.category} onChange={(e) => setEditingPhoto({ ...editingPhoto, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>
              <div className="field"><label>Urutan tampil</label><input type="number" min="0" value={editingPhoto.sort_order} onChange={(e) => setEditingPhoto({ ...editingPhoto, sort_order: e.target.value })} /></div>
              <div className="field"><label>Ganti foto (upload file baru — foto lama di Storage ikut dihapus)</label><input type="file" accept="image/*" onChange={(e) => setEditFile(e.target.files?.[0] || null)} /></div>
              <div className="field"><label>atau URL foto</label><input value={editingPhoto.image_url} onChange={(e) => setEditingPhoto({ ...editingPhoto, image_url: e.target.value })} /></div>
              <div className="row-actions">
                <button className="btn" type="submit" disabled={editUploading}>{editUploading ? '⏳ Mengupload & menyimpan…' : '✓ Simpan Perubahan Foto'}</button>
                <button className="btn ghost" type="button" onClick={() => { setEditingPhoto(null); setEditFile(null); }}>Batal</button>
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
              <div className="field"><label>Deskripsi / subtitle</label><textarea value={f.description || ''} onChange={(e) => setMajorField(f.id, 'description', e.target.value)} rows={3} /></div>
              <div className="field"><label>Prospek kerja</label><textarea value={f.prospects || ''} onChange={(e) => setMajorField(f.id, 'prospects', e.target.value)} rows={3} /></div>
              <div className="field">
                <label>Yang dipelajari (satu chip per baris)</label>
                <textarea value={f.learned_text || ''} onChange={(e) => setMajorField(f.id, 'learned_text', e.target.value)} rows={6} placeholder={'Desain Grafis\nIlustrasi Digital\nFotografi & Videografi'} />
              </div>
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
                <label>Ganti foto sampul dengan upload file</label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setMajorCoverFile((m) => ({ ...m, [f.id]: file })); } }} />
                  <button className="btn btn-sm" type="button" disabled={majorUploading[f.id] || !majorCoverFile[f.id]} onClick={() => uploadMajorCover(f.id, majorCoverFile[f.id])}>
                    {majorUploading[f.id] ? '⏳ Mengupload…' : '⬆ Upload Sampul'}
                  </button>
                </div>
                <p className="form-note" style={{ marginTop: 6 }}>Setelah upload, klik “Simpan Jurusan” supaya tersimpan &amp; tampil di website.</p>
              </div>
              <button className="btn" type="submit">✓ Simpan Jurusan {f.code}</button>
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
            <div className="field"><label>Periode gelombang</label><input value={ppdb.wave_period} onChange={(e) => setPpdb({ ...ppdb, wave_period: e.target.value })} /></div>
            <div className="field"><label>Kuota</label><input type="number" value={ppdb.quota} onChange={(e) => setPpdb({ ...ppdb, quota: e.target.value })} /></div>
            <div className="field"><label>Tanggal Open House</label><input type="date" value={ppdb.open_house_date} onChange={(e) => setPpdb({ ...ppdb, open_house_date: e.target.value })} /></div>
            <div className="field"><label>Catatan Open House</label><input value={ppdb.open_house_note} onChange={(e) => setPpdb({ ...ppdb, open_house_note: e.target.value })} /></div>
            <div className="field"><label>Pengumuman via</label><input value={ppdb.announcement_via} onChange={(e) => setPpdb({ ...ppdb, announcement_via: e.target.value })} /></div>
            <div className="field"><label><input type="checkbox" checked={ppdb.is_open} onChange={(e) => setPpdb({ ...ppdb, is_open: e.target.checked })} /> Pendaftaran dibuka</label></div>
            <button className="btn" type="submit">✓ Simpan Informasi PPDB</button>
          </form>
          <div className="admin-card">
            <h3>Langkah Pendaftaran</h3>
            <p style={{ color: 'var(--muted)' }}>Klik “Edit” pada langkah untuk mengubah judul &amp; deskripsinya langsung di sini.</p>
            <ol className="steps">
              {steps.map((st) => (
                <li key={st.id}>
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
                <li key={r.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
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
          <div className="field"><label>Lulusan bekerja / kuliah / wirausaha (%)</label><input type="number" min="0" max="100" value={settings.stat_graduates ?? 92} onChange={(e) => setSettings({ ...settings, stat_graduates: e.target.value })} /></div>
          <div className="field"><label>Mitra industri (DU/DI)</label><input type="number" min="0" value={settings.stat_partners ?? 120} onChange={(e) => setSettings({ ...settings, stat_partners: e.target.value })} /></div>
          <div className="field"><label>Guru &amp; instruktur</label><input type="number" min="0" value={settings.stat_teachers ?? 48} onChange={(e) => setSettings({ ...settings, stat_teachers: e.target.value })} /></div>
          <div className="field"><label>Jam sekolah</label><input value={settings.school_hours || ''} onChange={(e) => setSettings({ ...settings, school_hours: e.target.value })} placeholder="Contoh: Senin–Jumat 07.00–16.00 WIB" /></div>
          <button className="btn" type="submit">✓ Simpan Statistik</button>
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
          <button className="btn" type="submit">Ganti Password</button>
        </form>
      )}
    </main>
  );
}
