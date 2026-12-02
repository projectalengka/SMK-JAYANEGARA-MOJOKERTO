import { getSiteData, waLink } from '../../lib/data';
import PpdbForm from './PpdbForm';

export const revalidate = 60;

export const metadata = {
  title: 'PPDB 2026/2027 — SMK Jayanegara',
  description: 'Pendaftaran Peserta Didik Baru SMK Jayanegara 2026/2027. Gelombang 1, kuota 240, Open House 12 Desember 2026.',
};

export default async function PpdbPage() {
  const data = await getSiteData();
  const s = data.settings;
  const ppdb = data.ppdb;

  return (
    <main>
      <section style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <span className="kicker">( Pendaftaran Peserta Didik Baru )</span>
          <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', marginTop: 10 }}>
            {ppdb.title}
          </h1>
          <p style={{ color: 'var(--muted)', maxWidth: 640 }}>
            {ppdb.wave_name} ({ppdb.wave_period}) • Kuota {ppdb.quota} siswa • Open House{' '}
            {ppdb.open_house_note} • Pengumuman via {ppdb.announcement_via}
          </p>
          <div className="ppdb-facts" style={{ maxWidth: 720 }}>
            <div className="ppdb-fact">
              <b>{ppdb.wave_name}</b>
              <span>{ppdb.wave_period}</span>
            </div>
            <div className="ppdb-fact">
              <b>Kuota {ppdb.quota}</b>
              <span>siswa baru</span>
            </div>
            <div className="ppdb-fact">
              <b>Open House</b>
              <span>{ppdb.open_house_note}</span>
            </div>
            <div className="ppdb-fact">
              <b>Status</b>
              <span>{ppdb.is_open ? 'Pendaftaran dibuka' : 'Pendaftaran ditutup'}</span>
            </div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap ppdb-grid">
          <div>
            <h2 style={{ fontSize: 26 }}>4 Langkah Pendaftaran</h2>
            <ol className="steps">
              {data.ppdbSteps.map((st) => (
                <li key={st.step_number}>
                  <b className="num">{String(st.step_number).padStart(2, '0')}</b>
                  <span>
                    <h3>{st.title}</h3>
                    <p>{st.description}</p>
                  </span>
                </li>
              ))}
            </ol>
            <h3 style={{ fontSize: 20, marginTop: 28 }}>Syarat Pendaftaran</h3>
            <ul className="reqs">
              {data.ppdbRequirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="form-note" style={{ marginTop: 20 }}>
              Butuh bantuan?{' '}
              <a
                href={waLink(
                  s.whatsapp_number,
                  'Halo SMK Jayanegara, saya mau bertanya tentang PPDB 2026/2027.'
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat panitia PPDB via WhatsApp →
              </a>{' '}
              (nomor yang tampil masih nomor contoh).
            </p>
          </div>
          <PpdbForm waNumber={s.whatsapp_number} majors={data.majors} />
        </div>
      </section>
    </main>
  );
}
