import Link from 'next/link';
import Image from 'next/image';
import { getSiteData, WA_CHAT_MESSAGE, waLink, titleLines, capWord } from '../../lib/data';
import PpdbForm from './PpdbForm';

export const revalidate = 60;

export const metadata = {
  title: 'PPDB 2026/2027 — SMK Jayanegara',
  description: 'Pendaftaran Peserta Didik Baru SMK Jayanegara 2026/2027. Gelombang 1, kuota 240, Open House 12 Desember 2026.',
};

// Halaman PPDB khusus persis file awal (.ppage): kartu info gelombang /
// kuota / open house, 4 langkah versi halaman PPDB, syarat pendaftaran,
// formulir singkat → WhatsApp, foto gedung + ajakan "Masih Ragu?".
export default async function PpdbPage() {
  const data = await getSiteData();
  const s = data.settings;
  const ppdb = data.ppdb;
  const wa = waLink(s.whatsapp_number, WA_CHAT_MESSAGE);
  const schoolShort = capWord((s.school_name || 'SMK Jayanegara').replace(/^SMK\s*/i, '').trim() || 'Jayanegara');
  const sloganTitle = (s.slogan || 'HANDAL BERKARAKTER').split(/\s+/).filter(Boolean).map(capWord).join(' • ');
  const majorNames = data.majors.map((m) => `${m.code} — ${m.name}`).join(' & ');
  const pageTitleLines = titleLines(ppdb.page_title);
  const ctaTitleLines = titleLines(ppdb.cta_title);
  // Kata angka 1-10 untuk judul langkah ("Empat Langkah…").
  const numWord = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'][data.ppdbSteps.length] || String(data.ppdbSteps.length);

  return (
    <main>
      <div className="ppage open" id="ppdbPage" aria-hidden="false" data-lenis-prevent>
        <div className="ppage-bar">
          <Link className="gback" href="/" style={{ background: 'var(--ink)', color: '#FFF6EC' }}>
            ← Kembali
          </Link>
          <span className="gtitle">PPDB — SMK {schoolShort}</span>
          <span className="ppage-badge">{ppdb.is_open ? `${ppdb.wave_name} Dibuka`.toUpperCase() : 'PENDAFTARAN DITUTUP'}</span>
        </div>
        <div className="ppage-body">
          <div className="ppage-head">
            <span className="kicker">( {ppdb.title} — Penerimaan Peserta Didik Baru )</span>
            <h2>
              {pageTitleLines.map((l, i, arr) => (
                <span key={i}>
                  {i === 0 ? l : <span className="grad">{l}</span>}
                  {i < arr.length - 1 && <br />}
                </span>
              ))}
            </h2>
            <p>{ppdb.page_intro}</p>
          </div>

          <div className="ppage-info">
            <div className="pinfo">
              <b>
                Gelombang <em>{(ppdb.wave_name || 'Gelombang 1').replace(/^Gelombang\s*/i, '')}</em>
              </b>
              <span>
                {ppdb.wave_period_long}. Gelombang 2 dibuka jika kuota masih tersedia.
              </span>
            </div>
            <div className="pinfo">
              <b>
                <em>{ppdb.quota}</em> Siswa
              </b>
              <span>
                Kuota total untuk dua jurusan: {majorNames}.
              </span>
            </div>
            <div className="pinfo">
              <b>
                Open <em>House</em>
              </b>
              <span>
                {ppdb.open_house_long}. Keliling studio DKV &amp; bengkel TKR, ngobrol langsung
                dengan guru.
              </span>
            </div>
          </div>

          <div className="ppage-grid">
            <div className="pcard">
              <h3>
                {numWord} Langkah <span className="grad">Pendaftaran</span>
              </h3>
              <ol className="psteps">
                {data.ppdbPageSteps.map((st) => (
                  <li key={st.step_number}>
                    <b className="num2">{String(st.step_number).padStart(2, '0')}</b>
                    <span>
                      <b>{st.title}</b>
                      {st.description}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="pcard dark">
              <h3>
                Syarat <span className="grad">Pendaftaran</span>
              </h3>
              <ul className="preq">
                {data.ppdbRequirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p style={{ fontSize: '13.5px', lineHeight: 1.8, marginTop: 18, color: 'rgba(255,243,230,.75)' }}>
                {ppdb.scholarship_note}
              </p>
            </div>
          </div>

          <div className="ppage-grid">
            <div className="pcard">
              <PpdbForm waNumber={s.whatsapp_number} formTitle={ppdb.form_title} />
            </div>
            <div>
              <figure className="hero-img" style={{ borderRadius: 26, height: 300 }}>
                <Image
                  src="/images/sekolah.jpg"
                  alt="Gedung utama SMK Jayanegara"
                  width={800}
                  height={400}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <figcaption>
                  ✦ <b>SMK {schoolShort}</b> — {sloganTitle}
                </figcaption>
              </figure>
              <div className="ppage-cta">
                <div>
                  <h3>
                    {ctaTitleLines.map((l, i, arr) => (
                      <span key={i}>
                        {l}
                        {i < arr.length - 1 && <br />}
                      </span>
                    ))}
                  </h3>
                  <p>{ppdb.cta_text}</p>
                </div>
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <button className="btn-white magnet" type="button">
                    Chat Panitia ↗
                  </button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
