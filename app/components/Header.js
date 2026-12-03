'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

// Header: floating glass bar, lockup brand (logo resmi sekolah bila ada,
// kalau tidak ikon topi toga SVG) + teks SMK • Mojokerto / JAYA-NEGARA /
// Handal • Berkarakter, tombol PPDB + Menu.
// Menu: panel dropdown kaca di bawah header (bukan overlay fullscreen).
// Dropdown menutup saat: klik link, klik di luar panel, tekan Escape,
// atau klik tombol Menu lagi.
const MENU_LINKS = [
  { href: '/', label: 'Beranda', num: '01' },
  { href: '/#tentang', label: 'Tentang', num: '02' },
  { href: '/#jurusan', label: 'Jurusan', num: '03' },
  { href: '/#galeri-jurusan', label: 'Galeri', num: '04' },
  { href: '/ppdb', label: 'PPDB', num: '05' },
  { href: '/admin', label: 'Administrator', num: '06', tag: 'Login' },
];

export default function Header({ logoUrl }) {
  const [open, setOpen] = useState(false);
  // Bila file logo belum ada di repo / URL logo rusak, kembali ke ikon
  // topi toga supaya header tidak menampilkan gambar rusak.
  const [logoOk, setLogoOk] = useState(true);
  useEffect(() => {
    setLogoOk(true);
  }, [logoUrl ]);
  const dropRef = useRef(null);
  const btnRef = useRef(null);

  // Escape menutup dropdown; klik di luar panel juga menutupnya.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDown = (e) => {
      const inDrop = dropRef.current && dropRef.current.contains(e.target);
      const onBtn = btnRef.current && btnRef.current.contains(e.target);
      if (!inDrop && !onBtn) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open ]);

  return (
    <header id="top">
      <div className="h-left">
        <Link className="brand" href="/" aria-label="SMK Jayanegara — Handal Berkarakter">
          {logoUrl && logoOk ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="brand-logo" src={logoUrl} alt="Logo SMK Jayanegara" onError={() => setLogoOk(false)} />
          ) : (
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M16 3 28 8.5v3L16 17 4 11.5v-3L16 3Z" fill="#fff" />
                <path d="M9 14.2V21c0 2 3.1 3.6 7 3.6s7-1.6 7-3.6v-6.8l-7 3.2-7-3.2Z" fill="#fff" opacity=".92" />
                <path d="M26.5 12v8.2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="26.5" cy="23" r="1.9" fill="#fff" />
              </svg>
            </span>
          )}
          <span className="brand-text">
            <span className="brand-eyebrow">SMK • Mojokerto</span>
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
          ref={btnRef}
          className="pill menu-pill magnet"
          id="menuBtn"
          type="button"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          data-cursor-label={open ? 'Tutup' : 'Menu'}
          aria-expanded={open}
          aria-controls="menuDrop"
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

      <nav
        id="menuDrop"
        ref={dropRef}
        className={`menu-drop${open ? ' open' : ''}`}
        aria-label="Menu utama"
      >
        {MENU_LINKS.map((l) => (
          <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)}>
            <span className="md-num">{l.num}</span>
            <span className="md-label">{l.label}</span>
            {l.tag ? <span className="md-tag">{l.tag}</span> : null}
            <span className="md-arrow" aria-hidden="true">→</span>
          </Link>
        ))}
        <p className="md-contact">
          SMK Jayanegara — Jl. Raya Bicak No. 06, Mojokerto
          <br />
          halo@smkjayanegara.sch.id • (0274) 555-018
        </p>
      </nav>
    </header>
  );
}
