'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Jurusan persis file awal: baris interaktif (hover = latar gradient,
// tanda + berputar 45° saat terbuka), accordion — klik kepala membuka
// detail (Yang Dipelajari + Prospek Kerja + tombol galeri), hanya satu
// yang terbuka; foto preview mengikuti kursor di area jurusan (desktop).
export default function Majors({ majors, photos }) {
  // Kedua jurusan terbuka sejak awal dan bisa ditutup/dibuka masing-masing
  // secara independen — jadi detail DKV dan TKR (foto + Yang Dipelajari +
  // Prospek Kerja + tombol galeri) selalu tampil berdampingan dengan
  // penataan yang sama, bukan hanya satu yang terbuka.
  const [openSet, setOpenSet] = useState([0, 1]);
  const sectionRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return undefined;
    const prev = previewRef.current;
    if (!prev) return undefined;
    gsap.set(prev, { xPercent: -50, yPercent: -118, scale: 0.88, rotate: -2, autoAlpha: 0 });
    const xTo = gsap.quickTo(prev, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(prev, 'y', { duration: 0.7, ease: 'power3' });
    const rTo = gsap.quickTo(prev, 'rotation', { duration: 0.8, ease: 'power3' });
    const onMove = (e) => {
      const r = section.getBoundingClientRect();
      xTo(e.clientX - r.left);
      yTo(e.clientY - r.top);
      rTo(gsap.utils.clamp(-9, 9, (e.movementX || 0) * 0.7));
      // Jangan tutupi judul jurusan: preview disembunyikan saat kursor
      // berada di atas kepala baris (.jur-head), baru muncul saat kursor
      // berada di area detail/latar section.
      if (e.target.closest('.jur-head')) {
        gsap.to(prev, { autoAlpha: 0, scale: 0.88, duration: 0.3, ease: 'power3.out' });
      } else {
        gsap.to(prev, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out' });
      }
    };
    const onLeave = () => gsap.to(prev, { autoAlpha: 0, scale: 0.88, duration: 0.45, ease: 'power3.out' });
    section.addEventListener('mousemove', onMove);
    section.addEventListener('mouseleave', onLeave);
    return () => {
      section.removeEventListener('mousemove', onMove);
      section.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  function toggle(i) {
    const next = openSet.includes(i) ? openSet.filter((x) => x !== i) : [...openSet, i];
    setOpenSet(next);
    // Animasi tinggi detail seperti file awal (GSAP height auto/0).
    const section = sectionRef.current;
    if (!section) return;
    const details = section.querySelectorAll('.jur-detail');
    details.forEach((det, idx) => {
      const shouldOpen = next.includes(idx);
      gsap.to(det, {
        height: shouldOpen ? 'auto' : 0,
        duration: 0.9,
        ease: 'power3.inOut',
        onComplete: () => ScrollTrigger.refresh(),
      });
    });
  }

  return (
    <section className="jurusan" id="jurusan" ref={sectionRef}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img id="jurPreview" ref={previewRef} src={majors[0]?.cover_photo_url || '/images/dkv.jpg'} alt="" aria-hidden="true" />
      {majors.map((m, i) => {
        const isOpen = openSet.includes(i);
        const gal = photos?.[m.code.toLowerCase()] || [];
        return (
          <article key={m.code} className={`jur${isOpen ? ' open' : ''}`}>
            <button
              className="jur-head"
              type="button"
              aria-expanded={String(isOpen)}
              data-img={m.cover_photo_url}
              onClick={() => toggle(i)}
              onMouseEnter={() => {
                const prev = previewRef.current;
                if (prev) prev.src = m.cover_photo_url;
              }}
            >
              <span className="num">/ 0{i + 1}</span>
              <span>
                <h3>
                  {m.code}
                  <small>{m.name}</small>
                </h3>
                <p className="jur-sub">{m.subtitle || m.description}</p>
              </span>
              <span className="arr" aria-hidden="true">+</span>
            </button>
            <div className="jur-detail" style={{ height: isOpen ? 'auto' : 0 }}>
              <div className="jur-detail-in">
                <figure className="jur-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.cover_photo_url} alt={m.photo_alt || m.name} data-plx />
                </figure>
                <div className="jur-info">
                  <h4>Yang Dipelajari</h4>
                  <ul className="chips">
                    {(m.learned || []).map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <h4>Prospek Kerja</h4>
                  <p>{m.prospects}</p>
                  <Link className={`gal-link${i === 1 ? ' grad' : ''}`} href={`/galeri/${m.code.toLowerCase()}`}>
                    ✦ Lihat Galeri Kegiatan {m.code} — {gal.length || 4} Foto ↗
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
