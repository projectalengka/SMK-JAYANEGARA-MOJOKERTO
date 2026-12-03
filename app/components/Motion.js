'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// Halaman-halaman beranda (snap pages) — untuk navigasi dot di tepi kanan.
const PAGE_SECTIONS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'kampus', label: 'Kampus' },
  { id: 'jurusan', label: 'Jurusan' },
  { id: 'galeri-jurusan', label: 'Galeri Jurusan' },
  { id: 'stats', label: 'Statistik' },
  { id: 'galeri', label: 'Kehidupan' },
  { id: 'ppdb', label: 'PPDB' },
  { id: 'testimoni', label: 'Testimoni' },
  { id: 'daftar', label: 'Daftar' },
];

// Motion global — dipulihkan dari file awal: Lenis smooth scroll +
// GSAP (loader bola gradient, hero per-huruf + garis gambar,
// scrub slogan, progress bar, divider circle, marquee yang
// makin cepat saat scroll, statement word-scrub, reveal, parallax,
// count-up statistik, tombol magnetik). Hormati prefers-reduced-motion.
// Semua state awal diatur lewat JS (bukan CSS-hidden), jadi kalau GSAP
// gagal dimuat konten tetap terlihat.
export default function Motion() {
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState(0);
  const pathname = usePathname();
  const barRef = useRef(null);
  const loaderRef = useRef(null);
  const lenisRef = useRef(null);
  const firstLoadRef = useRef(true);

  useEffect(() => {
    // REDESIGN: scroll-snap hanya di beranda — class di <html> mengaktifkan
    // CSS snap (y proximity) + scroll-padding; halaman lain tetap normal.
    const isHome = pathname === '/';
    document.documentElement.classList.toggle('snap-home', isHome);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      document.body.classList.add('no-anim');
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
    // Catatan soal snap: Lenis + scroll-snap proximity (bukan mandatory)
    // adalah kombinasi yang aman — snap hanya "membantu" saat scroll
    // hampir berhenti di dekat batas halaman; scroll tetap bebas dan
    // tidak ada section yang terkunci. Di sentuhan (touch) Lenis tidak
    // menghaluskan scroll (native), jadi snap CSS bekerja penuh di HP.
    const lenis = new Lenis({ lerp: 0.075, duration: 1.6, smoothWheel: true });
    lenisRef.current = lenis;
    // Diekspos agar penampil (mis. LifeViewer) bisa stop/start scroll
    // saat overlay dibuka/ditutup.
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Anchor #... di-scroll lewat Lenis (dengan offset header).
    const onAnchorClick = (e) => {
      const a = e.target.closest('a[href^="#"], a[href^="/#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href) return;
      if (href === '#top') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.4 });
        return;
      }
      const id = href.startsWith('/#') ? href.slice(1) : href;
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return; // biarkan navigasi Next.js berjalan (beda halaman)
      if (window.location.pathname !== '/') return;
      e.preventDefault();
      // Offset = scroll-padding-top (96 desktop / 84 mobile) supaya
      // tujuan anchor mendarat tepat di titik snap halaman.
      const off = window.innerWidth <= 640 ? -84 : -96;
      lenis.scrollTo(target, { offset: off, duration: 1.4 });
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

      // --- Navigasi dot halaman (beranda): dot aktif mengikuti section
      // yang sedang terlihat; klik dot melompat ke halaman itu via Lenis.
      if (pathname === '/') {
        PAGE_SECTIONS.forEach((sec, i) => {
          const el = document.getElementById(sec.id);
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => {
              if (self.isActive) setActivePage(i);
            },
          });
        });
      }

      // --- Marquee: loop tak berujung, kecepatan merespons scroll ---
      const track = document.querySelector('.marquee-track');
      let marqueeTween = null;
      let resetCall = null;
      if (track) {
        marqueeTween = gsap.to(track, { xPercent: -50, duration: 26, repeat: -1, ease: 'none' });
        const onScrollVel = (ev) => {
          const v = Math.abs(ev?.velocity || 0);
          marqueeTween.timeScale(1 + Math.min(v / 6, 4));
          if (resetCall) resetCall.kill();
          resetCall = gsap.delayedCall(0.7, () => marqueeTween.timeScale(1));
        };
        lenis.on('scroll', onScrollVel);
      }

      // --- Hero intro (hanya saat pertama kali load) — urutan file awal ---
      if (isFirst) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (loaderRef.current) {
          tl.to(loaderRef.current, {
            opacity: 0,
            duration: 0.5,
            delay: 0.45,
            onComplete: () => setLoading(false),
          });
        }
        tl.fromTo('#heroEyebrow', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.05 }, '-=0.15')
          .fromTo(
            '#heroPpdbRow',
            { opacity: 0, y: -10, scale: 0.92 },
            { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.6)', delay: 0.15 },
            '-=0.6',
          )
          .fromTo(
            '.g-row1 .ch',
            { yPercent: 120, rotate: 8, opacity: 0 },
            { yPercent: 0, rotate: 0, opacity: 1, duration: 1.05, stagger: 0.055, ease: 'power4.out', delay: 0.25 },
            '-=0.5',
          )
          .fromTo(
            '.g-row2 .ch',
            { yPercent: 120, rotate: -6, opacity: 0 },
            { yPercent: 0, rotate: 0, opacity: 1, duration: 1.05, stagger: 0.045, ease: 'power4.out', delay: 0.55 },
            '-=0.7',
          )
          .fromTo(
            '.g-spark',
            { scale: 0, rotate: -90 },
            { scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(2)', delay: 0.95 },
            '-=0.8',
          )
          .fromTo(
            '.orbit-badge',
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 1, ease: 'elastic.out(1,.5)', delay: 0.9 },
            '-=0.8',
          )
          .fromTo(
            '.slogan-note span',
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, delay: 1 },
            '-=0.8',
          )
          .fromTo(
            '#sloganMeta, #pathways',
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 1.05, stagger: 0.14, delay: 0.85 },
            '-=0.7',
          );
        // Garis bawah slogan menggambar sendiri
        const sp = document.getElementById('sloganPath');
        if (sp) {
          try {
            const L = sp.getTotalLength();
            sp.style.strokeDasharray = L;
            sp.style.strokeDashoffset = L;
            gsap.to(sp, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', delay: 1.05 });
          } catch (e) {
            /* abaikan */
          }
        }
        // Campus showcase: foto utama terbuka dari bawah, pelengkap meluncur
        gsap.fromTo('.campus-head', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.55 });
        gsap.fromTo(
          '#campMain',
          { clipPath: 'inset(100% 0 0 0)', y: 34 },
          { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.4, ease: 'power4.inOut', delay: 0.6 },
        );
        gsap.fromTo('#campMainImg', { scale: 1.28 }, { scale: 1.06, duration: 2, ease: 'power3.out', delay: 0.6 });
        gsap.fromTo(
          '.camp-small',
          { x: 64, opacity: 0, rotate: 2.5 },
          { x: 0, opacity: 1, rotate: 0, duration: 1.15, stagger: 0.16, ease: 'power4.out', delay: 0.95, clearProps: 'opacity' },
        );
        gsap.fromTo('.camp-small img', { scale: 1.24 }, { scale: 1, duration: 1.7, stagger: 0.16, ease: 'power3.out', delay: 0.95 });
        gsap.fromTo('#campMain .camp-info .ci-card', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, delay: 1.45 });
        gsap.fromTo('.camp-view', { scale: 0, rotate: -70 }, { scale: 1, rotate: 0, duration: 1, ease: 'elastic.out(1,.5)', delay: 1.5 });
        gsap.fromTo('.campus-foot', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, delay: 1.35 });
        gsap.fromTo('.camp-shine', { left: '-55%' }, { left: '118%', duration: 1.3, ease: 'power2.inOut', delay: 1.55, stagger: 0.18 });
        // Gerakan hidup berkelanjutan (mulai setelah intro selesai)
        gsap.to('.g-spark', { rotate: 180, scale: 1.25, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.6 });
        gsap.to('.orbit-badge', { y: 10, duration: 3.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.6 });

        // Slogan scrub saat scroll: dua baris bergerak berlawanan + melebar
        gsap.to('#gRow1', {
          x: -34,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.1 },
        });
        gsap.to('#gRow2', {
          x: 34,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 },
        });
        gsap.to('.orbit-badge', {
          rotate: 28,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 },
        });
        // Parallax kursor di slogan
        if (window.matchMedia('(pointer: fine)').matches) {
          const stageEl = document.getElementById('sloganStage');
          if (stageEl) {
            stageEl.addEventListener('mousemove', (e) => {
              const r = stageEl.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;
              const ny = (e.clientY - r.top) / r.height - 0.5;
              gsap.to('#gRow1', { xPercent: nx * 1.2, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
              gsap.to('#gRow2', { xPercent: nx * -1.4, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
              gsap.to('.orbit-badge', { x: nx * 18, y: ny * 14, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
            });
            stageEl.addEventListener('mouseleave', () => {
              gsap.to('#gRow1,#gRow2', { xPercent: 0, duration: 1, ease: 'elastic.out(1,.5)' });
            });
          }
        }
      }

      // --- Lingkaran divider bergerak horizontal mengikuti scroll ---
      const dividerCirc = document.getElementById('dividerCirc');
      if (dividerCirc) {
        gsap.to('#dividerCirc', {
          x: () => Math.min(280, window.innerWidth * 0.2),
          scrollTrigger: { trigger: '.divider', start: 'top 92%', end: 'bottom 25%', scrub: 1.4 },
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

      // --- Judul section: baris meluncur naik ---
      document.querySelectorAll('.sec-head h2, .statement h2').forEach((h) => {
        gsap.fromTo(h.querySelectorAll('.rl > span'), {
          yPercent: 118,
        }, {
          yPercent: 0,
          duration: 1.2,
          stagger: 0.1,
          ease: 'power4.out',
          scrollTrigger: { trigger: h, start: 'top 88%' },
        });
      });

      // --- Parallax foto [data-plx] ---
      document.querySelectorAll('[data-plx]').forEach((img) => {
        gsap.fromTo(img, { yPercent: -6 }, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
        });
      });

      // --- Statement: kata menyala satu-satu mengikuti scroll ---
      const st = document.getElementById('statementText');
      if (st && !st.querySelector('.w')) {
        const gradWords = ['mendesain', 'membongkar', 'portofolio', 'keterampilan'];
        const words = st.textContent.trim().split(/\s+/);
        st.innerHTML = words
          .map((w) => {
            const clean = w.replace(/[^A-Za-z]/g, '').toLowerCase();
            return `<span class="w${gradWords.indexOf(clean) > -1 ? ' wgrad' : ''}">${w}</span>`;
          })
          .join(' ');
        gsap.to('#statementText .w', {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          // Bukan scrub: halaman statement setinggi layar + snap membuat
          // scrub tidak pernah mencapai akhir sehingga kata terakhir
          // tertinggal pucat. Sekali terlihat, semua kata menyala penuh.
          scrollTrigger: { trigger: '.statement', start: 'top 75%', once: true },
        });
      }

      // --- Angka statistik menghitung naik (data-to, seperti file awal) ---
      document.querySelectorAll('.count').forEach((el) => {
        const to = +el.dataset.to;
        if (Number.isNaN(to)) return;
        const obj = { v: 0 };
        ScrollTrigger.create({
          trigger: el,
          start: 'top 92%',
          once: true,
          onEnter: () => {
            gsap.to(obj, {
              v: to,
              duration: 2,
              ease: 'power3.out',
              onUpdate: () => {
                el.textContent = Math.round(obj.v).toLocaleString('id-ID');
              },
            });
          },
        });
      });

      // --- Tombol magnetik (.magnet) — translasi dibulatkan ke piksel utuh ---
      if (window.matchMedia('(pointer: fine)').matches) {
        gsap.utils.toArray('.magnet').forEach((el) => {
          const onMove = (e) => {
            const r = el.getBoundingClientRect();
            gsap.to(el, {
              x: Math.round((e.clientX - r.left - r.width / 2) * 0.22),
              y: Math.round((e.clientY - r.top - r.height / 2) * 0.22),
              duration: 0.6,
              ease: 'power3.out',
              snap: { x: 1, y: 1 },
            });
          };
          const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.45)', snap: { x: 1, y: 1 } });
          on(el, 'mousemove', onMove);
          on(el, 'mouseleave', onLeave);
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
      lenisRef.current = null;
      if (window.__lenis === lenis) window.__lenis = null;
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
      document.documentElement.classList.remove('snap-home');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const goToPage = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const off = window.innerWidth <= 640 ? -84 : -96;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: off, duration: 1.3 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden="true" />
      {pathname === '/' && (
        <nav className="page-dots" aria-label="Navigasi halaman">
          {PAGE_SECTIONS.map((sec, i) => (
            <button
              key={sec.id}
              type="button"
              className={i === activePage ? 'on' : ''}
              aria-label={`Ke halaman ${sec.label}`}
              aria-current={i === activePage ? 'true' : undefined}
              onClick={() => goToPage(sec.id)}
            >
              <span>{sec.label}</span>
            </button>
          ))}
        </nav>
      )}
      {loading && (
        <div ref={loaderRef} className="motion-loader" aria-hidden="true">
          <span className="motion-loader-ball" />
          <span className="motion-loader-text">
            JAYA<em>NEGARA</em>
          </span>
        </div>
      )}
    </>
  );
}
