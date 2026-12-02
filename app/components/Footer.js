'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Footer persis file awal: alamat + kontak + tautan jelajah.
// Tidak ditampilkan di /admin (panel admin punya tampilannya sendiri).
export default function Footer() {
  const pathname = usePathname();
  if (pathname && pathname.startsWith('/admin')) return null;
  return (
    <footer>
      <div>
        SMK JAYANEGARA
        <br />
        Jl. Pendidikan Raya No. 8, Yogyakarta 55165
        <br />
        Akreditasi A • Jurusan DKV & TKR
      </div>
      <div>
        Kontak
        <br />
        <a href="mailto:halo@smkjayanegara.sch.id">halo@smkjayanegara.sch.id</a>
        <br />
        <a href="tel:+62274555018">(0274) 555-018</a>
        <br />
        Senin–Jumat 07.00–16.00 WIB
      </div>
      <div>
        Jelajahi
        <br />
        <Link href="/#jurusan">Jurusan</Link> • <Link href="/#galeri">Galeri</Link> •{' '}
        <Link href="/ppdb">PPDB</Link> • <Link href="/admin">Administrator</Link>
        <br />
        <br />
        Template contoh — angka, alamat
        <br />
        &amp; kontak tinggal diganti dengan
        <br />
        data asli SMK Jayanegara.
        <br />
        Terinspirasi dari motion.zajno.com
      </div>
    </footer>
  );
}
