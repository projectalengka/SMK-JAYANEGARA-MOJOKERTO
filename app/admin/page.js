'use client';

import { useEffect, useState } from 'react';
import { createBrowserSupabase } from '../../lib/supabase';

// Panel Administrator — login via Supabase Auth (email + password).
// Login diperiksa oleh server Supabase, BUKAN oleh kode di browser.
// TIDAK ADA password apa pun yang disimpan di kode.
// Tanpa Supabase yang dikonfigurasi, panel menampilkan petunjuk setup.
const TABS = [
  'Ringkasan',
  'Info Umum & Hero',
  'Foto Sekolah',
  'Jurusan',
  'Galeri Kegiatan',
  'Informasi PPDB',
  'Statistik & Kontak',
  'Akun & Keamanan',
];

const LOCAL_PHOTOS = [
  '/images/sekolah.jpg', '/images/kelas.jpg', '/images/siswa.png', '/images/basket.jpg',
  '/images/lab.jpg', '/images/dkv.jpg', '/images/dkv-foto.jpg', '/images/dkv-lab.jpg',
  '/images/dkv-tim.jpg', '/images/tkr.jpg', '/images/tkr-ban.jpg', '/images/tkr-mesin.jpg',
  '/images/tkr-rem.jpg',
];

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
  const [newPhoto, setNewPhoto] = useState({ title: '', category: 'showcase', image_url: '/images/sekolah.jpg' });
  const [newPassword, setNewPassword] = useState('');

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
    if (s.data) setSettings(s.data);
    if (p.data) setPpdb(p.data);
    if (ph.data) setPhotos(ph.data);
    if (mj.data) setMajors(mj.data);
    if (st.data) setSteps(st.data);
    if (rq.data) setReqs(rq.data);
    if (rg.data) setRegs(rg.data);
    setLoading(false);
  }

  async function login(e) {
    e.preventDefault();
    setErr(''); setMsg('');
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
      established_year: Number(settings.established_year) || 1998,
      accreditation: settings.accreditation,
      updated_at: new Date().toISOString(),
    }).eq('id', 1);
    if (error) setErr('Gagal menyimpan: ' + error.message);
    else { setMsg('✓ Info umum tersimpan.'); await fetch('/api/revalidate', { method: 'POST' }); }
  }

  async function savePpdb(e) {
    e.preventDefault();
    const sb = createBrowserSupabase();
    const { error } = await sb.from('ppdb_info').update({
      title: ppdb.title, wave_name: ppdb.wave_name, wave_period: ppdb.wave_period,
      quota: Number(ppdb.quota) || 240, open_house_date: ppdb.open_house_date,
      open_house_note: ppdb.open_house_note, announcement_via: ppdb.announcement_via,
      is_open: ppdb.is_open, updated_at: new Date().toISOString(),
    }).eq('id', 1);
    if (error) setErr('Gagal menyimpan PPDB: ' + error.message);
    else { setMsg('✓ Informasi PPDB tersimpan.'); await fetch('/api/revalidate', { method: 'POST' }); }
  }

  async function addPhoto(e) {
    e.preventDefault();
    if (!newPhoto.title.trim() || !newPhoto.image_url.trim()) { setErr('Judul dan URL foto wajib diisi.'); return; }
    const sb = createBrowserSupabase();
    const { error } = await sb.from('photos').insert([{
      title: newPhoto.title, category: newPhoto.category,
      image_url: newPhoto.image_url, sort_order: photos.length + 1,
    }]);
    if (error) setErr('Gagal menambah foto: ' + error.message);
    else { setMsg('✓ Foto ditambahkan.'); setNewPhoto({ title: '', category: 'showcase', image_url: '/images/sekolah.jpg' }); loadAll(); }
  }

  async function deletePhoto(id) {
    if (!confirm('Hapus foto ini?')) return;
    const sb = createBrowserSupabase();
    const { error } = await sb.from('photos').delete().eq('id', id);
    if (error) setErr('Gagal menghapus: ' + error.message);
    else { setMsg('✓ Foto dihapus.'); loadAll(); }
  }

  async function deleteStep(id) {
    if (!confirm('Hapus langkah ini?')) return;
    const sb = createBrowserSupabase();
    await sb.from('ppdb_steps').delete().eq('id', id);
    loadAll();
  }

  async function addStep() {
    const title = prompt('Judul langkah baru:');
    if (!title) return;
    const sb = createBrowserSupabase();
    await sb.from('ppdb_steps').insert([{ step_number: steps.length + 1, title, description: '', sort_order: steps.length + 1 }]);
    loadAll();
  }

  async function addReq() {
    const requirement = prompt('Syarat baru:');
    if (!requirement) return;
    const sb = createBrowserSupabase();
    await sb.from('ppdb_requirements').insert([{ requirement, sort_order: reqs.length + 1 }]);
    loadAll();
  }

  async function deleteReq(id) {
    if (!confirm('Hapus syarat ini?')) return;
    const sb = createBrowserSupabase();
    await sb.from('ppdb_requirements').delete().eq('id', id);
    loadAll();
  }

  async function changePassword(e) {
    e.preventDefault();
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
          <div className="field"><label>Nomor WhatsApp PPDB (contoh: 6281234567890 — ganti dengan nomor asli)</label><input value={settings.whatsapp_number || ''} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} /></div>
          <div className="field"><label>Foto hero (URL)</label><input value={settings.hero_photo_url || ''} onChange={(e) => setSettings({ ...settings, hero_photo_url: e.target.value })} /></div>
          <div className="field"><label>Tahun berdiri</label><input type="number" value={settings.established_year} onChange={(e) => setSettings({ ...settings, established_year: e.target.value })} /></div>
          <div className="field"><label>Akreditasi</label><input value={settings.accreditation || ''} onChange={(e) => setSettings({ ...settings, accreditation: e.target.value })} /></div>
          <button className="btn" type="submit">✓ Simpan Perubahan</button>
        </form>
      )}

      {tab === 'Foto Sekolah' && (
        <div className="admin-card">
          <h2>Foto Sekolah</h2>
          <form onSubmit={addPhoto} style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
            <div className="field" style={{ margin: 0 }}><label>Judul foto</label><input value={newPhoto.title} onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })} placeholder="Contoh: Gedung Utama" /></div>
            <div className="field" style={{ margin: 0 }}><label>Kategori</label>
              <select value={newPhoto.category} onChange={(e) => setNewPhoto({ ...newPhoto, category: e.target.value })}>
                <option value="showcase">Showcase</option><option value="hero">Hero</option>
                <option value="dkv">DKV</option><option value="tkr">TKR</option><option value="kegiatan">Kegiatan</option>
              </select>
            </div>
            <div className="field" style={{ margin: 0 }}><label>Foto (pilih dari foto bawaan atau isi URL Supabase Storage)</label>
              <select value={newPhoto.image_url} onChange={(e) => setNewPhoto({ ...newPhoto, image_url: e.target.value })}>
                {LOCAL_PHOTOS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <button className="btn" type="submit">+ Tambah Foto</button>
          </form>
          <table className="admin-table">
            <thead><tr><th>Foto</th><th>Judul</th><th>Kategori</th><th>Aksi</th></tr></thead>
            <tbody>
              {photos.map((p) => (
                <tr key={p.id}>
                  <td><img src={p.image_url} alt={p.title} /></td>
                  <td>{p.title}<br /><small style={{ color: 'var(--muted)' }}>{p.image_url}</small></td>
                  <td>{p.category}</td>
                  <td><div className="row-actions"><button className="btn btn-sm btn-danger" type="button" onClick={() => deletePhoto(p.id)}>Hapus</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Jurusan' && (
        <div className="admin-card">
          <h2>Jurusan</h2>
          <table className="admin-table">
            <thead><tr><th>Kode</th><th>Nama</th><th>Deskripsi</th></tr></thead>
            <tbody>
              {majors.map((m) => (
                <tr key={m.id}><td><b>{m.code}</b></td><td>{m.name}</td><td>{m.description}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="form-note">Edit jurusan: ubah nama/deskripsi/prospek lewat Supabase Dashboard → Table Editor → majors, atau minta saya tambahkan form edit di sini.</p>
        </div>
      )}

      {tab === 'Galeri Kegiatan' && (
        <div className="admin-card">
          <h2>Galeri Kegiatan</h2>
          <p style={{ color: 'var(--muted)' }}>
            Galeri DKV, TKR, dan Kegiatan adalah foto-foto dengan kategori tersebut di tabel photos.
            Tambah/hapus lewat tab <b>Foto Sekolah</b> dengan memilih kategori DKV / TKR / Kegiatan.
          </p>
          <div className="gallery-strip">
            {photos.filter((p) => ['dkv', 'tkr', 'kegiatan'].includes(p.category)).map((p) => (
              <figure key={p.id}>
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
            <ol className="steps">
              {steps.map((st) => (
                <li key={st.id}>
                  <b className="num">{String(st.step_number).padStart(2, '0')}</b>
                  <span style={{ flex: 1 }}><h3>{st.title}</h3><p>{st.description}</p></span>
                  <button className="btn btn-sm btn-danger" type="button" onClick={() => deleteStep(st.id)}>Hapus</button>
                </li>
              ))}
            </ol>
            <button className="btn" type="button" onClick={addStep} style={{ marginTop: 12 }}>+ Tambah Langkah</button>
            <h3 style={{ marginTop: 24 }}>Syarat Pendaftaran</h3>
            <ul className="reqs">
              {reqs.map((r) => (
                <li key={r.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  {r.requirement}
                  <button className="btn btn-sm btn-danger" type="button" onClick={() => deleteReq(r.id)}>Hapus</button>
                </li>
              ))}
            </ul>
            <button className="btn" type="button" onClick={addReq} style={{ marginTop: 12 }}>+ Tambah Syarat</button>
          </div>
        </div>
      )}

      {tab === 'Statistik & Kontak' && (
        <div className="admin-card">
          <h2>Statistik &amp; Kontak</h2>
          <p style={{ color: 'var(--muted)' }}>
            Statistik yang tampil di website (864 siswa, 92% lulusan, 120+ mitra, 48 guru) dan jam
            sekolah 07.00–15.30 saat ini masih dari data bawaan website. Untuk mengubahnya, edit
            tabel <code>settings</code> (alamat, telepon, email) di Supabase — statistik jumlah
            akan saya sambungkan ke tabel settings pada iterasi berikutnya bila tuan mau.
          </p>
          <p>Alamat saat ini: <b>{settings?.address || '—'}</b></p>
          <p>Telepon: <b>{settings?.phone || '—'}</b> • Email: <b>{settings?.email || '—'}</b></p>
        </div>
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
