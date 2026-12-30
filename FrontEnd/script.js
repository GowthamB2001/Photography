/* =========================================================
   GOWTHAM CANDY PHOTOGRAPHY — INTERACTIVE ENGINE
   3D Hero · Scroll Kinetic Type · Micro-Interactions
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // Set current year
  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 1. Shutter Preloader ---------- */
  const preloader = document.getElementById('preloader');
  const preloaderCount = document.getElementById('preloaderCount');
  let progress = 0;
  const loaderTimer = setInterval(() => {
    progress += Math.floor(Math.random() * 18) + 12;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loaderTimer);
      if (preloaderCount) preloaderCount.textContent = '100%';
      setTimeout(() => {
        preloader?.classList.add('hidden');
        document.body.classList.add('ready');
      }, 220);
    } else if (preloaderCount) {
      preloaderCount.textContent = `${String(progress).padStart(2, '0')}%`;
    }
  }, 55);

  /* ---------- 2. Navbar & Scroll Progress ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const kineticLines = document.querySelectorAll('.kinetic-line');

  const onScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (navbar) navbar.classList.toggle('scrolled', scrollY > 40);

    // Kinetic typography horizontal drift linked to scroll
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

  /* ---------- 3. Mobile Menu Drawer ---------- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const toggleMobileMenu = (force) => {
    const isOpen = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('open');
    mobileDrawer.classList.toggle('open', isOpen);
    mobileMenuBtn.classList.toggle('open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
  };

  mobileMenuBtn?.addEventListener('click', () => toggleMobileMenu());
  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  /* ---------- 4. Bokeh Particle Canvas ---------- */
  const canvas = document.getElementById('bokehCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 28; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.4 + 0.6,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -Math.random() * 0.35 - 0.08,
        a: Math.random() * 0.45 + 0.1,
        warm: Math.random() > 0.35,
      });
    }

    const animateBokeh = () => {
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
      requestAnimationFrame(animateBokeh);
    };
    animateBokeh();
  }

  /* ---------- 5. 3D Interactive Hero Stage (Scroll Rotation + Mouse Tilt) ---------- */
  const heroStage = document.getElementById('heroStage');
  const stageTilt = document.getElementById('stageTilt');
  const cardSpecular = document.getElementById('cardSpecular');
  const ringOuter = document.querySelector('.ring-outer');
  const ringInner = document.querySelector('.ring-inner');
  const hudAngle = document.getElementById('hudAngle');

  let mouseRotX = 0;
  let mouseRotY = 0;
  let curRotX = 0;
  let curRotY = 0;
  let curRotZ = 0;
  let curScale = 1;
  let curShiftY = 0;

  if (heroStage && window.matchMedia('(hover: hover)').matches) {
    heroStage.addEventListener('mousemove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseRotY = (x - 0.5) * 20;
      mouseRotX = (0.5 - y) * 16;

      if (cardSpecular) {
        cardSpecular.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255, 226, 186, 0.24), transparent 55%)`;
      }
    });

    heroStage.addEventListener('mouseleave', () => {
      mouseRotX = 0;
      mouseRotY = 0;
    });
  }

  const updateHero3D = () => {
    if (stageTilt) {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = Math.max(0, Math.min(1, window.scrollY / Math.min(docHeight, 1100)));

      // Smooth 3D rotation driven by scroll position + subtle mouse tilt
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

      stageTilt.style.transform = `translate3d(0, ${curShiftY}px, 0) scale(${curScale}) rotateX(${curRotX}deg) rotateY(${curRotY}deg) rotateZ(${curRotZ}deg)`;

      if (ringOuter) {
        ringOuter.style.transform = `translateZ(-55px) rotateZ(${window.scrollY * 0.12}deg)`;
      }
      if (ringInner) {
        ringInner.style.transform = `translateZ(-35px) rotateZ(${-window.scrollY * 0.22}deg)`;
      }
      if (hudAngle) {
        const deg = Math.round(((curRotY % 360) + 360) % 360);
        hudAngle.textContent = `ROT ${String(deg).padStart(2, '0')}°`;
      }
    }
    requestAnimationFrame(updateHero3D);
  };
  updateHero3D();

  /* ---------- 6. Subtle 3D Tilt on Bento & Archive Cards ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 7. Custom Camera Focus Reticle Cursor ---------- */
  const reticle = document.getElementById('cursorReticle');
  const dot = document.getElementById('cursorDot');
  const reticleLabel = document.getElementById('reticleLabel');

  if (reticle && dot && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX = mouseX;
    let curY = mouseY;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      document.body.classList.add('has-cursor');
    });

    const tickCursor = () => {
      curX += (mouseX - curX) * 0.16;
      curY += (mouseY - curY) * 0.16;
      reticle.style.left = `${curX}px`;
      reticle.style.top = `${curY}px`;
      requestAnimationFrame(tickCursor);
    };
    tickCursor();

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        reticle.classList.add('is-active');
        if (reticleLabel) reticleLabel.textContent = el.dataset.cursor || '';
      });
      el.addEventListener('mouseleave', () => {
        reticle.classList.remove('is-active');
        if (reticleLabel) reticleLabel.textContent = '';
      });
    });
  }

  /* ---------- 8. Magnetic Buttons ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- 9. Scroll Reveals & Animated Counters ---------- */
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

  const animateCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-count]').forEach((el) => counterObserver.observe(el));

  /* ---------- 10. Sliding Filter Tabs for Archive ---------- */
  const filterTabs = document.getElementById('filterTabs');
  const filterIndicator = document.getElementById('filterIndicator');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const archiveItems = document.querySelectorAll('.archive-item');

  const moveIndicator = (btn) => {
    if (!filterTabs || !filterIndicator || !btn) return;
    const parentRect = filterTabs.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    filterIndicator.style.width = `${btnRect.width}px`;
    filterIndicator.style.transform = `translateX(${btnRect.left - parentRect.left - 6}px)`;
  };

  const activeBtn = document.querySelector('.filter-btn.active');
  setTimeout(() => moveIndicator(activeBtn), 100);
  window.addEventListener('resize', () => moveIndicator(document.querySelector('.filter-btn.active')));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      moveIndicator(btn);

      const filter = btn.dataset.filter;
      archiveItems.forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !match);
        if (match) item.classList.add('is-visible');
      });
    });
  });

  /* ---------- 11. Gallery Lightbox with EXIF ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxExif = document.getElementById('lightboxExif');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  let currentIndex = 0;

  const openLightbox = (index) => {
    const el = lightboxTriggers[index];
    if (!el || !lightbox) return;
    currentIndex = index;
    lightboxImg.src = el.dataset.lightbox;
    lightboxImg.alt = el.dataset.title || '';
    lightboxTitle.textContent = el.dataset.title || '';
    lightboxExif.textContent = el.dataset.exif || '';
    lightboxDesc.textContent = el.dataset.desc || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox?.classList.remove('open');
    lightbox?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  lightboxTriggers.forEach((el, idx) => {
    el.addEventListener('click', () => openLightbox(idx));
  });

  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev')?.addEventListener('click', () => {
    openLightbox((currentIndex - 1 + lightboxTriggers.length) % lightboxTriggers.length);
  });
  document.getElementById('lightboxNext')?.addEventListener('click', () => {
    openLightbox((currentIndex + 1) % lightboxTriggers.length);
  });

  /* ---------- 12. Booking Modal & Shutter Flash ---------- */
  const bookingModal = document.getElementById('bookingModal');
  const bookingForm = document.getElementById('bookingForm');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const shutterFlash = document.getElementById('shutterFlash');

  const triggerFlash = () => {
    if (!shutterFlash) return;
    shutterFlash.classList.remove('flash');
    void shutterFlash.offsetWidth;
    shutterFlash.classList.add('flash');
  };

  document.querySelectorAll('.shutter-trigger').forEach((btn) => {
    btn.addEventListener('click', triggerFlash);
  });

  const openBooking = () => {
    toggleMobileMenu(false);
    bookingModal?.classList.add('open');
    bookingModal?.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeBooking = () => {
    bookingModal?.classList.remove('open');
    bookingModal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (bookingForm) bookingForm.hidden = false;
      if (bookingSuccess) bookingSuccess.hidden = true;
      bookingForm?.reset();
    }, 300);
  };

  ['openBookingTop', 'openBookingMobile', 'heroBookBtn', 'ctaBookBtn'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', openBooking);
  });

  document.getElementById('bookingClose')?.addEventListener('click', closeBooking);
  document.getElementById('bookingBackdrop')?.addEventListener('click', closeBooking);
  document.getElementById('bookingDoneBtn')?.addEventListener('click', closeBooking);

  bookingForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();
      return;
    }

    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.querySelector('span');
    const origText = submitLabel ? submitLabel.textContent : 'Send Inquiry';
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending...';

    const formData = new FormData(bookingForm);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      type: String(formData.get('type') || 'Editorial Portrait'),
      date: String(formData.get('date') || ''),
      notes: String(formData.get('notes') || '').trim(),
    };

    const apiBase = window.API_BASE_URL || '';
    try {
      const res = await fetch(`${apiBase}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        showToast((data.error || 'Could not send inquiry. Please try again.').toUpperCase());
        return;
      }

      triggerFlash();
      const msgEl = bookingSuccess?.querySelector('p');
      if (msgEl && data.id) {
        msgEl.textContent = `Thank you! Your inquiry (${data.id}) is saved. Gowtham will reply personally within 24 hours.`;
      }
      bookingForm.hidden = true;
      bookingSuccess.hidden = false;
    } catch {
      showToast('BACKEND OFFLINE — START SERVER OR SET API URL');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = origText;
    }
  });

  /* ---------- 13. Copy Email Toast ---------- */
  const toast = document.getElementById('toast');
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
  };

  document.getElementById('copyEmailBtn')?.addEventListener('click', async (e) => {
    const email = e.currentTarget.dataset.email || 'hello@gowthamcandy.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast(`COPIED · ${email.toUpperCase()}`);
    } catch {
      showToast(email.toUpperCase());
    }
  });

  /* ---------- 14. Keyboard Navigation ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeBooking();
    } else if (lightbox?.classList.contains('open')) {
      if (e.key === 'ArrowRight') {
        openLightbox((currentIndex + 1) % lightboxTriggers.length);
      } else if (e.key === 'ArrowLeft') {
        openLightbox((currentIndex - 1 + lightboxTriggers.length) % lightboxTriggers.length);
      }
    }
  });
});
