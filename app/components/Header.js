'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="site-header" id="top">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">🎓</span>
          <span className="brand-text">
            <span className="brand-eyebrow">SMK • YOGYAKARTA</span>
            <span className="brand-name">
              JAYA<em>NEGARA</em>
            </span>
            <span className="brand-slogan">HANDAL • BERKARAKTER</span>
          </span>
        </Link>
        <span className="header-spacer" />
        <Link className="btn header-ppdb" href="/ppdb">
          PPDB 2026/2027
        </Link>
        <button
          className="btn ghost menu-btn"
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu"
        >
          ☰ Menu
        </button>
      </header>

      <div className={`menu-overlay ${open ? 'open' : ''}`} role="dialog" aria-label="Menu">
        <button className="menu-close" type="button" onClick={() => setOpen(false)} aria-label="Tutup menu">
          ✕ Tutup
        </button>
        <nav onClick={() => setOpen(false)}>
          <Link href="/"><span>01</span>Beranda</Link>
          <Link href="/#showcase"><span>02</span>Sekolah Kami</Link>
          <Link href="/#jurusan"><span>03</span>Jurusan</Link>
          <Link href="/#kehidupan"><span>04</span>Kehidupan Sekolah</Link>
          <Link href="/ppdb"><span>05</span>PPDB 2026/2027</Link>
          <Link href="/admin"><span>06</span>Administrator</Link>
        </nav>
        <p style={{ marginTop: 28, color: 'rgba(255,255,255,0.65)' }}>
          SMK Jayanegara — Handal Berkarakter. Jam sekolah 07.00–15.30 WIB, Senin–Jumat.
        </p>
      </div>
    </>
  );
}
