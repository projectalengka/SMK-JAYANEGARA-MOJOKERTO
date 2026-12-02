'use client';

import { useState } from 'react';

// Formulir PPDB: menyimpan ke Supabase (kalau dikonfigurasi) LEWAT /api/ppdb,
// lalu membuka WhatsApp dengan pesan pendaftaran yang sudah disusun.
export default function PpdbForm({ waNumber, majors }) {
  const [form, setForm] = useState({ name: '', origin: '', major: 'DKV', message: '' });
  const [status, setStatus] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.origin.trim()) {
      setStatus('Isi nama dan asal SMP/MTs dulu, ya.');
      return;
    }
    const text =
      `Halo SMK Jayanegara, saya mau mendaftar PPDB 2026/2027.\n` +
      `Nama: ${form.name}\nAsal SMP/MTs: ${form.origin}\nJurusan: ${form.major}` +
      (form.message ? `\nPesan: ${form.message}` : '');
    try {
      const res = await fetch('/api/ppdb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          origin_school: form.origin,
          major_code: form.major,
          message: form.message,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.saved) setStatus('✓ Pendaftaran tersimpan. Lanjutkan ke WhatsApp untuk mengirim pesan ke panitia.');
      else setStatus('Pendaftaran tidak tersimpan ke database (Supabase belum dikonfigurasi) — tetap lanjut ke WhatsApp.');
    } catch {
      setStatus('Tidak bisa menyimpan ke database — tetap lanjut ke WhatsApp.');
    }
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank');
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <h3>Formulir Pendaftaran</h3>
      <p style={{ color: 'var(--muted)', fontSize: 14.5 }}>
        Isi formulir ini — data tersimpan ke database PPDB, lalu WhatsApp terbuka dengan pesan
        pendaftaran yang sudah disusun.
      </p>
      <div className="field">
        <label htmlFor="ppdb-name">Nama lengkap</label>
        <input id="ppdb-name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Nama calon siswa" required />
      </div>
      <div className="field">
        <label htmlFor="ppdb-origin">Asal SMP/MTs</label>
        <input id="ppdb-origin" value={form.origin} onChange={(e) => update('origin', e.target.value)} placeholder="Contoh: SMPN 1 Yogyakarta" required />
      </div>
      <div className="field">
        <label htmlFor="ppdb-major">Pilihan jurusan</label>
        <select id="ppdb-major" value={form.major} onChange={(e) => update('major', e.target.value)}>
          {majors.map((m) => (
            <option key={m.code} value={m.code}>
              {m.code} — {m.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="ppdb-message">Pesan tambahan (opsional)</label>
        <textarea id="ppdb-message" value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Tulis pertanyaan atau pesan untuk panitia…" />
      </div>
      <button className="btn" type="submit" style={{ width: '100%', justifyContent: 'center' }}>
        Daftar &amp; Kirim via WhatsApp ↗
      </button>
      {status && <p className="form-note" role="status">{status}</p>}
    </form>
  );
}
