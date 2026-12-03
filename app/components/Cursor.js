'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Kursor kustom baru — SIMPLE TAPI KEREN, bukan lagi dot + cincin:
// satu diamond (kotak kecil) orange gradient dengan glow lembut yang
// mengikuti pointer dengan lag pegas dan sedikit miring mengikuti arah
// gerak. Saat hover elemen interaktif, diamond berubah jadi pill kecil
// berlabel kontekstual ("Lihat", "Buka", "Daftar") — jadi pengunjung
// langsung tahu apa yang terjadi kalau diklik. Di kolom isian berubah
// jadi batang vertikal seperti kursor teks; saat ditekan mengecil.
// Hanya aktif untuk pointer halus (pointer:fine) dan bila pengguna tidak
// meminta reduced motion. Kursor sistem disembunyikan hanya saat kursor
// kustom aktif (class has-custom-cursor di <html>); di perangkat sentuh
// kursor kustom tidak pernah muncul dan kursor sistem tetap seperti biasa.
export default function Cursor() {
  // Panel admin adalah alat kerja, bukan etalase — kursor diamond + pill
  // labelnya menutupi tombol/label di sana. Di /admin kursor kustom
  // dimatikan total (kursor sistem kembali). usePathname membuat efek
  // berjalan ulang saat navigasi client-side masuk/keluar /admin.
  const pathname = usePathname();
  // Di /admin kursor diamond TIDAK dirender sama sekali — tidak ada
  // elemen kursor kustom yang bisa tertinggal/muncul di panel admin.
  const isAdmin = pathname && pathname.startsWith('/admin');
  useEffect(() => {
    if (isAdmin) return undefined;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cur = document.getElementById('cursorDiamond');
    const labelEl = document.getElementById('cursorLabel');
    if (!fine || reduced || !cur || !labelEl) return undefined;
    document.documentElement.classList.add('has-custom-cursor');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let vx = 0;
    let vy = 0;
    let rot = 0;
    let scale = 1;
    let visible = false;
    let labelMode = false;
    let raf = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        cur.style.opacity = '1';
        rx = mx;
        ry = my;
        vx = 0;
        vy = 0;
      }
    };

    const loop = () => {
      // Pegas: ditarik ke target lalu diredam — ada overshoot lembut.
      vx = (vx + (mx - rx) * 0.16) * 0.72;
      vy = (vy + (my - ry) * 0.16) * 0.72;
      rx += vx;
      ry += vy;
      // Diamond miring mengikuti arah gerak (maks ±26°); pill tidak miring.
      const targetRot = labelMode ? 0 : Math.max(-26, Math.min(26, vx * 1.6));
      rot += (targetRot - rot) * 0.18;
      cur.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      raf = requestAnimationFrame(loop);
    };

    const textSel =
      'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), textarea';
    const interactiveSel =
      'a, button, [data-cursor], .jur-head, .gcard, .camp-small, .pola, .bcell, .pathway, .gj-card, .stat, [data-open-gallery], .gback, .gswitch, .lb-btn, .lb-nav, select, label, input[type="checkbox"], input[type="radio"]';

    const labelFor = (el) => {
      const tagged = el.closest('[data-cursor-label]');
      if (tagged) return tagged.getAttribute('data-cursor-label');
      if (el.closest('a[href="/ppdb"], a[href^="/ppdb"]')) return 'Daftar';
      if (el.closest('a[href^="/galeri"]')) return 'Lihat';
      if (el.closest('.jur-head')) return 'Buka';
      if (el.closest('.camp-small, .gcard, .gj-card, .pathway, .pola, .bcell')) return 'Lihat';
      if (el.closest('a, button')) return 'Buka';
      return '';
    };

    const setLabel = (text) => {
      if (text) {
        labelMode = true;
        labelEl.textContent = text;
        cur.classList.add('label-mode');
        cur.classList.remove('text-mode');
      } else {
        labelMode = false;
        cur.classList.remove('label-mode');
      }
    };

    const onOver = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(textSel)) {
        labelMode = false;
        cur.classList.add('text-mode');
        cur.classList.remove('label-mode');
        return;
      }
      if (t.closest(interactiveSel)) setLabel(labelFor(t));
    };
    const onOut = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(textSel)) cur.classList.remove('text-mode');
      if (t.closest(interactiveSel)) setLabel('');
    };
    const onDown = () => {
      scale = 0.78;
    };
    const onUp = () => {
      scale = 1;
    };
    const onLeave = () => {
      visible = false;
      cur.style.opacity = '0';
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('mouseup', onUp);
    document.documentElement.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-custom-cursor');
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <div id="cursorDiamond" aria-hidden="true">
      <span className="cur-shape" />
      <span id="cursorLabel" />
    </div>
  );
}
