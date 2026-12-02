'use client';

import { useEffect } from 'react';

// Lightbox persis file awal: counter "1 / 4 — GALERI DKV", judul,
// deskripsi, prev/next, tutup, keyboard (← → Esc), klik latar menutup.
export default function Lightbox({ items, code, idx, onClose, onNav }) {
  const item = items[idx];
  const total = items.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav((idx + 1) % total);
      if (e.key === 'ArrowLeft') onNav((idx + total - 1) % total);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [idx, total, onClose, onNav]);

  if (!item) return null;
  return (
    <div
      id="lightbox"
      className="open"
      aria-hidden="false"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lb-bar">
        <span className="lb-count" id="lbCount">
          {idx + 1} / {total} — GALERI {code.toUpperCase()}
        </span>
        <button className="lb-btn" id="lbClose" type="button" onClick={onClose}>
          Tutup ×
        </button>
      </div>
      <button className="lb-nav lb-prev" id="lbPrev" type="button" aria-label="Foto sebelumnya" onClick={() => onNav((idx + total - 1) % total)}>
        ←
      </button>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="lbImg" src={item.image_url} alt={`${item.title} — ${code.toUpperCase()}`} />
        <figcaption>
          <div id="lbTitle">
            {item.title} — {code.toUpperCase()}
          </div>
          <div id="lbDesc">{item.caption}</div>
        </figcaption>
      </figure>
      <button className="lb-nav lb-next" id="lbNext" type="button" aria-label="Foto berikutnya" onClick={() => onNav((idx + 1) % total)}>
        →
      </button>
    </div>
  );
}
