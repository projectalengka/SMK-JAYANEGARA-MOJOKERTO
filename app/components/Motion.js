'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// Motion global: Lenis smooth scroll + GSAP (loader, progress bar, hero,
// scroll reveal, parallax, magnetic buttons, count-up stats, marquee).
// Semua state awal diatur lewat JS (bukan CSS-hidden), jadi kalau GSAP
// gagal dimuat konten tetap terlihat. Hormati prefers-reduced-motion.
export default function Motion() {
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const barRef = useRef(null);
  const loaderRef = useRef(null);
  const firstLoadRef = useRef(true);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setLoading(false);
      return undefined;
    }

    const isFirst = firstLoadRef.current;
    firstLoadRef.current = false;

    // Pengaman loader: apapun yang terjadi, loader hilang max ~1,2 detik.
    const loaderGuard = setTimeout(() => setLoading(false), 1200);

    const cleanups = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };

    // Matikan scroll-behavior smooth bawaan CSS selama Lenis aktif,
    // supaya anchor (#jurusan dsb.) tidak bertabrakan dengan Lenis.
    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';

    // --- Lenis smooth scroll, digerakkan gsap.ticker ---
    const lenis = new Lenis({ lerp: 0.075, duration: 1.6, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Anchor #... di-scroll lewat Lenis (dengan offset header).
    const onAnchorClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -90, duration: 1.4 });
    };
    on(document, 'click', onAnchorClick);

    const ctx = gsap.context(() => {
      // --- Progress bar (scaleX mengikuti scroll) ---
      if (barRef.current) {
        gsap.fromTo(
          barRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
          },
        );
      }

      // --- Marquee: loop tak berujung, kecepatan merespons scroll ---
      const track = document.querySelector('.marquee-track');
      let marqueeTween = null;
      let resetCall = null;
      if (track) {
        marqueeTween = gsap.to(track, { xPercent: -50, duration: 22, repeat: -1, ease: 'none' });
        const onScrollVel = (ev) => {
          const v = Math.abs(ev?.velocity || 0);
          marqueeTween.timeScale(1 + Math.min(v / 6, 4));
          if (resetCall) resetCall.kill();
          resetCall = gsap.delayedCall(0.7, () => marqueeTween.timeScale(1));
        };
        lenis.on('scroll', onScrollVel);
      }

      // --- Hero intro (hanya saat pertama kali load) ---
      if (isFirst) {
        const photo = document.querySelector('.inline-photo');
        const photoW = photo ? photo.getBoundingClientRect().width : 220;
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (loaderRef.current) {
          tl.to(loaderRef.current, {
            opacity: 0,
            duration: 0.5,
            delay: 0.45,
            onComplete: () => setLoading(false),
          });
        }
        tl.fromTo('.ppdb-badge', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.15')
          .fromTo('.giant', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power4.out' }, '-=0.3');
        if (photo) {
          tl.fromTo(
            photo,
            { width: 48 },
            { width: photoW, duration: 1.2, ease: 'elastic.out(1, 0.55)', clearProps: 'width' },
            '<',
          );
        }
        tl.fromTo('.slogan-note span', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07 }, '-=0.5')
          .fromTo('.orbit-badge', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' }, '-=0.3')
          .fromTo('.slogan-meta', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.3')
          .fromTo('.pathway', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.12 }, '-=0.5');

        // Hero scrub: dua baris bergerak berlawanan arah saat scroll.
        gsap.to('.giant', {
          xPercent: -3,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.slogan-meta', {
          xPercent: 3,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
        });
      }

      // --- Scroll reveals (.reveal) ---
      gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
          },
        );
      });

      // --- Parallax foto (rentang kecil, -6 s/d 6) ---
      gsap.utils.toArray('.major-card img, .life-card img, .gallery-strip img, .camp-main img').forEach((img) => {
        gsap.set(img, { scale: 1.12 });
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('figure, article, .camp-main') || img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      // --- Count-up statistik (angka di .stat b, suffix <em> tetap utuh) ---
      gsap.utils.toArray('.stat b').forEach((b) => {
        const node = b.firstChild;
        const target = parseInt(node?.nodeValue, 10);
        if (!node || Number.isNaN(target)) return;
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: b.closest('.stats') || b,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          onUpdate: () => {
            node.nodeValue = String(Math.round(obj.v));
          },
        });
      });

      // --- Magnetic buttons (.btn): geser sedikit ke arah kursor ---
      if (window.matchMedia('(pointer: fine)').matches) {
        gsap.utils.toArray('.btn').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
          const onMove = (e) => {
            const r = btn.getBoundingClientRect();
            xTo(Math.round((e.clientX - (r.left + r.width / 2)) * 0.25));
            yTo(Math.round((e.clientY - (r.top + r.height / 2)) * 0.35));
          };
          const onLeave = () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
          on(btn, 'mousemove', onMove);
          on(btn, 'mouseleave', onLeave);
        });
      }

      const onLoad = () => ScrollTrigger.refresh();
      on(window, 'load', onLoad);
      ScrollTrigger.refresh();
    });

    return () => {
      clearTimeout(loaderGuard);
      ctx.revert();
      cleanups.forEach((fn) => fn());
      gsap.ticker.remove(raf);
      lenis.destroy();
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden="true" />
      {loading && (
        <div ref={loaderRef} className="motion-loader" aria-hidden="true">
          <span className="motion-loader-ball" />
          <span className="motion-loader-text">SMK JAYANEGARA</span>
          <span className="motion-loader-sub">Handal • Berkarakter</span>
        </div>
      )}
    </>
  );
}
