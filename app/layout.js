import './globals.css';
// Font Poppins self-hosted via @font-face di globals.css (18 file TTF
// kiriman user di public/fonts/, weight 100-900 + italic). Tidak lagi
// memakai next/font/google supaya situs memakai PERSIS file user.
import { getSiteData } from '../lib/data';
import Header from './components/Header';
import Motion from './components/Motion';
import Cursor from './components/Cursor';
import Footer from './components/Footer';

export const metadata = {
  title: 'SMK Jayanegara — Handal Berkarakter',
  description:
    'SMK Jayanegara Mojokerto — Handal Berkarakter. Jurusan DKV dan TKR. Belajar praktik langsung, terampil & siap kerja. PPDB 2026/2027 Gelombang 1 dibuka.',
};

const WA_SVG_PATH =
  'M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.82 9.82 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88m8.42-18.3A11.82 11.82 0 0 0 12.04 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41';

export default async function RootLayout({ children }) {
  const data = await getSiteData();
  // Nomor WA dari settings (Supabase) — tampil apa adanya, fallback ke
  // nomor resmi yang sudah dikonfirmasi dari Instagram sekolah.
  const waNumber = String(data.settings?.whatsapp_number || '628970005757').replace(/\D/g, '') || '628970005757';
  return (
    <html lang="id">
      <body>
        <Motion />
        <Cursor />
        <Header settings={data.settings} />
        {children}
        <Footer settings={data.settings} />
        <a
          className="wa-float"
          href={`https://wa.me/${waNumber}?text=Halo%20Panitia%20PPDB%20SMK%20Jayanegara%2C%20saya%20ingin%20bertanya%20tentang%20pendaftaran%20siswa%20baru%202026%2F2027.`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat PPDB via WhatsApp"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={WA_SVG_PATH} />
          </svg>
        </a>
        <a className="top-btn magnet" href="#top" aria-label="Kembali ke atas">
          ↑
        </a>
      </body>
    </html>
  );
}
