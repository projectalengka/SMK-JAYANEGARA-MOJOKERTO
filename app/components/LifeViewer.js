'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';

// Penampil Imersif Kehidupan — khusus section "Hari-Hari di Jayanegara".
// Kartu .gcard adalah tombol sungguhan: diklik membuka penampil fullscreen
// dengan foto besar, judul, caption, counter, prev/next, thumbnail strip,
// keyboard (← → Esc) dan swipe. Sengaja dibuat berbeda dari Lightbox galeri
// jurusan: latar gelap dengan glow orange, animasi masuk GSAP, dan strip
// thumbnail dengan label. Data diambil apa adanya dari props (Supabase /
// fallback) — tidak ada URL foto yang di-hardcode.
export default function LifeViewer({ photos }) {
  const [idx, setIdx] = useState(null);
  const [mounted, setMounted] = useState(false);
  const cardRefs = useRef([]);
  const openerRef = useRef(null);
  const figRef = useRef(null);
  const capRef = useRef(null);
  const closeRef = useRef(null);
  const touchX = useRef(null);

  const items = Array.isArray(photos) ? photos : [];
  const total = items.length;
  const item = idx !== null ? items[idx] : null;

  useEffect(() => {
    setMounted(true);
  }, []);

  const go = useCallback(
    (i) => {
      if (!total) return;
      setIdx(((i % total) + total) % total);
    },
    [total],
  );

  const open = useCallback((i) => {
    openerRef.current = cardRefs.current[i] || null;
    setIdx(i);
  }, []);

  const close = useCallback(() => setIdx(null), []);

  // Saat penampil terbuka: kunci scroll (Lenis stop + body overflow hidden),
  // fokus ke tombol Tutup, pasang keyboard. Saat tertutup: pulihkan semua
  // dan kembalikan fokus ke kartu yang membukanya.
  useEffect(() => {
    if (idx === null) {
      if (openerRef.current) {
        openerRef.current.focus({ preventScroll: true });
        openerRef.current = null;
      }
      return undefined;
    }
    const lenis = window.__lenis;
    if (lenis && typeof lenis.stop === 'function') lenis.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('lv-open');
    if (closeRef.current) closeRef.current.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(idx + 1);
      else if (e.key === 'ArrowLeft') go(idx - 1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.documentElement.classList.remove('lv-open');
      if (lenis && typeof lenis.start === 'function') lenis.start();
    };
  }, [idx, go, close]);

  // Animasi masuk GSAP setiap kali foto berubah: foto fade + scale dari
  // 0.94, caption naik dari bawah. Hormati prefers-reduced-motion.
  useEffect(() => {
    if (idx === null) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const ctx = gsap.context(() => {
      if (figRef.current) {
        gsap.fromTo(
          figRef.current,
          { opacity: 0, scale: 0.94, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out', overwrite: true },
        );
      }
      if (capRef.current) {
        gsap.fromTo(
          capRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.1, ease: 'power3.out', overwrite: true },
        );
      }
    });
    return () => ctx.revert();
  }, [idx]);

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1));
  };

  // Klik di area latar (bukan pada foto, caption, atau tombol) menutup.
  const closeOnBackdrop = (e) => {
    if (e.target === e.currentTarget) close();
  };

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <>
      <section className="gallery" aria-label="Galeri kehidupan sekolah">
        {items.map((p, i) => (
          <button
            key={p.image_url}
            type="button"
            className="gcard reveal"
            data-cursor-label="Lihat"
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            onClick={() => open(i)}
            aria-label={`Lihat foto ${p.label} — ${p.title}`}
          >
            <Image src={p.image_url} alt={p.image_alt || p.title} width={600} height={440} data-plx />
            <span className="glabel">{p.label}</span>
            <span className="gview" aria-hidden="true">
              Lihat ↗
            </span>
            <span className="gcap">
              <strong>{p.title}</strong>
              {p.caption}
            </span>
          </button>
        ))}
      </section>

      {mounted && idx !== null && item && createPortal(
        <div
          className="life-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={`Penampil foto ${item.label} — ${item.title}`}
          data-lenis-prevent
          onClick={closeOnBackdrop}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="lv-top">
            <span className="lv-count">
              {pad(idx + 1)} / {pad(total)} — KEHIDUPAN
            </span>
            <button type="button" className="lv-close" onClick={close} ref={closeRef} aria-label="Tutup penampil" data-cursor-label="Tutup">
              Tutup <span aria-hidden="true">×</span>
            </button>
          </div>

          <figure className="lv-fig" ref={figRef} onClick={closeOnBackdrop}>
            <div className="lv-imgwrap" onClick={closeOnBackdrop}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image_url} alt={item.image_alt || item.title} />
            </div>
            <figcaption ref={capRef}>
              <span className="lv-tag">{item.label}</span>
              <h3>{item.title}</h3>
              <p>{item.caption}</p>
            </figcaption>
          </figure>

          <div className="lv-bottom">
            <button
              type="button"
              className="lv-nav lv-prev"
              onClick={() => go(idx - 1)}
              aria-label="Foto sebelumnya"
              data-cursor-label="Sebelumnya"
            >
              <span aria-hidden="true">←</span>
            </button>
            <div className="lv-thumbs" role="group" aria-label="Pilih foto">
              {items.map((p, i) => (
                <button
                  key={p.image_url}
                  type="button"
                  className={`lv-thumb${i === idx ? ' on' : ''}`}
                  onClick={() => go(i)}
                  aria-label={`Lihat foto ${p.label} — ${p.title}`}
                  aria-current={i === idx}
                  data-cursor-label="Lihat"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt="" />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="lv-nav lv-next"
              onClick={() => go(idx + 1)}
              aria-label="Foto berikutnya"
              data-cursor-label="Berikutnya"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
