'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

// Header persis file awal: floating glass bar, lockup brand (emblem
// topi toga SVG + SMK • Yogyakarta / JAYA-NEGARA / Handal • Berkarakter),
// tombol PPDB + Menu. Menu overlay: tautan raksasa bernomor + baris kontak.
const MENU_LINKS = [
  { href: '/', label: 'Beranda', num: '01' },
  { href: '/#tentang', label: 'Tentang', num: '02' },
  { href: '/#jurusan', label: 'Jurusan', num: '03' },
  { href: '/#galeri', label: 'Galeri', num: '04' },
  { href: '/ppdb', label: 'PPDB', num: '05' },
  { href: '/admin', label: 'Administrator', num: '06 — Login 🔒' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (open && overlayRef.current) {
      gsap.fromTo(
        '#menuOverlay nav a',
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.08 },
      );
    }
  }, [open ]);

  // Escape menutup menu (tombol "tutup" di header tertutup overlay, jadi
  // overlay butuh tombol tutupnya sendiri + shortcut keyboard).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open ]);

  return (
    <>
      <header id="top">
        <div className="h-left">
          <Link className="brand" href="/" aria-label="SMK Jayanegara — Handal Berkarakter">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M16 3 28 8.5v3L16 17 4 11.5v-3L16 3Z" fill="#fff" />
                <path d="M9 14.2V21c0 2 3.1 3.6 7 3.6s7-1.6 7-3.6v-6.8l-7 3.2-7-3.2Z" fill="#fff" opacity=".92" />
                <path d="M26.5 12v8.2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="26.5" cy="23" r="1.9" fill="#fff" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-eyebrow">SMK • Yogyakarta</span>
              <span className="brand-name">
                Jaya<em>negara</em>
              </span>
              <span className="brand-tag">Handal • Berkarakter</span>
            </span>
          </Link>
        </div>
        <div className="h-right">
          <Link className="pill grad hide-m magnet" href="/ppdb">
            PPDB 2026/2027 ↗
          </Link>
          <button
            className="pill menu-pill magnet"
            id="menuBtn"
            type="button"
            aria-label="Buka menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? (
              <>
                tutup <span style={{ fontSize: 18 }}>×</span>
              </>
            ) : (
              <>
                Menu <span style={{ fontSize: 17, lineHeight: 1 }}>≡</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div id="menuOverlay" ref={overlayRef} className={open ? 'open' : ''}>
        <button
          className="menu-close"
          type="button"
          aria-label="Tutup menu"
          onClick={() => setOpen(false)}
        >
          ×
        </button>
        <nav onClick={() => setOpen(false)}>
          {MENU_LINKS.map((l) => (
            <Link key={l.href + l.label} href={l.href}>
              {l.label} <small>{l.num}</small>
            </Link>
          ))}
        </nav>
        <p
          style={{
            fontWeight: 400,
            fontSize: '12.5px',
            letterSpacing: '.02em',
            color: '#C9BBA9',
          }}
        >
          SMK Jayanegara — Jl. Pendidikan Raya No. 8, Yogyakarta • halo@smkjayanegara.sch.id •
          (0274) 555-018
        </p>
      </div>
    </>
  );
}
