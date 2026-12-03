'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Footer: alamat + kontak + tautan jelajah — semuanya dibaca dari settings
// (Supabase, bisa diedit di panel admin tab Statistik & Kontak). Nilai yang
// kosong/null memakai fallback = data yang sudah dikonfirmasi sebelumnya;
// TIDAK ada nilai yang diubah di sini, hanya ditampilkan apa adanya.
// Tidak ditampilkan di /admin (panel admin punya tampilannya sendiri).
export default function Footer({ settings }) {
  const pathname = usePathname();
  if (pathname && pathname.startsWith('/admin')) return null;
  const pick = (v, fb) => (typeof v === 'string' && v.trim() ? v.trim() : fb);
  const address = pick(settings?.address, 'Jl. Raya Bicak No. 06, Mojokerto');
  const email = pick(settings?.email, 'halo@smkjayanegara.sch.id');
  const phone = pick(settings?.phone, '(0274) 555-018');
  const hours = pick(settings?.school_hours, 'Senin–Jumat 07.00–16.00 WIB');
  const accreditation = pick(settings?.accreditation, 'A');
  // tel: dari nomor tampil — "0274..." -> +62274..., "08..." -> +628...
  const telHref = `tel:+${phone.replace(/\D/g, '').replace(/^0/, '62')}`;
  return (
    <footer>
      <div>
        SMK JAYANEGARA
        <br />
        {address}
        <br />
        Akreditasi {accreditation} • Jurusan DKV & TKR
      </div>
      <div>
        Kontak
        <br />
        <a href={`mailto:${email}`}>{email}</a>
        <br />
        <a href={telHref}>{phone}</a>
        <br />
        {hours}
      </div>
      <div>
        Jelajahi
        <br />
        <Link href="/#jurusan">Jurusan</Link> • <Link href="/#galeri-jurusan">Galeri</Link> •{' '}
        <Link href="/ppdb">PPDB</Link> • <Link href="/admin">Administrator</Link>
      </div>
    </footer>
  );
}
