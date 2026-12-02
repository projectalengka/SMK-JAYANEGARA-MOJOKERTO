'use client';

import { useEffect } from 'react';

// Kursor kustom ala file awal: titik merah + cincin yang mengikuti
// dengan lag, membesar saat hover elemen interaktif. Desktop saja
// (pointer:fine); di layar sentuh disembunyikan oleh CSS asli.
export default function Cursor() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const cur = document.getElementById('cursor');
    const ring = document.getElementById('cursorRing');
    if (!fine || !cur || !ring) return undefined;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let cx = mx;
    let cy = my;
    let raf = 0;
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const loop = () => {
      cx += (mx - cx) * 0.35;
      cy += (my - cy) * 0.35;
      cur.style.left = cx + 'px';
      cur.style.top = cy + 'px';
      rx += (mx - rx) * 0.11;
      ry += (my - ry) * 0.11;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      raf = requestAnimationFrame(loop);
    };
    const growSel =
      'a,button,.jur-head,.gcard,.stat,[data-open-gallery],.pola,.bcell,.gback,.gswitch,.lb-btn,.lb-nav,.camp-small,.pathway';
    const onOver = (e) => {
      if (e.target.closest(growSel)) ring.classList.add('grow');
    };
    const onOut = (e) => {
      if (e.target.closest(growSel)) ring.classList.remove('grow');
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
    };
  }, []);

  return (
    <>
      <div id="cursor" aria-hidden="true" />
      <div id="cursorRing" aria-hidden="true" />
    </>
  );
}
