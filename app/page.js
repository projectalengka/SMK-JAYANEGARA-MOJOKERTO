import Image from 'next/image';
import Link from 'next/link';
import { getSiteData } from '../lib/data';
import Showcase from './components/Showcase';

export const revalidate = 60; // segarkan data Supabase paling cepat tiap 60 detik

export default async function Home() {
  const data = await getSiteData();
  const s = data.settings;
  const ppdb = data.ppdb;

  return (
    <main>
      {/* HERO — slogan stage */}
      <section className="hero">
        <div className="wrap">
          <Link className="ppdb-badge" href="/ppdb">
            <i aria-hidden="true" /> {ppdb.title} <em>— {ppdb.wave_name} Dibuka ↗</em>
          </Link>
          <h1 className="giant" aria-label="Handal Berkarakter — slogan SMK Jayanegara">
            HANDAL{' '}
            <span className="inline-photo" aria-hidden="true">
              <Image src={s.hero_photo_url || '/images/sekolah.jpg'} alt="" width={520} height={260} priority />
            </span>
            <br />
            <span className="grad-word">BERKARAKTER</span>
          </h1>
          <div className="slogan-note" aria-hidden="true">
            <span className="hot">✦ Slogan Sekolah</span>
            <span>Terampil Berkarya</span>
            <span>Disiplin Berkarakter</span>
          </div>
          <div className="orbit-badge" aria-hidden="true">✦</div>
          <div className="slogan-meta">
            <p>
              Bukan sekadar kata di dinding — <b>Handal</b> berarti tangan yang terampil berkarya,{' '}
              <b>Berkarakter</b> berarti sikap yang siap dipercaya. Di Jayanegara, keduanya dilatih setiap
              hari: praktik nyata di studio &amp; bengkel, dibimbing mentor industri.
            </p>
            <div className="slogan-actions">
              <Link className="btn" href="/ppdb">
                Daftar PPDB Sekarang <small>Gel. 1 ↗</small>
              </Link>
              <Link className="btn ghost" href="#jurusan">
                Jelajahi 2 Jurusan <small>DKV • TKR ↓</small>
              </Link>
            </div>
          </div>

          <div className="pathways">
            {data.majors.map((m) => (
              <Link key={m.code} className="pathway" href="#jurusan">
                <Image src={m.cover_photo_url || '/images/sekolah.jpg'} alt={m.name} width={168} height={168} />
                <span className="pw-txt">
                  <b>{m.code} <em>✦</em></b>
                  <span>{m.name} — {m.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MARQUEE — strip berjalan, kecepatan merespons scroll */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <div className="marquee-half" key={half}>
              {['HANDAL', 'BERKARAKTER', 'DKV', 'TKR', 'PPDB 2026/2027', 'SMK JAYANEGARA'].map((item) => (
                <span key={item}>
                  {item} <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* CAMPUS SHOWCASE */}
      <section id="showcase">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <span className="kicker">( Jelajahi Sekolah )</span>
              <h2>
                Dari <span className="grad-text">Berbagai Sisi</span>
              </h2>
            </div>
            <p>
              3 foto cukup — 1 utama, 2 pelengkap. Klik foto pelengkap untuk menjadikannya foto utama.
            </p>
          </div>
          <div className="showcase-grid">
            <Showcase photos={data.photos.showcase} />
            <div>
              <div className="hours-note" style={{ marginTop: 0 }}>
                <span>
                  <b>Jam Sekolah</b>
                  <br />
                  {data.schoolHours}
                </span>
                <span>
                  <b>Est. {s.established_year}</b>
                  <br />
                  Akreditasi {s.accreditation}
                </span>
              </div>
              <div className="hours-note">
                <span>
                  <b>Alamat</b>
                  <br />
                  {s.address}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATEMENT */}
      <section className="statement reveal">
        <div className="wrap">
          <span className="kicker">( Filosofi Kami )</span>
          <h2>
            “{s.tagline}”
          </h2>
          <p style={{ color: 'var(--muted)' }}>
            70% waktu belajar adalah praktik — di studio desain dan bengkel otomotif, bukan hanya di
            ruang teori. Lulusan kami siap kerja, siap kuliah, dan siap wirausaha.
          </p>
        </div>
      </section>

      {/* STATISTIK */}
      <section className="stats" aria-label="Statistik sekolah">
        {data.stats.map((st) => (
          <div className="stat reveal" key={st.label}>
            <b>
              {st.value}
              <em>{st.suffix}</em>
            </b>
            <span>{st.label}</span>
          </div>
        ))}
      </section>

      {/* JURUSAN */}
      <section id="jurusan">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <span className="kicker">( 01 — Jurusan )</span>
              <h2>
                Dua Jurusan, <span className="grad-text">Dua Jalan Karier</span>
              </h2>
            </div>
            <p>Pilih jurusanmu — masing-masing dengan galeri kegiatan 4 foto.</p>
          </div>
          <div className="major-grid">
            {data.majors.map((m, i) => (
              <article key={m.code} className={`major-card reveal ${i === 1 ? 'dark' : ''}`}>
                <Image src={m.cover_photo_url || '/images/sekolah.jpg'} alt={m.name} width={800} height={480} />
                <div className="major-body">
                  <span className="kicker">{m.code}</span>
                  <h3>{m.name}</h3>
                  <p>{m.description}</p>
                  <p className="prospects">
                    <b>Prospek:</b> {m.prospects}
                  </p>
                  <div style={{ marginTop: 18 }}>
                    <Link className="btn" href="/ppdb">
                      Daftar {m.code} ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Galeri per jurusan */}
          {data.majors.map((m) => (
            <div key={`gal-${m.code}`} className="reveal" style={{ marginTop: 36 }}>
              <h3 style={{ fontSize: 22 }}>
                Galeri {m.code} — {m.name}
              </h3>
              <div className="gallery-strip">
                {(data.photos[m.code.toLowerCase()] || []).map((p) => (
                  <figure key={p.image_url}>
                    <Image src={p.image_url} alt={p.title} width={400} height={300} />
                    <figcaption>
                      {p.title}
                      <small>{p.caption}</small>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* KEHIDUPAN SEKOLAH */}
      <section id="kehidupan">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <span className="kicker">( 02 — Kehidupan Sekolah )</span>
              <h2>
                Hari-Hari <span className="grad-text">Di Jayanegara</span>
              </h2>
            </div>
            <p>Suasana kelas, ruang praktik, dan lapangan di SMK Jayanegara.</p>
          </div>
          <div className="life-grid">
            {data.photos.kegiatan.map((p) => (
              <article className="life-card reveal" key={p.image_url}>
                <Image src={p.image_url} alt={p.title} width={600} height={440} />
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.caption}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="hours-note">
            <span>
              <b>Jam sekolah: {data.schoolHours}</b>
            </span>
            <span>
              <b>70% praktik</b> &amp; PKL di 120+ mitra industri
            </span>
          </div>
        </div>
      </section>

      {/* PPDB RINGKAS */}
      <section className="ppdb-section" id="ppdb">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <span className="kicker">( 03 — PPDB )</span>
              <h2>{ppdb.title}</h2>
            </div>
            <p>
              {ppdb.wave_name} ({ppdb.wave_period}) • Kuota {ppdb.quota} siswa • Open House {ppdb.open_house_note}
            </p>
          </div>
          <div className="ppdb-grid">
            <div>
              <div className="ppdb-facts reveal">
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
                  <b>Pengumuman</b>
                  <span>via {ppdb.announcement_via}</span>
                </div>
              </div>
              <ol className="steps reveal">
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
            </div>
            <div>
              <h3 style={{ fontSize: 20 }}>Syarat Pendaftaran</h3>
              <ul className="reqs">
                {data.ppdbRequirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link className="btn" href="/ppdb">
                  Buka Halaman PPDB ↗
                </Link>
                <a
                  className="btn light"
                  href={`https://wa.me/${s.whatsapp_number}?text=${encodeURIComponent('Halo SMK Jayanegara, saya mau bertanya tentang PPDB 2026/2027.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat Panitia PPDB
                </a>
              </div>
              <p className="form-note">
                Nomor WhatsApp panitia yang tampil di sini masih nomor contoh — akan diganti dengan
                nomor asli setelah panitia memberikannya.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="cta reveal">
        <h2>Siap Jadi Bagian dari Jayanegara?</h2>
        <p>
          Daftarkan dirimu di {ppdb.title} — {ppdb.wave_name}, kuota {ppdb.quota} siswa. Praktik 70%,
          mentor industri, dan karakter yang siap dipercaya.
        </p>
        <Link className="btn light" href="/ppdb">
          Daftar PPDB Sekarang ↗
        </Link>
      </div>

      {/* FOOTER */}
      <footer className="site-footer reveal">
        <div className="footer-grid">
          <div>
            <h3>
              SMK <span className="grad-text">JAYANEGARA</span>
            </h3>
            <p>
              {s.tagline}. {s.address}. Jam sekolah {data.schoolHours}.
            </p>
          </div>
          <div>
            <h3>Jurusan</h3>
            {data.majors.map((m) => (
              <Link key={m.code} href="#jurusan">
                {m.code} — {m.name}
              </Link>
            ))}
            <Link href="/ppdb">PPDB 2026/2027</Link>
          </div>
          <div>
            <h3>Tautan</h3>
            <Link href="/#showcase">Sekolah Kami</Link>
            <Link href="/#kehidupan">Kehidupan Sekolah</Link>
            <Link href="/admin">Administrator</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 SMK Jayanegara — Handal Berkarakter.</span>
          <span>Foto di website ini adalah foto representatif.</span>
        </div>
      </footer>
    </main>
  );
}
