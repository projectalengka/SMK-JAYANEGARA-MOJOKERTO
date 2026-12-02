import { Poppins } from 'next/font/google';
import './globals.css';
import Header from './components/Header';
import Motion from './components/Motion';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-poppins',
});

export const metadata = {
  title: 'SMK Jayanegara — Handal Berkarakter',
  description:
    'SMK Jayanegara Yogyakarta — Handal Berkarakter. Jurusan DKV dan TKR. Belajar praktik langsung, terampil & siap kerja. PPDB 2026/2027 Gelombang 1 dibuka.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={poppins.variable}>
      <body>
        <Motion />
        <Header />
        {children}
        <a
          className="wa-float"
          href="https://wa.me/6281234567890?text=Halo%20SMK%20Jayanegara%2C%20saya%20mau%20bertanya%20tentang%20PPDB."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat WhatsApp SMK Jayanegara"
        >
          <span aria-hidden="true">💬</span> Chat WA
        </a>
        <a className="top-btn" href="#top" aria-label="Kembali ke atas">↑</a>
      </body>
    </html>
  );
}
