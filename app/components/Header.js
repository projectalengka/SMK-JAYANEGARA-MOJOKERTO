'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import LogoSekolah from './LogoSekolah';

// Header: floating glass bar, brand memakai logo resmi sekolah (SVG inline
// LogoSekolah.js — gear berputar + kilau looping), tombol PPDB + Menu.
// Menu: panel dropdown kaca di bawah header (bukan overlay fullscreen).
// Dropdown menutup saat: klik link, klik di luar panel, tekan Escape,
// atau klik tombol Menu lagi.
const MENU_LINKS = [
  { href: '/', label: 'Beranda', num: '01' },
  { href: '/#tentang', label: 'Tentang', num: '02' },
  { href: '/#jurusan', label: 'Jurusan', num: '03' },
  { href: '/#galeri-jurusan', label: 'Galeri', num: '04' },
  { href: '/ppdb', label: 'PPDB', num: '05' },
];
// Menu "Administrator" sengaja TIDAK ada di sini (dihapus 2026-12-04 atas
// permintaan user) — akses panel admin hanya lewat URL langsung /admin.

export default function Header({ settings }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Di panel admin bar header dibuat solid (tanpa kaca tembus pandang)
  // supaya isi halaman yang digulir tidak tampak samar di baliknya.
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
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
    <header id="top" className={isAdmin ? 'header-solid' : undefined}>
      <div className="h-left">
        <Link className="brand" href="/" aria-label="SMK Jayanegara — Handal Berkarakter">
          <LogoSekolah />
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
          SMK Jayanegara — {(settings?.address || 'Jl. Raya Bicak No. 06, Mojokerto').trim() || 'Jl. Raya Bicak No. 06, Mojokerto'}
          <br />
          {(settings?.email || 'halo@smkjayanegara.sch.id').trim() || 'halo@smkjayanegara.sch.id'} • {(settings?.phone || '(0274) 555-018').trim() || '(0274) 555-018'}
        </p>
      </nav>
    </header>
  );
}
