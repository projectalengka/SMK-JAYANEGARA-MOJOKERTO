'use client';

import { useEffect } from 'react';

// Kursor kustom premium: titik merah yang mengejar pointer dengan cepat,
// cincin yang mengikuti dengan lag pegas (fisika spring di
// requestAnimationFrame — ada akselerasi + redaman, jadi terasa hidup,
// bukan sekadar lerp kaku). Saat hover elemen interaktif cincin membesar
// dan terisi lembut; di kolom isian berubah jadi batang vertikal seperti
// kursor teks; saat ditekan mengecil sedikit. Kursor memudar saat pointer
// keluar jendela dan muncul lagi saat kembali.
// Hanya aktif untuk pointer halus (pointer:fine) dan bila pengguna tidak
// meminta reduced motion. Kursor sistem disembunyikan hanya saat kursor
// kustom aktif (class has-custom-cursor di <html>); di perangkat sentuh
// kursor kustom tidak pernah muncul dan kursor sistem tetap seperti biasa.
export default function Cursor() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cur = document.getElementById('cursor');
    const ring = document.getElementById('cursorRing');
    if (!fine || reduced || !cur || !ring) return undefined;
    document.documentElement.classList.add('has-custom-cursor');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let dx = mx;
    let dy = my;
    let rx = mx;
    let ry = my;
    let vx = 0;
    let vy = 0;
    let visible = false;
    let raf = 0;

    const place = (el, x, y) => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        cur.style.opacity = '1';
        ring.style.opacity = '1';
        dx = mx;
        dy = my;
        rx = mx;
        ry = my;
        vx = 0;
        vy = 0;
        place(cur, dx, dy);
        place(ring, rx, ry);
      }
    };

    const loop = () => {
      // Dot: mengejar cepat (lerp 0.5) — terasa instan tapi tetap halus.
      dx += (mx - dx) * 0.5;
      dy += (my - dy) * 0.5;
      // Ring: pegas — ditarik ke target lalu diredam; ada overshoot lembut.
      vx = (vx + (mx - rx) * 0.14) * 0.74;
      vy = (vy + (my - ry) * 0.14) * 0.74;
      rx += vx;
      ry += vy;
      place(cur, dx, dy);
      place(ring, rx, ry);
      raf = requestAnimationFrame(loop);
    };

    const interactiveSel =
      'a, button, [data-cursor], .jur-head, .gcard, .camp-small, .pola, .bcell, .pathway, .gj-card, .stat, [data-open-gallery], .gback, .gswitch, .lb-btn, .lb-nav, select, label, input[type="checkbox"], input[type="radio"]';
    const textSel =
      'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), textarea';
    const onOver = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(textSel)) {
        ring.classList.add('cursor-text');
        ring.classList.remove('grow');
        return;
      }
      if (t.closest(interactiveSel)) ring.classList.add('grow');
    };
    const onOut = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(textSel)) ring.classList.remove('cursor-text');
      if (t.closest(interactiveSel)) ring.classList.remove('grow');
    };
    const onDown = () => ring.classList.add('cursor-down');
    const onUp = () => ring.classList.remove('cursor-down');
    const onLeave = () => {
      visible = false;
      cur.style.opacity = '0';
      ring.style.opacity = '0';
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
  }, []);

  return (
    <>
      <div id="cursor" aria-hidden="true" />
      <div id="cursorRing" aria-hidden="true" />
    </>
  );
}
