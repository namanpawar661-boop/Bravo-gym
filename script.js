/* ============================================================
   BRAVO2 GYM — script.js
   Features: AOS init, navbar scroll, hamburger, counter
   animation, testimonial slider, FAQ accordion,
   contact form → WhatsApp redirect, back-to-top
============================================================ */

'use strict';

/* ─── AOS INIT ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  AOS.init({
    duration: 750,
    once: true,
    offset: 60,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  });


  /* ─── NAVBAR SCROLL STATE ──────────────────────────── */
  const navbar = document.getElementById('navbar');

  function updateNavbar() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();


  /* ─── MOBILE HAMBURGER ─────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('.nav-link, .nav-cta').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });


  /* ─── ACTIVE NAV LINK ON SCROLL ────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinkEls.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + entry.target.id) {
              link.classList.add('active');
            }
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(sec => sectionObserver.observe(sec));


  /* ─── ANIMATED STAT COUNTERS ───────────────────────── */
  const statNums = document.querySelectorAll('.stat-num[data-target]');

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800; // ms
    const startTime = performance.now();

    function step(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNums.forEach(el => counterObserver.observe(el));


  /* ─── TESTIMONIAL SLIDER ───────────────────────────── */
  const track  = document.getElementById('testimonialTrack');
  const slides = track ? track.querySelectorAll('.testimonial-slide') : [];
  const dotsEl = document.getElementById('testiDots');
  const dots   = dotsEl ? dotsEl.querySelectorAll('.testi-dot') : [];
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');
  let   current = 0;
  let   autoTimer;

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    if (track) track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }
  function stopAuto() { clearInterval(autoTimer); }

  if (prevBtn) prevBtn.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); }));

  // Touch/swipe support
  if (track) {
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 40) {
        stopAuto();
        goTo(delta > 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });
  }

  startAuto();


  /* ─── FAQ ACCORDION ────────────────────────────────── */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    btn.addEventListener('click', () => {
      const isOpen = answer.classList.contains('open');

      // Close all
      faqItems.forEach(fi => {
        fi.querySelector('.faq-question').classList.remove('active');
        fi.querySelector('.faq-answer').classList.remove('open');
      });

      // Open clicked if it was closed
      if (!isOpen) {
        btn.classList.add('active');
        answer.classList.add('open');
      }
    });
  });


  /* ─── CONTACT FORM → WHATSAPP ──────────────────────── */
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name  = (contactForm.name.value   || '').trim();
      const phone = (contactForm.phone.value  || '').trim();
      const goal  = (contactForm.goal.value   || '').trim();
      const msg   = (contactForm.message.value|| '').trim();

      if (!name || !phone) {
        highlightInvalid(contactForm.querySelector('#fname'));
        highlightInvalid(contactForm.querySelector('#fphone'));
        return;
      }

      let text = `Hi Bravo2 Gym! 👋\n\nName: ${name}\nPhone: ${phone}`;
      if (goal) text += `\nGoal: ${goal}`;
      if (msg)  text += `\nMessage: ${msg}`;
      text += `\n\nI'm interested in joining Bravo2 Gym!`;

      const waURL = `https://wa.me/917314991486?text=${encodeURIComponent(text)}`;
      window.open(waURL, '_blank', 'noopener,noreferrer');

      contactForm.reset();
      showFormSuccess();
    });
  }

  function highlightInvalid(el) {
    if (!el) return;
    el.style.borderColor = '#FF4444';
    el.focus();
    setTimeout(() => { el.style.borderColor = ''; }, 2500);
  }

  function showFormSuccess() {
    const wrap   = document.querySelector('.contact-form-wrap');
    if (!wrap) return;
    const notice = document.createElement('div');
    notice.className = 'form-success-notice';
    notice.innerHTML = '<i class="fab fa-whatsapp"></i> Opening WhatsApp — your message is ready!';
    notice.style.cssText = `
      background: rgba(37,211,102,0.12);
      border: 1px solid rgba(37,211,102,0.3);
      color: #25D366;
      padding: 14px 20px;
      border-radius: 10px;
      font-size: 0.9rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 16px;
    `;
    wrap.appendChild(notice);
    setTimeout(() => notice.remove(), 5000);
  }


  /* ─── BACK TO TOP ──────────────────────────────────── */
  const btt = document.getElementById('backToTop');

  function updateBTT() {
    if (window.scrollY > 400) {
      btt.classList.add('visible');
    } else {
      btt.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', updateBTT, { passive: true });
  updateBTT();

  if (btt) {
    btt.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  /* ─── SMOOTH SCROLL FOR ALL ANCHOR LINKS ───────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // nav height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ─── TOUR CARD HOVER LIFT ─────────────────────────── */
  // Already handled by CSS; JS touch fallback for mobile
  if ('ontouchstart' in window) {
    document.querySelectorAll('.tour-card').forEach(card => {
      card.addEventListener('touchstart', () => {
        card.style.transform = 'scale(1.01)';
      }, { passive: true });
      card.addEventListener('touchend', () => {
        card.style.transform = '';
      }, { passive: true });
    });
  }


  /* ─── STAGGER WHY CARDS ON SCROLL ─────────────────── */
  // AOS handles this; extra microinteraction on hover
  document.querySelectorAll('.why-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.25s ease, border-color 0.35s ease, box-shadow 0.35s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'var(--transition)';
    });
  });


  /* ─── PARALLAX HERO RINGS (subtle) ─────────────────── */
  const rings = document.querySelectorAll('.hero-ring');

  function parallaxRings() {
    const scrollY = window.scrollY;
    rings.forEach((ring, i) => {
      const speed = (i + 1) * 0.06;
      ring.style.transform = `translate(-50%, calc(-50% + ${scrollY * speed}px))`;
    });
  }

  if (window.innerWidth > 768) {
    window.addEventListener('scroll', parallaxRings, { passive: true });
  }


  /* ─── PLAN CARD HIGHLIGHT ON HOVER ─────────────────── */
  document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      document.querySelectorAll('.plan-card').forEach(c => {
        if (c !== card) c.style.opacity = '0.7';
      });
    });
    card.addEventListener('mouseleave', () => {
      document.querySelectorAll('.plan-card').forEach(c => {
        c.style.opacity = '1';
      });
    });
  });


  /* ─── TICKER PAUSE ON HOVER ────────────────────────── */
  const ticker = document.querySelector('.ticker-track');
  if (ticker) {
    const wrap = document.querySelector('.ticker-wrap');
    if (wrap) {
      wrap.addEventListener('mouseenter', () => { ticker.style.animationPlayState = 'paused'; });
      wrap.addEventListener('mouseleave', () => { ticker.style.animationPlayState = 'running'; });
    }
  }


  /* ─── SAUNA SECTION PARALLAX IMAGE ─────────────────── */
  const saunaBgImg = document.querySelector('.sauna-bg-img');
  if (saunaBgImg && window.innerWidth > 768) {
    window.addEventListener('scroll', () => {
      const section = document.querySelector('.sauna-section');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const visible = rect.top < window.innerHeight && rect.bottom > 0;
      if (visible) {
        const pct = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        saunaBgImg.style.transform = `translateY(${(pct - 0.5) * 40}px)`;
      }
    }, { passive: true });
  }


  /* ─── FLOAT WA TOOLTIP ON DESKTOP ──────────────────── */
  const floatWA = document.querySelector('.float-wa');
  if (floatWA && window.innerWidth > 768) {
    const tip = document.createElement('div');
    tip.textContent = 'Chat with us!';
    tip.style.cssText = `
      position: absolute;
      right: 72px;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(0,0,0,0.85);
      backdrop-filter: blur(12px);
      color: #fff;
      font-family: 'Inter', sans-serif;
      font-size: 0.78rem;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 8px;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
      border: 1px solid rgba(255,255,255,0.1);
    `;
    floatWA.style.position = 'fixed';
    floatWA.appendChild(tip);

    floatWA.addEventListener('mouseenter', () => { tip.style.opacity = '1'; });
    floatWA.addEventListener('mouseleave', () => { tip.style.opacity = '0'; });
  }


  /* ─── KEYBOARD ACCESSIBILITY ────────────────────────── */
  document.querySelectorAll('.faq-question, .testi-btn, .plan-btn, .trainer-cta').forEach(el => {
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });
  });


  /* ─── LAZY LOAD FALLBACK ────────────────────────────── */
  if ('IntersectionObserver' in window) {
    const imgs = document.querySelectorAll('img[loading="lazy"]');
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });
    imgs.forEach(img => imgObserver.observe(img));
  }


  /* ─── CONSOLE BRANDING ──────────────────────────────── */
  console.log(
    '%c BRAVO2 GYM %c Premium Fitness · Indore ',
    'background: #FFD700; color: #000; font-weight: bold; font-size: 13px; padding: 4px 8px; border-radius: 4px 0 0 4px;',
    'background: #111; color: #FFD700; font-size: 13px; padding: 4px 8px; border-radius: 0 4px 4px 0;'
  );

}); // end DOMContentLoaded
