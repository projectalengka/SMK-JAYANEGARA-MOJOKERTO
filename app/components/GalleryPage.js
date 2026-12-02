'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Lightbox from './Lightbox';

// Halaman galeri fullscreen persis file awal (.gpage): DKV tampil
// seperti moodboard studio (polaroid miring + selotip + palet warna),
// TKR seperti blueprint bengkel (grid teknis + bracket + kode spesifikasi).
// Klik foto membuka lightbox; ada tombol silang ke galeri satunya.
export default function GalleryPage({ code, title, subtitle, intro, items, other }) {
  const [open, setOpen] = useState(false);
  const [lbIdx, setLbIdx] = useState(null);

  // Masuk dengan animasi slide-up seperti overlay file awal (.gpage.open).
  useEffect(() => {
    const t = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const isDkv = code === 'dkv';

  return (
    <div className={`gpage${open ? ' open' : ''}`} id={`gpage-${code}`} aria-hidden={open ? 'false' : 'true'} data-lenis-prevent>
      <div className="gpage-bar">
        <Link className="gback" href="/">
          ← Kembali
        </Link>
        <span className="gtitle">Galeri Kegiatan — {code.toUpperCase()}</span>
        <span className="gcount">4 FOTO</span>
      </div>
      <div className="gpage-body">
        <div className="gpage-head">
          <span className="kicker">( Galeri {code.toUpperCase()} — {title} )</span>
          <h2>
            {subtitle[0]}
            <br />
            <span className="grad">{subtitle[1]}</span>
          </h2>
          <p>{intro}</p>
        </div>

        {isDkv ? (
          <div className="mood">
            <span className="bgword" aria-hidden="true">DKV</span>
            {items.map((p, i) => (
              <figure
                key={p.image_url}
                className={`pola gitem m${i + 1}`}
                style={{ '--d': `${0.05 + i * 0.13}s` }}
                data-gal={code}
                data-idx={i}
                tabIndex={0}
                role="button"
                aria-label={`Perbesar foto ${p.title.toLowerCase()}`}
                onClick={() => setLbIdx(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLbIdx(i);
                  }
                }}
              >
                <span className="tape" aria-hidden="true" />
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt={p.image_alt || p.title} />
                </div>
                <figcaption>
                  <span className="pnum">/0{i + 1}</span>
                  <span>
                    <b>{p.title}</b>
                    <span>{p.caption}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="blue">
            {items.map((p, i) => (
              <figure
                key={p.image_url}
                className="bcell gitem"
                style={{ '--d': `${0.05 + i * 0.13}s` }}
                data-gal={code}
                data-idx={i}
                tabIndex={0}
                role="button"
                aria-label={`Perbesar foto ${p.title.toLowerCase()}`}
                onClick={() => setLbIdx(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLbIdx(i);
                  }
                }}
              >
                <span className="spec">
                  <span>{p.spec}</span>
                  <em>{p.spec_label}</em>
                </span>
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt={p.image_alt || p.title} />
                </div>
                <figcaption>
                  <span className="bnum">0{i + 1}</span>
                  <span>
                    <b>{p.title}</b>
                    <span>{p.caption}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="gpage-foot">
          {isDkv ? (
            <div className="swatches">
              <span>Palet Studio</span>
              <i style={{ background: '#FEC59A' }} />
              <i style={{ background: '#FE9F5D' }} />
              <i style={{ background: '#FD6C41' }} />
              <i style={{ background: '#FC2A0D' }} />
            </div>
          ) : (
            <div className="btags">
              <span>TORSI</span>
              <span>DIAGNOSTIK</span>
              <span>K3 BENGKEL</span>
              <span>STANDAR PABRIKAN</span>
            </div>
          )}
          <Link className="gswitch" href={`/galeri/${other.code}`}>
            {isDkv ? 'Lanjut ke Galeri TKR — Blueprint Bengkel →' : '← Balik ke Galeri DKV — Moodboard Studio'}
          </Link>
        </div>
      </div>

      {lbIdx !== null && (
        <Lightbox items={items} code={code} idx={lbIdx} onClose={() => setLbIdx(null)} onNav={setLbIdx} />
      )}
    </div>
  );
}
