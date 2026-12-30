import React, { useEffect, useMemo, useRef, useState } from 'react';

const ARCHIVE_ITEMS = [
  {
    id: 'portrait',
    category: 'portrait',
    title: 'Velvet Chiaroscuro',
    tag: 'PORTRAIT · 85MM',
    exif: '85mm · f/1.4 · 1/200s · ISO 160',
    desc: 'Editorial portrait lit with a single diffused softbox against charcoal velvet.',
    src: 'https://images.unsplash.com/photo-1515138692129-197a2c608cfd?auto=format&fit=crop&w=1200&q=85',
    full: 'https://images.unsplash.com/photo-1515138692129-197a2c608cfd?auto=format&fit=crop&w=1600&q=85',
    alt: 'Editorial portrait in moody lighting',
  },
  {
    id: 'wedding',
    category: 'wedding',
    title: 'Amber Dusk Vows',
    tag: 'WEDDING · 35MM',
    exif: '35mm · f/1.8 · 1/320s · ISO 800',
    desc: 'Twilight wedding ceremony framed with warm courtyard bokeh.',
    src: 'https://images.unsplash.com/photo-1701027650719-26d223876edc?auto=format&fit=crop&w=1200&q=85',
    full: 'https://images.unsplash.com/photo-1701027650719-26d223876edc?auto=format&fit=crop&w=1600&q=85',
    alt: 'Indian wedding couple at dusk',
  },
  {
    id: 'street',
    category: 'street',
    title: 'Rain on Tungsten',
    tag: 'STREET · 50MM',
    exif: '50mm · f/1.2 · 1/125s · ISO 1600',
    desc: 'Late-night street reflection rendered with rich blacks and warm halation.',
    src: 'https://images.unsplash.com/photo-1646338586987-bad05b760720?auto=format&fit=crop&w=1200&q=85',
    full: 'https://images.unsplash.com/photo-1646338586987-bad05b760720?auto=format&fit=crop&w=1600&q=85',
    alt: 'Rainy night street reflection',
  },
  {
    id: 'macro',
    category: 'commercial',
    title: 'Obsidian Horology',
    tag: 'MACRO · 90MM',
    exif: '90mm · f/5.6 · 1/160s · ISO 100',
    desc: 'Luxury commercial watch study captured on wet dark slate.',
    src: 'https://images.unsplash.com/photo-1526648856597-c2b6745ad7bd?auto=format&fit=crop&w=1200&q=85',
    full: 'https://images.unsplash.com/photo-1526648856597-c2b6745ad7bd?auto=format&fit=crop&w=1600&q=85',
    alt: 'Macro watch on black slate',
  },
  {
    id: 'studio',
    category: 'portrait',
    title: 'Behind the Viewfinder',
    tag: 'STUDIO · 35MM',
    exif: '35mm · f/1.4 · 1/250s · ISO 640',
    desc: 'Self-portrait silhouette inside the darkroom studio during lighting tests.',
    src: 'https://images.unsplash.com/photo-1497316730643-415fac54a2af?auto=format&fit=crop&w=1200&q=85',
    full: 'https://images.unsplash.com/photo-1497316730643-415fac54a2af?auto=format&fit=crop&w=1600&q=85',
    alt: 'Photographer silhouette in studio haze',
  },
  {
    id: 'camera',
    category: 'commercial',
    title: 'Instrument of Light',
    tag: 'HARDWARE · 50MM',
    exif: '50mm · f/4.0 · 1/125s · ISO 100',
    desc: 'Studio hero study of matte-black camera hardware and multi-coated glass.',
    src: 'https://images.unsplash.com/photo-1621945762389-d8012f045927?auto=format&fit=crop&w=1200&q=85',
    full: 'https://images.unsplash.com/photo-1621945762389-d8012f045927?auto=format&fit=crop&w=1600&q=85',
    alt: 'Studio photograph of black mirrorless camera',
  },
];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'street', label: 'Street' },
  { id: 'commercial', label: 'Macro' },
];

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function App() {
  const [preloaderPct, setPreloaderPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [flashing, setFlashing] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    type: 'Editorial Portrait',
    date: '',
    notes: '',
  });

  const scrollProgressRef = useRef(null);
  const bokehCanvasRef = useRef(null);
  const heroStageRef = useRef(null);
  const stageTiltRef = useRef(null);
  const cardSpecularRef = useRef(null);
  const ringOuterRef = useRef(null);
  const ringInnerRef = useRef(null);
  const hudAngleRef = useRef(null);
  const reticleRef = useRef(null);
  const dotRef = useRef(null);
  const reticleLabelRef = useRef(null);
  const filterTabsRef = useRef(null);
  const filterIndicatorRef = useRef(null);

  const triggerFlash = () => {
    setFlashing(false);
    requestAnimationFrame(() => setFlashing(true));
    setTimeout(() => setFlashing(false), 340);
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

  // Preloader
  useEffect(() => {
    let p = 0;
    const timer = setInterval(() => {
      p += Math.floor(Math.random() * 20) + 14;
      if (p >= 100) {
        setPreloaderPct(100);
        clearInterval(timer);
        setTimeout(() => {
          setReady(true);
          document.body.classList.add('ready');
        }, 200);
      } else {
        setPreloaderPct(p);
      }
    }, 50);
    return () => clearInterval(timer);
  }, []);

  // Scroll progress, navbar, kinetic typography drift & reveals
  useEffect(() => {
    const kineticLines = document.querySelectorAll('.kinetic-line');
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      if (scrollProgressRef.current) scrollProgressRef.current.style.width = `${pct}%`;
      setScrolled(scrollY > 40);

      kineticLines.forEach((line, idx) => {
        const rect = line.getBoundingClientRect();
        const offset = (rect.top - window.innerHeight * 0.5) * 0.14;
        const dir = line.dataset.direction === 'right' ? -1 : 1;
        const shift = Math.max(-140, Math.min(140, offset * dir * (idx === 1 ? 1.15 : 0.9)));
        line.style.transform = `translate3d(${shift}px, 0, 0)`;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = Number(el.dataset.count || 0);
            const suffix = el.dataset.suffix || '';
            const start = performance.now();
            const step = (now) => {
              const t = Math.min((now - start) / 1200, 1);
              const eased = 1 - Math.pow(1 - t, 3);
              el.textContent = `${Math.round(target * eased)}${suffix}`;
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );
    document.querySelectorAll('[data-count]').forEach((el) => counterObserver.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      revealObserver.disconnect();
      counterObserver.disconnect();
    };
  }, []);

  // Bokeh Canvas
  useEffect(() => {
    const canvas = bokehCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.4 + 0.6,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -Math.random() * 0.35 - 0.08,
      a: Math.random() * 0.45 + 0.1,
      warm: Math.random() > 0.35,
    }));

    let raf;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(232, 184, 130, ${p.a})`
          : `rgba(180, 200, 230, ${p.a * 0.7})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Scroll-Linked 3D Hero Camera Rotation + Mouse Hover Tilt
  useEffect(() => {
    const heroStage = heroStageRef.current;
    let mouseRotX = 0;
    let mouseRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let curRotZ = 0;
    let curScale = 1;
    let curShiftY = 0;

    const onMove = (e) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseRotY = (x - 0.5) * 20;
      mouseRotX = (0.5 - y) * 16;
      if (cardSpecularRef.current) {
        cardSpecularRef.current.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255, 226, 186, 0.24), transparent 55%)`;
      }
    };
    const onLeave = () => {
      mouseRotX = 0;
      mouseRotY = 0;
    };

    if (heroStage && window.matchMedia('(hover: hover)').matches) {
      heroStage.addEventListener('mousemove', onMove);
      heroStage.addEventListener('mouseleave', onLeave);
    }

    let raf;
    const update = () => {
      if (stageTiltRef.current) {
        const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrollRatio = Math.max(0, Math.min(1, window.scrollY / Math.min(docHeight, 1100)));

        const targetRotY = scrollRatio * 180 + mouseRotY;
        const targetRotX = Math.sin(scrollRatio * Math.PI) * 14 + mouseRotX;
        const targetRotZ = Math.sin(scrollRatio * Math.PI * 1.5) * 5;
        const targetScale = 1 - scrollRatio * 0.08;
        const targetShiftY = scrollRatio * 48;

        curRotX += (targetRotX - curRotX) * 0.1;
        curRotY += (targetRotY - curRotY) * 0.1;
        curRotZ += (targetRotZ - curRotZ) * 0.1;
        curScale += (targetScale - curScale) * 0.1;
        curShiftY += (targetShiftY - curShiftY) * 0.1;

        stageTiltRef.current.style.transform = `translate3d(0, ${curShiftY}px, 0) scale(${curScale}) rotateX(${curRotX}deg) rotateY(${curRotY}deg) rotateZ(${curRotZ}deg)`;

        if (ringOuterRef.current) {
          ringOuterRef.current.style.transform = `translateZ(-55px) rotateZ(${window.scrollY * 0.12}deg)`;
        }
        if (ringInnerRef.current) {
          ringInnerRef.current.style.transform = `translateZ(-35px) rotateZ(${-window.scrollY * 0.22}deg)`;
        }
        if (hudAngleRef.current) {
          const deg = Math.round(((curRotY % 360) + 360) % 360);
          hudAngleRef.current.textContent = `ROT ${String(deg).padStart(2, '0')}°`;
        }
      }
      raf = requestAnimationFrame(update);
    };
    update();

    return () => {
      cancelAnimationFrame(raf);
      heroStage?.removeEventListener('mousemove', onMove);
      heroStage?.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Custom Camera Focus Reticle Cursor + Magnetic Buttons
  useEffect(() => {
    const reticle = reticleRef.current;
    const dot = dotRef.current;
    if (!reticle || !dot || !window.matchMedia('(pointer: fine)').matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX = mouseX;
    let curY = mouseY;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      document.body.classList.add('has-cursor');
    };
    document.addEventListener('mousemove', onMouseMove);

    let raf;
    const tick = () => {
      curX += (mouseX - curX) * 0.16;
      curY += (mouseY - curY) * 0.16;
      reticle.style.left = `${curX}px`;
      reticle.style.top = `${curY}px`;
      raf = requestAnimationFrame(tick);
    };
    tick();

    const bindHover = () => {
      document.querySelectorAll('[data-cursor]').forEach((el) => {
        el.onmouseenter = () => {
          reticle.classList.add('is-active');
          if (reticleLabelRef.current) reticleLabelRef.current.textContent = el.dataset.cursor || '';
        };
        el.onmouseleave = () => {
          reticle.classList.remove('is-active');
          if (reticleLabelRef.current) reticleLabelRef.current.textContent = '';
        };
      });
    };
    bindHover();

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', onMouseMove);
    };
  }, [activeFilter, ready]);

  // Filter pill indicator
  useEffect(() => {
    const moveIndicator = () => {
      const container = filterTabsRef.current;
      const indicator = filterIndicatorRef.current;
      const btn = container?.querySelector('.filter-btn.active');
      if (!container || !indicator || !btn) return;
      const pRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      indicator.style.width = `${bRect.width}px`;
      indicator.style.transform = `translateX(${bRect.left - pRect.left - 6}px)`;
    };
    moveIndicator();
    window.addEventListener('resize', moveIndicator);
    return () => window.removeEventListener('resize', moveIndicator);
  }, [activeFilter, ready]);

  // Lock body scroll when modal open & keyboard shortcuts
  useEffect(() => {
    document.body.style.overflow = lightboxIdx !== null || bookingOpen ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setBookingOpen(false);
      } else if (lightboxIdx !== null) {
        if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % ARCHIVE_ITEMS.length);
        if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + ARCHIVE_ITEMS.length) % ARCHIVE_ITEMS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, bookingOpen]);

  const filteredItems = useMemo(
    () => (activeFilter === 'all' ? ARCHIVE_ITEMS : ARCHIVE_ITEMS.filter((i) => i.category === activeFilter)),
    [activeFilter]
  );

  const openBooking = () => {
    setMobileOpen(false);
    setBookingRef(null);
    setBookingOpen(true);
    triggerFlash();
  };

  const handleCopyEmail = async () => {
    const email = 'gowthambabu1080@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast(`COPIED · ${email.toUpperCase()}`);
    } catch {
      showToast(email.toUpperCase());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      showToast('PLEASE FILL IN YOUR NAME AND EMAIL');
      return;
    }
    setBookingSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast((data.error || 'SUBMISSION FAILED').toUpperCase());
        return;
      }
      triggerFlash();
      setBookingRef(data.id || 'SAVED');
      setForm({ name: '', email: '', type: 'Editorial Portrait', date: '', notes: '' });
    } catch {
      showToast('API OFFLINE — PLEASE START THE .NET CORE BACKEND');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const activeLightbox = lightboxIdx !== null ? ARCHIVE_ITEMS[lightboxIdx] : null;

  return (
    <>
      <div className="film-grain" aria-hidden="true" />
      <div className="scroll-progress" ref={scrollProgressRef} aria-hidden="true" />

      {/* Preloader */}
      <div className={`preloader ${ready ? 'hidden' : ''}`} aria-hidden="true">
        <div className="preloader-inner">
          <div className="aperture-ring">
            <span /><span /><span /><span />
          </div>
          <div className="preloader-label">
            <span className="mono-tag">GOWTHAM CANDY</span>
            <span className="preloader-count">{String(preloaderPct).padStart(2, '0')}%</span>
          </div>
        </div>
      </div>

      {/* Custom Cursor */}
      <div className="cursor-reticle" ref={reticleRef} aria-hidden="true">
        <span className="reticle-corner tl" />
        <span className="reticle-corner tr" />
        <span className="reticle-corner bl" />
        <span className="reticle-corner br" />
        <span className="reticle-label" ref={reticleLabelRef} />
      </div>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />

      {/* Glass Navbar */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <a href="#top" className="brand magnetic" data-cursor="HOME">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-text">
            <span className="brand-name">Gowtham Candy</span>
            <span className="brand-sub mono-tag">PHOTOGRAPHY</span>
          </span>
        </a>

        <nav className="nav-links glass-pill" aria-label="Primary navigation">
          <a href="#bento" className="nav-link magnetic">Showcase</a>
          <a href="#kinetic" className="nav-link magnetic">Craft</a>
          <a href="#gallery" className="nav-link magnetic">Archive</a>
          <a href="#experience" className="nav-link magnetic">Story</a>
          <a href="#contact" className="nav-link magnetic">Contact</a>
        </nav>

        <div className="nav-actions">
          <button className="btn-glass btn-sm magnetic" id="openBookingTop" onClick={openBooking} data-cursor="BOOK">
            <span className="btn-dot" />
            <span>Book a Shoot</span>
          </button>
          <button
            className={`mobile-menu-btn ${mobileOpen ? 'open' : ''}`}
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation"
          >
            <span /><span />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
        <nav className="mobile-nav">
          {['#bento', '#kinetic', '#gallery', '#experience', '#contact'].map((href) => (
            <a key={href} href={href} className="mobile-link" onClick={() => setMobileOpen(false)}>
              {href.replace('#', '').replace(/^./, (c) => c.toUpperCase())}
            </a>
          ))}
          <button className="btn-primary" onClick={openBooking}>Book a Session</button>
        </nav>
      </div>

      <main id="top">
        {/* 3D Scroll-Rotating Camera Hero */}
        <section className="hero" id="hero">
          <div className="hero-glow glow-amber" aria-hidden="true" />
          <div className="hero-glow glow-cool" aria-hidden="true" />
          <canvas className="bokeh-canvas" ref={bokehCanvasRef} aria-hidden="true" />

          <div className="hero-grid container">
            <div className="hero-copy">
              <div className="eyebrow-glass reveal-up">
                <span className="live-dot" />
                <span className="mono-tag">5+ YEARS OF VISUAL STORYTELLING</span>
              </div>

              <h1 className="hero-title">
                <span className="title-line reveal-mask"><span>Shadows</span></span>
                <span className="title-line reveal-mask delay-1"><span className="italic-serif">carved in</span></span>
                <span className="title-line reveal-mask delay-2"><span className="outline-text">Light.</span></span>
              </h1>

              <p className="hero-subtitle reveal-up delay-3">
                High-contrast editorial portraits, atmospheric weddings, and nocturnal cinema crafted by{' '}
                <strong>Gowtham Candy Photography</strong>. Every frame metered for mood, depth, and stillness.
              </p>

              <div className="hero-cta-row reveal-up delay-4">
                <button className="btn-primary magnetic shutter-trigger" onClick={openBooking} data-cursor="SHOOT">
                  <span>Reserve Your Date</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </button>
                <a href="#bento" className="btn-glass magnetic" data-cursor="VIEW">
                  <span>Explore Bento</span>
                </a>
              </div>

              <div className="hero-metrics reveal-up delay-5">
                <div className="metric-item">
                  <span className="metric-val" data-count="5" data-suffix="+">0+</span>
                  <span className="metric-key mono-tag">YEARS EXP.</span>
                </div>
                <div className="metric-divider" />
                <div className="metric-item">
                  <span className="metric-val" data-count="320" data-suffix="+">0+</span>
                  <span className="metric-key mono-tag">STORIES</span>
                </div>
                <div className="metric-divider" />
                <div className="metric-item">
                  <span className="metric-val" data-count="48" data-suffix="K">0K</span>
                  <span className="metric-key mono-tag">FRAMES</span>
                </div>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} aria-label="Interactive 3D camera showcase">
              <div className="stage-tilt" ref={stageTiltRef}>
                <div className="stage-ring ring-outer" ref={ringOuterRef} aria-hidden="true" />
                <div className="stage-ring ring-inner" ref={ringInnerRef} aria-hidden="true" />

                <div className="hero-card glass-surface" data-cursor="DRAG / SCROLL">
                  <div className="card-specular" ref={cardSpecularRef} aria-hidden="true" />
                  <div className="camera-frame">
                    <img
                      src="https://images.unsplash.com/photo-1621945762389-d8012f045927?auto=format&fit=crop&w=1600&q=85"
                      alt="Matte black full-frame mirrorless camera with prime lens"
                      className="hero-camera-img"
                    />
                    <div className="lens-vignette" aria-hidden="true" />
                  </div>
                  <div className="vf-corners" aria-hidden="true"><span /><span /><span /><span /></div>
                  <div className="hud-top">
                    <span className="hud-pill mono-tag"><span className="rec-dot" /> RAW · 14-BIT</span>
                    <span className="hud-pill mono-tag">f/1.2</span>
                  </div>
                  <div className="hud-bottom">
                    <div className="hud-exif">
                      <span className="mono-tag">50MM</span>
                      <span className="hud-sep">·</span>
                      <span className="mono-tag">1/250S</span>
                      <span className="hud-sep">·</span>
                      <span className="mono-tag">ISO 400</span>
                    </div>
                    <span className="hud-focus mono-tag" ref={hudAngleRef}>ROT 00°</span>
                  </div>
                </div>

                <div className="float-chip chip-exp glass-surface" aria-hidden="true">
                  <span className="chip-big">5+</span>
                  <div className="chip-meta">
                    <span className="chip-title">Years Behind</span>
                    <span className="chip-sub mono-tag">THE LENS</span>
                  </div>
                </div>

                <div className="float-chip chip-rating glass-surface" aria-hidden="true">
                  <div className="stars">★★★★★</div>
                  <span className="chip-sub mono-tag">4.9 / 5 CLIENT LOVE</span>
                </div>

                <div className="float-chip chip-gear glass-surface" aria-hidden="true">
                  <span className="mono-tag chip-accent">PRIMARY RIG</span>
                  <span className="chip-title">Full-Frame Cinema + Prime Glass</span>
                </div>
              </div>
            </div>
          </div>

          <a href="#marquee" className="scroll-cue" aria-label="Scroll down">
            <span className="mono-tag">SCROLL TO EXPLORE</span>
            <span className="scroll-line"><span /></span>
          </a>
        </section>

        {/* Kinetic Marquee */}
        <section className="marquee-section" id="marquee">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div className="marquee-group" key={dup} aria-hidden={dup === 1}>
                <span>EDITORIAL PORTRAITS</span><span className="m-star">✦</span>
                <span className="m-outline">LUXURY WEDDINGS</span><span className="m-star">✦</span>
                <span>NOCTURNAL STREET</span><span className="m-star">✦</span>
                <span className="m-outline">COMMERCIAL MACRO</span><span className="m-star">✦</span>
                <span>COLOR GRADING</span><span className="m-star">✦</span>
              </div>
            ))}
          </div>
        </section>

        {/* Bento Grid */}
        <section className="section container" id="bento">
          <div className="section-head reveal-up">
            <div>
              <span className="mono-tag accent-tag">01 / CURATED BENTO</span>
              <h2 className="section-title">Selected <span className="italic-serif">Moods</span> &amp; Frames</h2>
            </div>
            <p className="section-lead">
              An asymmetric window into Gowtham Candy’s signature dark-toned visual language — pairing raw human emotion with optical precision.
            </p>
          </div>

          <div className="bento-grid">
            <article className="bento-card bento-tall glass-surface tilt-card reveal-up" onClick={() => setLightboxIdx(0)} data-cursor="OPEN">
              <img src={ARCHIVE_ITEMS[0].full} alt={ARCHIVE_ITEMS[0].alt} loading="lazy" />
              <div className="bento-overlay">
                <div className="bento-top">
                  <span className="glass-badge mono-tag">PORTRAIT</span>
                  <span className="bento-index mono-tag">01</span>
                </div>
                <div className="bento-bottom">
                  <h3>Velvet Chiaroscuro</h3>
                  <p className="mono-tag">85MM · f/1.4 · ISO 160</p>
                </div>
              </div>
            </article>

            <article className="bento-card bento-stat glass-surface reveal-up delay-1">
              <div className="stat-glow" aria-hidden="true" />
              <span className="mono-tag accent-tag">EXPERIENCE</span>
              <div className="stat-giant"><span data-count="5" data-suffix="+">0+</span></div>
              <h3>Years of moody visual craft</h3>
              <p>Mastering available light, dark studio sculpture, and cinema-grade color science across weddings and campaigns.</p>
              <div className="stat-footer mono-tag"><span>EST. 2021</span><span>·</span><span>WORLDWIDE</span></div>
            </article>

            <article className="bento-card bento-wide glass-surface tilt-card reveal-up delay-2" onClick={() => setLightboxIdx(1)} data-cursor="OPEN">
              <img src={ARCHIVE_ITEMS[1].full} alt={ARCHIVE_ITEMS[1].alt} loading="lazy" />
              <div className="bento-overlay">
                <div className="bento-top">
                  <span className="glass-badge mono-tag">WEDDING</span>
                  <span className="bento-index mono-tag">02</span>
                </div>
                <div className="bento-bottom">
                  <h3>Amber Dusk Vows</h3>
                  <p className="mono-tag">35MM · f/1.8 · ISO 800</p>
                </div>
              </div>
            </article>

            <article className="bento-card bento-square glass-surface tilt-card reveal-up" onClick={() => setLightboxIdx(2)} data-cursor="OPEN">
              <img src={ARCHIVE_ITEMS[2].full} alt={ARCHIVE_ITEMS[2].alt} loading="lazy" />
              <div className="bento-overlay">
                <div className="bento-top">
                  <span className="glass-badge mono-tag">STREET</span>
                  <span className="bento-index mono-tag">03</span>
                </div>
                <div className="bento-bottom">
                  <h3>Rain on Tungsten</h3>
                  <p className="mono-tag">50MM · f/1.2 · ISO 1600</p>
                </div>
              </div>
            </article>

            <article className="bento-card bento-square glass-surface tilt-card reveal-up delay-1" onClick={() => setLightboxIdx(3)} data-cursor="OPEN">
              <img src={ARCHIVE_ITEMS[3].full} alt={ARCHIVE_ITEMS[3].alt} loading="lazy" />
              <div className="bento-overlay">
                <div className="bento-top">
                  <span className="glass-badge mono-tag">MACRO</span>
                  <span className="bento-index mono-tag">04</span>
                </div>
                <div className="bento-bottom">
                  <h3>Obsidian Horology</h3>
                  <p className="mono-tag">90MM · f/5.6 · ISO 100</p>
                </div>
              </div>
            </article>

            <article className="bento-card bento-gear glass-surface reveal-up delay-2">
              <div className="gear-header">
                <span className="mono-tag accent-tag">IN THE BAG</span>
                <span className="gear-dot" />
              </div>
              <h3>Optical Arsenal</h3>
              <ul className="gear-list">
                <li><span>Body</span><strong>Full-Frame Mirrorless Pro</strong></li>
                <li><span>Portrait</span><strong>85mm f/1.4 Prime</strong></li>
                <li><span>Cinema</span><strong>50mm f/1.2 Prime</strong></li>
                <li><span>Story</span><strong>35mm f/1.8 Wide</strong></li>
                <li><span>Macro</span><strong>90mm f/2.8 G Macro</strong></li>
              </ul>
              <div className="gear-footer mono-tag">COLOR-CALIBRATED · 16-BIT RAW WORKFLOW</div>
            </article>
          </div>
        </section>

        {/* Kinetic Typography Statement */}
        <section className="kinetic-section" id="kinetic">
          <div className="kinetic-inner">
            <div className="kinetic-line" data-direction="left">
              <span>MOMENTS</span><span className="italic-serif accent-serif">dissolve</span><span className="outline-text">LIGHT</span>
            </div>
            <div className="kinetic-line" data-direction="right">
              <span className="outline-text">REMAINS</span><span className="italic-serif accent-serif">eternally</span><span>RAW</span>
            </div>
            <div className="kinetic-line" data-direction="left">
              <span>GOWTHAM</span><span className="italic-serif accent-serif">candy</span><span className="outline-text">STUDIO</span>
            </div>
          </div>
          <div className="container kinetic-caption glass-surface reveal-up">
            <span className="mono-tag accent-tag">THE PHILOSOPHY</span>
            <p>
              Darkness is not the absence of light — it is the canvas that gives every highlight its weight. For over{' '}
              <strong>five years</strong>, Gowtham Candy Photography has sculpted intimate shadows, warm highlights, and honest emotion into timeless gallery prints.
            </p>
          </div>
        </section>

        {/* Filterable Darkroom Archive */}
        <section className="section container" id="gallery">
          <div className="section-head reveal-up">
            <div>
              <span className="mono-tag accent-tag">02 / VISUAL ARCHIVE</span>
              <h2 className="section-title">The Darkroom <span className="italic-serif">Collection</span></h2>
            </div>

            <div className="filter-tabs glass-surface" ref={filterTabsRef} role="tablist">
              <span className="filter-indicator" ref={filterIndicatorRef} aria-hidden="true" />
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  className={`filter-btn ${activeFilter === f.id ? 'active' : ''}`}
                  onClick={() => setActiveFilter(f.id)}
                  role="tab"
                  aria-selected={activeFilter === f.id}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="archive-grid">
            {filteredItems.map((item) => {
              const globalIdx = ARCHIVE_ITEMS.findIndex((x) => x.id === item.id);
              return (
                <figure
                  key={item.id}
                  className="archive-item glass-surface tilt-card reveal-up is-visible"
                  onClick={() => setLightboxIdx(globalIdx)}
                  data-cursor="ZOOM"
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                  <figcaption>
                    <div>
                      <strong>{item.title}</strong>
                      <span className="mono-tag">{item.tag}</span>
                    </div>
                    <span className="zoom-icon">+</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        {/* Founder & Story */}
        <section className="section container" id="experience">
          <div className="story-grid">
            <div className="story-media glass-surface reveal-up tilt-card moody-portrait-wrap" data-cursor="FOUNDER">
              <img
                src="/assets/founder-gowtham.jpg"
                alt="Gowtham Candy founder portrait in black suit"
                className="moody-portrait-img"
                loading="lazy"
              />
              <div className="moody-vignette" aria-hidden="true" />
              <div className="story-badge glass-surface">
                <span className="mono-tag accent-tag">FOUNDER &amp; LEAD</span>
                <strong>Gowtham Candy</strong>
                <span className="mono-tag">5+ YEARS · FULL-FRAME CINEMA</span>
              </div>
            </div>

            <div className="story-content">
              <span className="mono-tag accent-tag reveal-up">03 / THE JOURNEY</span>
              <h2 className="section-title reveal-up delay-1">
                Five Years of <span className="italic-serif">Chasing</span> Quiet Magic
              </h2>
              <p className="story-text reveal-up delay-2">
                What began with a single manual prime lens and midnight street walks evolved into a boutique photography house known for unmistakable dark cinema aesthetics. From intimate luxury weddings to editorial portraits and commercial product campaigns, every commission receives bespoke lighting, art direction, and hand-crafted color grading.
              </p>

              <div className="services-bento reveal-up delay-3">
                <div className="service-card glass-surface">
                  <span className="service-num mono-tag">01</span>
                  <h3>Editorial Portraits</h3>
                  <p>Studio chiaroscuro, creative fashion, artist press kits &amp; monochrome series.</p>
                </div>
                <div className="service-card glass-surface">
                  <span className="service-num mono-tag">02</span>
                  <h3>Moody Weddings</h3>
                  <p>Documentary-luxury coverage infused with cinematic amber &amp; shadow tones.</p>
                </div>
                <div className="service-card glass-surface">
                  <span className="service-num mono-tag">03</span>
                  <h3>Brand &amp; Macro</h3>
                  <p>High-contrast product storytelling for watches, fragrances, and craft labels.</p>
                </div>
                <div className="service-card glass-surface">
                  <span className="service-num mono-tag">04</span>
                  <h3>Post &amp; Grading</h3>
                  <p>16-bit raw retouching, custom film emulation &amp; museum-grade print prep.</p>
                </div>
              </div>

              <div className="testimonial glass-surface reveal-up delay-4">
                <p className="quote-text">
                  “Gowtham didn’t just take photographs — he captured the exact silence, warmth, and energy of our evening. Every single frame looks like a cinema still.”
                </p>
                <div className="quote-author">
                  <span className="author-avatar" aria-hidden="true">AR</span>
                  <div>
                    <strong>Ananya &amp; Rohan</strong>
                    <span className="mono-tag">WEDDING COMMISSION · 2025</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="section container" id="contact">
          <div className="cta-panel glass-surface reveal-up">
            <div className="cta-glow" aria-hidden="true" />
            <span className="mono-tag accent-tag">04 / BOOKING 2027</span>
            <h2 className="cta-title">Let’s Frame Something <span className="italic-serif">Unforgettable.</span></h2>
            <p className="cta-sub">
              Limited commissions open each season to ensure every project gets full creative direction and custom darkroom grading.
            </p>
            <div className="cta-actions">
              <button className="btn-primary magnetic shutter-trigger" onClick={openBooking} data-cursor="INQUIRE">
                <span>Start a Commission</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </button>
              <button className="btn-glass magnetic" onClick={handleCopyEmail} data-cursor="COPY">
                <span>gowthambabu1080@gmail.com</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer with Direct WhatsApp */}
      <footer className="footer container">
        <div className="footer-top">
          <div>
            <div className="brand-name footer-brand">Gowtham Candy Photography</div>
            <p className="mono-tag footer-sub">DARK EDITORIAL · PORTRAIT · WEDDING · COMMERCIAL</p>
          </div>
          <div className="footer-actions">
            <div className="footer-links mono-tag">
              <a href="#top" className="magnetic">TOP</a>
              <a href="#bento" className="magnetic">BENTO</a>
              <a href="#gallery" className="magnetic">ARCHIVE</a>
              <a href="#experience" className="magnetic">STORY</a>
            </div>
              <a
                href="https://wa.me/916383554476?text=Hi%20Gowtham%20Candy%20Photography%2C%20I%20would%20like%20to%20enquire%20about%20a%20shoot!"
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-pill magnetic"
                data-cursor="CHAT"
                aria-label="Message Gowtham Candy Photography on WhatsApp"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1-2.41.26-.29.57-.36.76-.36.19 0 .38 0 .55.01.18.01.41-.07.65.49.24.57.82 1.99.89 2.13.07.14.12.31.02.5-.09.2-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.29-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.02 1.27 2.31 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
                </svg>
                <span>WhatsApp · +91 63835 54476</span>
              </a>
              <a
                href="https://www.instagram.com/gc_clickz_/"
                target="_blank"
                rel="noopener noreferrer"
                className="instagram-pill magnetic"
                data-cursor="FOLLOW"
                aria-label="Follow @gc_clickz_ on Instagram"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>@gc_clickz_</span>
              </a>
          </div>
        </div>
        <div className="footer-bottom mono-tag">
          <span>© {new Date().getFullYear()} GOWTHAM CANDY PHOTOGRAPHY. ALL RIGHTS RESERVED.</span>
          <span>gowthambabu1080@gmail.com</span>
        </div>
      </footer>

      {/* Lightbox Modal */}
      <div className={`lightbox ${activeLightbox ? 'open' : ''}`} aria-hidden={!activeLightbox} role="dialog">
        <div className="lightbox-backdrop" onClick={() => setLightboxIdx(null)} />
        {activeLightbox && (
          <div className="lightbox-content glass-surface">
            <button className="modal-close" onClick={() => setLightboxIdx(null)} aria-label="Close viewer">×</button>
            <div className="lightbox-img-wrap">
              <img src={activeLightbox.full} alt={activeLightbox.alt} />
            </div>
            <div className="lightbox-meta">
              <div>
                <span className="mono-tag accent-tag">{activeLightbox.exif}</span>
                <h3>{activeLightbox.title}</h3>
                <p>{activeLightbox.desc}</p>
              </div>
              <div className="lightbox-nav">
                <button
                  className="btn-glass btn-icon"
                  onClick={() => setLightboxIdx((i) => (i - 1 + ARCHIVE_ITEMS.length) % ARCHIVE_ITEMS.length)}
                  aria-label="Previous image"
                >
                  ←
                </button>
                <button
                  className="btn-glass btn-icon"
                  onClick={() => setLightboxIdx((i) => (i + 1) % ARCHIVE_ITEMS.length)}
                  aria-label="Next image"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Glassmorphism Booking Modal */}
      <div className={`booking-modal ${bookingOpen ? 'open' : ''}`} aria-hidden={!bookingOpen} role="dialog">
        <div className="booking-backdrop" onClick={() => setBookingOpen(false)} />
        <div className="booking-card glass-surface">
          <button className="modal-close" onClick={() => setBookingOpen(false)} aria-label="Close booking form">×</button>
          <span className="mono-tag accent-tag">COMMISSION INQUIRY</span>
          <h3>Reserve Your Session</h3>
          <p className="booking-sub">Share a few details — Gowtham replies personally within 24 hours.</p>

          {!bookingRef ? (
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>
                  <span className="mono-tag">YOUR NAME</span>
                  <input
                    type="text"
                    required
                    placeholder="Gowtham Candy"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  <span className="mono-tag">EMAIL ADDRESS</span>
                  <input
                    type="email"
                    required
                    placeholder="gowthambabu1080@gmail.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  <span className="mono-tag">SESSION TYPE</span>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="Editorial Portrait">Editorial Portrait</option>
                    <option value="Luxury Wedding">Luxury Wedding</option>
                    <option value="Brand & Macro">Brand &amp; Macro</option>
                    <option value="Street / Creative">Street / Creative</option>
                  </select>
                </label>
                <label>
                  <span className="mono-tag">PREFERRED DATE</span>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </label>
              </div>

              <label className="full-width">
                <span className="mono-tag">VISION &amp; NOTES</span>
                <textarea
                  rows="3"
                  placeholder="Tell me about the mood, location, or story you envision..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>

              <button type="submit" className="btn-primary full-btn shutter-trigger" disabled={bookingSubmitting}>
                <span>{bookingSubmitting ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </form>
          ) : (
            <div className="booking-success">
              <div className="success-icon">✓</div>
              <h4>Inquiry Received</h4>
              <p>
                Thank you! Your inquiry (<strong>{bookingRef}</strong>) is saved and sent toward{' '}
                <strong>gowthambabu1080@gmail.com</strong>. Expect a personal reply shortly.
              </p>
              <button className="btn-glass" onClick={() => setBookingOpen(false)}>Back to Gallery</button>
            </div>
          )}
        </div>
      </div>

      {/* Toast & Shutter Flash */}
      <div className={`toast glass-surface ${toastMsg ? 'show' : ''}`} role="status">{toastMsg}</div>
      <div className={`shutter-flash ${flashing ? 'flash' : ''}`} aria-hidden="true" />
    </>
  );
}
