import Image from 'next/image';
import Link from 'next/link';
import { getSiteData, WA_CHAT_MESSAGE, waLink } from '../lib/data';
import Showcase from './components/Showcase';
import Majors from './components/Majors';

export const revalidate = 60; // segarkan data Supabase paling cepat tiap 60 detik

const MARQUEE_ITEMS = [
  'Pendaftaran Dibuka',
  'PPDB 2026/2027',
  'DKV — Desain Komunikasi Visual',
  'TKR — Teknik Kendaraan Ringan',
  'Open House — Sabtu, 12 Des 2026',
];

function Chars({ word }) {
  return (
    <>
      {word.split('').map((ch, i) => (
        <span key={i} className="ch">
          {ch}
        </span>
      ))}
    </>
  );
}

// REDESIGN (branch desain-baru): beranda dipecah jadi "halaman-halaman"
// setinggi layar penuh — satu konten per halaman, scroll-snap proximity
// membantu pindah halaman tanpa menumpuk. Logika & konten tetap sama persis.
export default async function Home() {
  const data = await getSiteData();
  const s = data.settings;
  const ppdb = data.ppdb;
  const wa = waLink(s.whatsapp_number, WA_CHAT_MESSAGE);

  return (
    <main>
      {/* HALAMAN 1 — HERO */}
      <section className="hero snap-page hero-page" id="beranda">
        <div className="hero-bg" aria-hidden="true">
          <Image src={s.hero_photo_url || '/images/sekolah.jpg'} alt="" fill sizes="100vw" priority />
        </div>
        <div className="blob" aria-hidden="true" />
        <div className="hero-in">
          <div className="hero-eyebrow" id="heroEyebrow">
            <span className="eline" aria-hidden="true" />
            <span className="txt">
              SMK <b>Jayanegara</b> — Sekolah Kejuruan Mojokerto
            </span>
            <span className="eline" aria-hidden="true" />
          </div>
          <div className="hero-ppdb-row" id="heroPpdbRow">
            <Link className="ppdb-badge magnet" href="/ppdb">
              <i aria-hidden="true" /> PPDB 2026/2027 <em>— Gelombang 1 Dibuka ↗</em>
            </Link>
          </div>

          <div className="slogan-stage" id="sloganStage">
            <div className="orbit-badge" aria-hidden="true">
              <svg className="ob-spin" viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <path id="obCircle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text>
                  <textPath href="#obCircle">Handal • Berkarakter • Jayanegara • </textPath>
                </text>
              </svg>
              <span className="ob-core">✦</span>
            </div>
            <h1 className="giant" aria-label="Handal Berkarakter — slogan SMK Jayanegara">
              <span className="g-row g-row1" id="gRow1">
                <span className="word word-solid" aria-hidden="true">
                  <Chars word="HANDAL" />
                </span>
                <span className="g-spark" aria-hidden="true">✦</span>
              </span>
              <span className="g-row g-row2" id="gRow2">
                <span className="word word-grad" aria-hidden="true">
                  <Chars word="BERKARAKTER" />
                </span>
              </span>
            </h1>
            <svg className="slogan-underline" viewBox="0 0 620 22" aria-hidden="true">
              <path id="sloganPath" d="M6 14 C 140 4, 300 20, 614 8" />
            </svg>
            <div className="slogan-note" aria-hidden="true">
              <span className="hot">✦ Slogan Sekolah</span>
              <span>Terampil Berkarya</span>
              <span>Disiplin Berkarakter</span>
            </div>
          </div>

          <div className="slogan-meta" id="sloganMeta">
            <p>
              Bukan sekadar kata di dinding — <b>Handal</b> berarti tangan yang terampil berkarya,{' '}
              <b className="grad-t">Berkarakter</b> berarti sikap yang siap dipercaya. Di Jayanegara,
              keduanya dilatih setiap hari: praktik nyata di studio &amp; bengkel, dibimbing mentor industri.
            </p>
            <div className="slogan-actions">
              <Link className="btn-hero primary magnet" href="/ppdb">
                <span>Daftar PPDB Sekarang</span>
                <small>Gel. 1 ↗</small>
              </Link>
              <Link className="btn-hero ghost magnet" href="#jurusan">
                <span>Jelajahi 2 Jurusan</span>
                <small>DKV • TKR ↓</small>
              </Link>
            </div>
          </div>

          <div className="pathways" id="pathways">
            <Link className="pathway" href="#jurusan">
              <Image src="/images/dkv.jpg" alt="Siswa DKV praktik desain" width={168} height={168} />
              <span className="pw-txt">
                <b>
                  DKV <em>✦ Kreatif</em>
                </b>
                <span>Desain Komunikasi Visual — studio, ilustrasi &amp; fotografi</span>
              </span>
              <span className="pw-arr" aria-hidden="true">→</span>
            </Link>
            <Link className="pathway" href="#jurusan">
              <Image src="/images/tkr.jpg" alt="Siswa TKR praktik otomotif" width={168} height={168} />
              <span className="pw-txt">
                <b>
                  TKR <em>✦ Terampil</em>
                </b>
                <span>Teknik Kendaraan Ringan — bengkel, mesin &amp; diagnostik</span>
              </span>
              <span className="pw-arr" aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="hero-meta">
            <span>Scroll untuk menjelajah ↓</span>
            <span>Handal • Berkarakter</span>
            <span>©2026 SMK Jayanegara</span>
          </div>
        </div>
      </section>

      {/* Pita pemisah (bukan halaman snap — strip tipis antar halaman) */}
      <div className="divider" aria-hidden="true">
        <div className="dcirc" id="dividerCirc">
          <i />
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" id="mqTrack">
          {[0, 1].map((half) =>
            MARQUEE_ITEMS.map((item) => (
              <span key={`${half}-${item}`}>
                {item} <em>✦</em>
              </span>
            )),
          )}
        </div>
      </div>

      {/* HALAMAN 2 — TENTANG / STATEMENT */}
      <section className="statement snap-page snap-center" id="tentang">
        <span className="kicker st-kicker">( 01 — Tentang )</span>
        <span className="st-num" aria-hidden="true">
          01
        </span>
        <h2>
          <span className="rl">
            <span dangerouslySetInnerHTML={{ __html: data.statement.title_line1 }} />
          </span>
          <span className="rl">
            <span dangerouslySetInnerHTML={{ __html: data.statement.title_line2 }} />
          </span>
        </h2>
        <p id="statementText">{data.statement.text}</p>
        <small>{data.statement.note}</small>
      </section>

      {/* HALAMAN 3 — CAMPUS SHOWCASE */}
      <section className="snap-page campus-page" id="kampus">
        <div className="sec-head reveal">
          <div>
            <span className="kicker">( 02 — Kampus )</span>
            <h2>
              <span className="rl">
                <span>Jelajahi</span>
              </span>
              <span className="rl">
                <span>
                  Sekolah <span className="grad">Kita</span>
                </span>
              </span>
            </h2>
          </div>
          <p>
            Gedung utama, ruang kelas, dan lapangan — tiga sisi SMK Jayanegara. Klik foto kecil
            untuk menukarnya jadi foto utama.
          </p>
        </div>
        <Showcase photos={data.photos.showcase} />
      </section>

      {/* HALAMAN 4 — JURUSAN */}
      <div className="snap-page jurusan-page" id="jurusan">
        <div className="sec-head reveal">
          <div>
            <span className="kicker">( 03 — Jurusan )</span>
            <h2>
              <span className="rl">
                <span>Dua Jurusan,</span>
              </span>
              <span className="rl">
                <span>
                  Dua <span className="grad">Masa</span>
                </span>
              </span>
              <span className="rl">
                <span>
                  <span className="grad">Depan</span>
                </span>
              </span>
            </h2>
          </div>
          <p>
            Pilih jalurmu: berkarya di industri kreatif bersama DKV, atau menguasai teknologi otomotif
            bersama TKR. Klik jurusan untuk melihat yang dipelajari &amp; prospek kerjanya.
          </p>
        </div>
        <Majors majors={data.majors} photos={data.photos} />
      </div>

      {/* HALAMAN 5 — GALERI PER JURUSAN */}
      <div className="snap-page gj-page" id="galeri-jurusan">
        <div className="sec-head reveal">
          <div>
            <span className="kicker">( 04 — Galeri Jurusan )</span>
            <h2>
              <span className="rl">
                <span>Intip</span>
              </span>
              <span className="rl">
                <span>Kegiatannya</span>
              </span>
              <span className="rl">
                <span>
                  <span className="grad">Sendiri</span>
                </span>
              </span>
            </h2>
          </div>
          <p>
            Setiap jurusan punya halaman galerinya sendiri — dan gayanya beda. DKV tampil seperti
            moodboard studio, TKR tampil seperti blueprint bengkel. Klik untuk membuka, ada 4 foto
            kegiatan di dalamnya.
          </p>
        </div>
        <section className="gj-grid">
          <Link className="gj-card light reveal" href="/galeri/dkv" aria-label="Buka galeri kegiatan DKV">
            <span className="gj-count">4 FOTO ✦</span>
            <span className="gj-fan">
              <Image src="/images/dkv.jpg" alt="" width={400} height={300} />
              <Image src="/images/basket.jpg" alt="" width={400} height={300} />
              <Image src="/images/dkv-lab.jpg" alt="" width={400} height={300} />
            </span>
            <span className="gj-tag">Galeri DKV — Desain Komunikasi Visual</span>
            <h3>
              Moodboard
              <br />
              Studio
            </h3>
            <p>
              Polaroid miring, selotip, dan palet warna — galeri rasa papan inspirasi anak desain.
              Isinya: ilustrasi digital, lab layout, kelas fotografi, dan review karya bareng tim.
            </p>
            <span className="gj-open">
              <span className="circ">→</span> Buka Halaman Galeri DKV
            </span>
          </Link>
          <Link className="gj-card dark reveal" href="/galeri/tkr" aria-label="Buka galeri kegiatan TKR">
            <span className="gj-count">4 FOTO ✦</span>
            <span className="gj-fan">
              <Image src="/images/tkr.jpg" alt="" width={400} height={300} />
              <Image src="/images/dkv-tim.jpg" alt="" width={400} height={300} />
              <Image src="/images/tkr-mesin.jpg" alt="" width={400} height={300} />
            </span>
            <span className="gj-tag">Galeri TKR — Teknik Kendaraan Ringan</span>
            <h3>
              Blueprint
              <br />
              Bengkel
            </h3>
            <p>
              Grid teknis, bracket sudut, dan kode spesifikasi — galeri rasa gambar kerja bengkel.
              Isinya: pemindah tenaga, overhaul mesin, ganti ban, dan sistem rem.
            </p>
            <span className="gj-open">
              <span className="circ">→</span> Buka Halaman Galeri TKR
            </span>
          </Link>
        </section>
      </div>

      {/* HALAMAN 6 — STATISTIK */}
      <section className="snap-page stats-page snap-center" id="stats">
        <div className="stats-head reveal">
          <span className="kicker">( 05 — Statistik )</span>
          <h2>
            Jayanegara dalam <span className="grad">Angka</span>
          </h2>
        </div>
        <div className="stats">
          {data.stats.map((st) => (
            <div className="stat reveal" key={st.label}>
              <b>
                <span className="count" data-to={st.value}>
                  0
                </span>
                {st.suffix ? <em>{st.suffix}</em> : null}
              </b>
              <span dangerouslySetInnerHTML={{ __html: st.label }} />
            </div>
          ))}
        </div>
        <div className="stats-foot reveal">
          <span>Akreditasi A</span>
          <span>Sejak 1998</span>
          <span>2 Jurusan — DKV &amp; TKR</span>
        </div>
      </section>

      {/* HALAMAN 7 — KEHIDUPAN SEKOLAH / GALERI */}
      <div className="snap-page life-page" id="galeri">
        <div className="sec-head reveal">
          <div>
            <span className="kicker">( 06 — Kehidupan )</span>
            <h2>
              <span className="rl">
                <span>Hari-Hari</span>
              </span>
              <span className="rl">
                <span>
                  Di <span className="grad">Jayanegara</span>
                </span>
              </span>
            </h2>
          </div>
          <p>
            Suasana kelas, ruang praktik, dan lapangan di SMK Jayanegara. Geser strip foto ke
            samping — setiap foto bergerak mengikuti scroll-mu.
          </p>
        </div>
        <section className="gallery">
          {data.photos.kegiatan.map((p) => (
            <div className="gcard reveal" key={p.image_url}>
              <Image src={p.image_url} alt={p.image_alt || p.title} width={600} height={440} data-plx />
              <label>{p.label}</label>
              <p>
                <b>{p.title}</b>
                {p.caption}
              </p>
            </div>
          ))}
        </section>
      </div>

      {/* HALAMAN 8 — PPDB */}
      <div className="snap-page ppdb-page" id="ppdb">
        <div className="sec-head reveal">
          <div>
            <span className="kicker">( 07 — PPDB 2026/2027 )</span>
            <h2>
              <span className="rl">
                <span>Empat Langkah</span>
              </span>
              <span className="rl">
                <span>
                  Masuk <span className="grad">Sini</span>
                </span>
              </span>
            </h2>
          </div>
          <p>
            Gelombang 1: 1 Des 2026 — 31 Jan 2027. Kuota 240 siswa untuk DKV &amp; TKR. Beasiswa
            prestasi &amp; afirmasi tersedia — tanyakan ke panitia.
          </p>
        </div>
        <section className="timeline">
          <div className="tl-grid">
            {data.ppdbSteps.map((st, i) => (
              <div key={st.step_number} className={`tl reveal${i === 0 ? ' active' : ''}`}>
                <div className="dot">{String(st.step_number).padStart(2, '0')}</div>
                <h4>{st.title}</h4>
                <p>{st.description}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="ppdb-actions reveal">
          <Link className="btn-ppdb magnet" href="/ppdb">
            Buka Halaman PPDB Khusus <span aria-hidden="true">→</span>
          </Link>
          <a className="btn-wa magnet" href={wa} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.82 9.82 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88m8.42-18.3A11.82 11.82 0 0 0 12.04 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41" />
            </svg>{' '}
            Chat Panitia via WhatsApp
          </a>
        </div>
      </div>

      {/* HALAMAN 9 — TESTIMONI */}
      <section className="quote snap-page snap-center" id="testimoni">
        <span className="kicker">( 08 — Testimoni )</span>
        <span className="q-mark" aria-hidden="true">
          &ldquo;
        </span>
        <blockquote dangerouslySetInnerHTML={{ __html: data.quote.text_html }} />
        <cite>{data.quote.cite}</cite>
      </section>

      {/* HALAMAN 10 — CTA / DAFTAR */}
      <section className="snap-page cta-page snap-center" id="daftar">
        <div className="cta reveal">
          <span className="cta-kicker">( 09 — Daftar )</span>
          <div>
            <h2>
              Mulai
              <br />
              Dari Sini.
            </h2>
            <p>
              Datang ke Open House — Sabtu, 12 Desember 2026, pukul 08.00–12.00 WIB. Keliling sekolah,
              coba praktik di studio DKV &amp; bengkel TKR, dan ngobrol langsung dengan guru &amp; siswa.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn-white magnet" href="/ppdb">
              Daftar PPDB ↗
            </Link>
            <a href={wa} target="_blank" rel="noopener noreferrer">
              <button className="btn-ghostw magnet" type="button">
                Tanya via WhatsApp
              </button>
            </a>
          </div>
          <div className="cta-chips">
            <span>Gelombang 1 Dibuka</span>
            <span>Kuota 240 Siswa</span>
            <span>Open House 12 Des 2026</span>
          </div>
        </div>
      </section>
    </main>
  );
}
