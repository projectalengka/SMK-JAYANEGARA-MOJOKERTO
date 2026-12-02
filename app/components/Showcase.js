'use client';

import Image from 'next/image';
import { useState } from 'react';

// Showcase interaktif: 1 foto utama + 2 pelengkap, klik untuk menukar.
export default function Showcase({ photos }) {
  const list = photos?.length ? photos : [];
  const [active, setActive] = useState(0);
  if (!list.length) return null;
  const main = list[active % list.length];
  const side = list.filter((_, i) => i !== active % list.length);

  return (
    <div>
      <figure className="camp-main reveal">
        <Image src={main.image_url} alt={main.title || 'Foto sekolah'} fill sizes="(max-width: 700px) 100vw, 60vw" priority />
        <span className="camp-chip" style={{ position: 'absolute', top: 16, left: 16 }}>
          01 — Foto Utama
        </span>
        <figcaption className="camp-info">
          <span>
            <h3>{main.title}</h3>
            <p>{main.caption}</p>
          </span>
          <span className="camp-chip">Est. 1998 • Akreditasi A</span>
        </figcaption>
      </figure>
      <div className="camp-side" style={{ marginTop: 20 }}>
        {side.map((p, i) => {
          const idx = list.indexOf(p);
          return (
            <button key={p.image_url + i} className="camp-card" type="button" onClick={() => setActive(idx)} aria-label={`Jadikan foto ${p.title} sebagai foto utama`}>
              <Image src={p.image_url} alt={p.title || 'Foto sekolah'} fill sizes="(max-width: 700px) 100vw, 40vw" />
              <span className="camp-info">
                <span>
                  <h3>{p.title}</h3>
                  <p>{p.caption}</p>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="camp-switcher" role="group" aria-label="Pilih foto utama">
        {list.map((p, i) => (
          <button key={p.image_url} type="button" className={i === active ? 'active' : ''} onClick={() => setActive(i)}>
            0{i + 1} {p.title}
          </button>
        ))}
      </div>
    </div>
  );
}
