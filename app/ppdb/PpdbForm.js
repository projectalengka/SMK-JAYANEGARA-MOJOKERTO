'use client';

import { useState } from 'react';

// Formulir PPDB persis file awal: nama, asal SMP/MTs, pilihan jurusan
// (termasuk "Belum menentukan — minta info dulu"), pesan tambahan.
// Submit menyusun pesan persis format file awal lalu membuka WhatsApp.
// Data juga disimpan ke Supabase lewat /api/ppdb kalau dikonfigurasi.
const WA_SVG = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.82 9.82 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88m8.42-18.3A11.82 11.82 0 0 0 12.04 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41" />
  </svg>
);

export default function PpdbForm({ waNumber, formTitle }) {
  const [form, setForm] = useState({
    name: '',
    origin: '',
    major: 'DKV — Desain Komunikasi Visual',
    message: '',
  });
  const [status, setStatus] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    const nama = form.name.trim();
    const asal = form.origin.trim();
    const jur = form.major;
    const pesan = form.message.trim();
    // Format pesan persis file awal.
    const lines = ['Halo Panitia PPDB SMK Jayanegara, saya ingin mendaftar PPDB 2026/2027.', ''];
    lines.push('Nama calon siswa: ' + (nama || '-'));
    lines.push('Asal SMP/MTs: ' + (asal || '-'));
    lines.push('Pilihan jurusan: ' + jur);
    if (pesan) lines.push('Pesan tambahan: ' + pesan);
    lines.push('');
    lines.push('Mohon info langkah selanjutnya. Terima kasih.');
    // Simpan ke database kalau Supabase dikonfigurasi (tidak menghalangi WA).
    // Pilihan "Belum menentukan" TIDAK dikirim ke API: API hanya menerima
    // DKV/TKR, jadi pengiriman itu selalu gagal dan pesannya menyesatkan
    // ("Supabase belum dikonfigurasi"). Pendaftar yang belum menentukan
    // jurusan tetap lanjut ke WhatsApp untuk bertanya dulu.
    const majorCode = jur.startsWith('DKV') ? 'DKV' : jur.startsWith('TKR') ? 'TKR' : 'BELUM';
    if (majorCode === 'BELUM') {
      setStatus('Pilihan jurusan belum ditentukan — pendaftaran tidak disimpan ke database, lanjut ke WhatsApp untuk bertanya dulu.');
    } else {
      try {
        const res = await fetch('/api/ppdb', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: nama, origin_school: asal, major_code: majorCode, message: pesan }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.saved) setStatus('✓ Pendaftaran tersimpan. Lanjutkan ke WhatsApp untuk mengirim pesan ke panitia.');
        else setStatus(`Pendaftaran tidak tersimpan ke database (${json.error || 'gagal menyimpan'}) — tetap lanjut ke WhatsApp.`);
      } catch {
        setStatus('Tidak bisa menyimpan ke database — tetap lanjut ke WhatsApp.');
      }
    }
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  }

  // Judul form: bagian setelah " — " tetap ber-gradasi orange seperti semula.
  const titleParts = (formTitle || 'Formulir Singkat — Kirim via WhatsApp').split(' — ');

  return (
    <>
      <h3>
        {titleParts[0]}
        {titleParts[1] ? (
          <> — <span className="grad">{titleParts.slice(1).join(' — ')}</span></>
        ) : null}
      </h3>
      <form className="pform" id="ppdbForm" onSubmit={submit}>
        <div>
          <label htmlFor="ppdbNama">Nama Calon Siswa</label>
          <input
            id="ppdbNama"
            type="text"
            placeholder="Contoh: Rizky Pratama"
            autoComplete="name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="ppdbAsal">Asal SMP / MTs</label>
          <input
            id="ppdbAsal"
            type="text"
            placeholder="Contoh: SMP Negeri 1 Mojokerto"
            value={form.origin}
            onChange={(e) => update('origin', e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="ppdbJurusan">Pilihan Jurusan</label>
          <select id="ppdbJurusan" value={form.major} onChange={(e) => update('major', e.target.value)}>
            <option value="DKV — Desain Komunikasi Visual">DKV — Desain Komunikasi Visual</option>
            <option value="TKR — Teknik Kendaraan Ringan">TKR — Teknik Kendaraan Ringan</option>
            <option value="Belum menentukan — minta info dulu">Belum menentukan — minta info dulu</option>
          </select>
        </div>
        <div>
          <label htmlFor="ppdbPesan">Pesan Tambahan (opsional)</label>
          <textarea
            id="ppdbPesan"
            placeholder="Contoh: Mau tanya beasiswa prestasi / biaya / jadwal tes"
            value={form.message}
            onChange={(e) => update('message', e.target.value)}
          />
        </div>
        <button type="submit" className="btn-wa-big">
          {WA_SVG} Kirim Pendaftaran via WhatsApp
        </button>
        <p className="pnote">
          Tombol di atas membuka WhatsApp dengan pesan yang sudah terisi otomatis — tinggal tekan
          kirim di aplikasi WA.
        </p>
        {status && (
          <p className="form-note" role="status">
            {status}
          </p>
        )}
      </form>
    </>
  );
}
