'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Campus Showcase persis file awal: 1 foto utama + 2 pelengkap.
// Klik foto pelengkap (atau tombol 01/02/03) menukarnya jadi utama
// dengan crossfade + shine; counter 01/03 + nama ikut berubah;
// progress bar terisi mengikuti scroll; parallax beda kecepatan
// per sisi; tilt 3D + geser gambar saat kursor di foto utama.
export default function Showcase({ photos }) {
  const list = photos?.length ? photos : [];
  const [mainIdx, setMainIdx] = useState(0);
  const [sideIdx, setSideIdx] = useState([1, 2]);
  const busyRef = useRef(false);
  const mainRef = useRef(null);
  const mainImgRef = useRef(null);
  const shineRef = useRef(null);
  const mainInfoRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      // Parallax beda kecepatan per sisi
      gsap.utils.toArray('[data-camp-plx]').forEach((img) => {
        const amt = parseFloat(img.getAttribute('data-camp-plx')) || 6;
        gsap.fromTo(
          img,
          { yPercent: -Math.abs(amt) * 0.55 },
          {
            yPercent: Math.abs(amt) * 0.55,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.camp-card'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.15,
            },
          },
        );
      });
      // Progress bar showcase
      gsap.to('#campProgress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: '#campusShowcase', start: 'top 88%', end: 'bottom 30%', scrub: 0.7 },
      });
      // Tilt 3D foto utama
      if (fine && mainRef.current) {
        const el = mainRef.current;
        const onMove = (e) => {
          const r = el.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(el, { rotationY: nx * 5, rotationX: -ny * 4, transformPerspective: 1100, duration: 0.8, ease: 'power3.out' });
          gsap.to(mainImgRef.current, { x: nx * -14, duration: 0.9, ease: 'power3.out' });
        };
        const onLeave = () => {
          gsap.to(el, { rotationX: 0, rotationY: 0, duration: 1.1, ease: 'elastic.out(1,.5)' });
          gsap.to(mainImgRef.current, { x: 0, duration: 1, ease: 'power3.out' });
        };
        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
        return () => {
          el.removeEventListener('mousemove', onMove);
          el.removeEventListener('mouseleave', onLeave);
        };
      }
      return undefined;
    });
    return () => ctx.revert();
  }, []);

  if (!list.length) return null;
  const main = list[mainIdx % list.length];
  const sides = sideIdx.map((i) => list[i % list.length]);

  function swapWith(dataIdx) {
    if (busyRef.current || dataIdx === mainIdx) return;
    const slotPos = sideIdx.indexOf(dataIdx);
    if (slotPos < 0) return;
    const oldMain = mainIdx;
    busyRef.current = true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const apply = () => {
      setMainIdx(dataIdx);
      setSideIdx((prev) => {
        const next = [...prev];
        next[slotPos] = oldMain;
        return next;
      });
    };
    if (reduced) {
      apply();
      busyRef.current = false;
      return;
    }
    gsap
      .timeline({ onComplete: () => { busyRef.current = false; } })
      .to(mainImgRef.current, { scale: 1.14, opacity: 0.25, duration: 0.34, ease: 'power2.in', onComplete: apply })
      .fromTo(mainImgRef.current, { scale: 1.14, opacity: 0.25 }, { scale: 1.06, opacity: 1, duration: 0.85, ease: 'power3.out' })
      .fromTo(mainInfoRef.current, { y: 14, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, '-=0.55')
      .fromTo(shineRef.current, { left: '-55%' }, { left: '118%', duration: 0.8, ease: 'power2.inOut' }, '-=0.5');
    setTimeout(() => { busyRef.current = false; }, 1600);
  }

  const num = String(mainIdx + 1).padStart(2, '0');

  return (
    <div className="campus" id="campusShowcase">
      <div className="campus-head">
        <span className="campus-kicker">
          <i aria-hidden="true" /> Jelajahi Sekolah — <em>Dari Berbagai Sisi</em>
        </span>
        <span className="campus-count">
          <b id="campIdx">{num}</b> / 03 &nbsp;—&nbsp; <span id="campIdxName">{main.title}</span>
        </span>
      </div>
      <div className="campus-grid" id="campusGrid">
        <figure className="camp-card camp-main" id="campMain" ref={mainRef}>
          <span className="camp-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="camp-img"
              id="campMainImg"
              ref={mainImgRef}
              src={main.image_url}
              alt={main.image_alt || main.title}
              data-camp-plx="-9"
            />
            <span className="camp-shine" ref={shineRef} aria-hidden="true" />
          </span>
          <span className="camp-chip grad" id="campMainChip">
            <i aria-hidden="true" /> {num} — Foto Utama
          </span>
          <span className="camp-view" aria-hidden="true">
            <svg className="cv-spin" viewBox="0 0 100 100">
              <defs>
                <path id="cvCircle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text>
                <textPath href="#cvCircle">Lihat Sekolah • 3 Sisi • Jayanegara • </textPath>
              </text>
            </svg>
            <span className="cv-core">✦</span>
          </span>
          <figcaption className="camp-info">
            <span className="ci-card" ref={mainInfoRef} style={{ display: 'flex' }}>
              <span>
                <h3 id="campMainTitle" dangerouslySetInnerHTML={{ __html: main.title_html || main.title }} />
                <p id="campMainDesc">{main.caption}</p>
              </span>
              <span className="ci-tags" aria-hidden="true">
                <span>Est. 1998</span>
                <span>Akreditasi A</span>
              </span>
            </span>
          </figcaption>
        </figure>
        <div className="camp-side">
          {sides.map((p, slotPos) => {
            const dataIdx = sideIdx[slotPos];
            return (
              <button
                key={p.image_url + slotPos}
                className="camp-card camp-small"
                type="button"
                data-camp-slot={slotPos}
                aria-label={`Jadikan foto ${p.title} sebagai foto utama`}
                onClick={() => swapWith(dataIdx)}
              >
                <span className="camp-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="camp-img"
                    data-camp-img
                    src={p.image_url}
                    alt={p.image_alt || p.title}
                    data-camp-plx={slotPos === 0 ? '7' : '10'}
                  />
                  <span className="camp-shine" aria-hidden="true" />
                </span>
                <span className="camp-chip">
                  <i aria-hidden="true" />
                  <span data-camp-chip>{p.side_chip}</span>
                </span>
                <span className="camp-swap" aria-hidden="true">⤢</span>
                <span className="camp-info">
                  <span className="ci-card" style={{ display: 'block' }}>
                    <h3 data-camp-title>{p.title}</h3>
                    <p data-camp-desc>{p.side_desc}</p>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="campus-foot">
        <div className="cf-labels" role="tablist" aria-label="Pilih sisi sekolah">
          {list.map((p, i) => (
            <button
              key={p.image_url}
              type="button"
              className={i === mainIdx ? 'on' : ''}
              data-camp-jump={i}
              onClick={() => swapWith(i)}
            >
              0{i + 1} {i === 0 ? 'Depan' : i === 1 ? 'Kelas' : 'Lapangan'}
            </button>
          ))}
        </div>
        <div className="camp-track" aria-hidden="true">
          <i id="campProgress" />
        </div>
        <span className="cf-hint">Klik foto kecil — naik jadi utama ✦</span>
      </div>
    </div>
  );
}
