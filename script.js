/* ================================================================
   script.js — Portfolio Interactions
   Muhammad Ahsaan Hassan Portfolio
   ================================================================ */

'use strict';

// ================================================================
// UTILITIES
// ================================================================
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ================================================================
// CUSTOM CURSOR
// ================================================================
const cursorDot  = qs('#cursorDot');
const cursorRing = qs('#cursorRing');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;
let rafCursor;

if (cursorDot && cursorRing) {
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top  = mouseY + 'px';
  });

  // Smooth lagged ring
  function animateRing() {
    ringX += (mouseX - ringX) * 0.11;
    ringY += (mouseY - ringY) * 0.11;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    rafCursor = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover trigger on all interactive elements
  const interactives = qsa('.hov, .hov-service, a, button, [role="button"]');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hov-active'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hov-active'));
  });

  // Hide cursor when leaving viewport
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity  = '0';
    cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity  = '1';
    cursorRing.style.opacity = '0.7';
  });
}

// ================================================================
// NAVIGATION — scroll behavior
// ================================================================
const nav = qs('#nav');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (nav) {
    nav.classList.toggle('scrolled', y > 60);
  }
  lastScrollY = y;
}, { passive: true });

// ================================================================
// MOBILE MENU
// ================================================================
const menuToggle = qs('#menuToggle');
const mobileMenu = qs('#mobileMenu');

function toggleMenu(force) {
  const open = force !== undefined ? force : !mobileMenu.classList.contains('open');
  menuToggle.classList.toggle('open', open);
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  menuToggle.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => toggleMenu());
  // Close on link click
  qsa('.mobile-menu__link', mobileMenu).forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });
  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) toggleMenu(false);
  });
}

// ================================================================
// HERO HEADING — line-mask reveal on load
// ================================================================
function revealHero() {
  const heading = qs('#hero-heading');
  if (heading) {
    // Small delay so fonts are loaded
    setTimeout(() => heading.classList.add('active'), 150);
  }

  // Fade reveals inside hero
  setTimeout(() => {
    qsa('.hero .reveal-fade').forEach(el => el.classList.add('rv'));
  }, 400);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', revealHero);
} else {
  revealHero();
}

// ================================================================
// INTERSECTION OBSERVER — scroll-triggered reveals
// ================================================================
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -56px 0px',
};

// Line-mask groups (headings)
const lmObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('lm-revealed');
      lmObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

qsa('.line-mask-group:not(.hero__heading)').forEach(el => lmObserver.observe(el));

// Generic reveal-up / reveal-fade
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('rv');
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

qsa('.reveal-up, .reveal-fade:not(.hero .reveal-fade)').forEach(el => revealObserver.observe(el));

// Work cards — staggered reveal per row
const workCards = qsa('.work-card');
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const idx = workCards.indexOf(entry.target);
      const col = idx % 2;          // column position → stagger
      entry.target.style.transitionDelay = (col * 0.1) + 's';
      entry.target.classList.add('rv');
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

workCards.forEach(card => cardObserver.observe(card));

// Process steps (stagger inline via CSS --delay on each)
const processSteps = qsa('.process-step');
const stepObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('rv');
      stepObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

processSteps.forEach(step => {
  // Initial hidden state
  step.style.opacity = '0';
  step.style.transform = 'translateY(30px)';
  step.style.transition = `opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)`;
  step.style.transitionDelay = step.style.getPropertyValue('--delay') || '0s';
  stepObserver.observe(step);
});

document.addEventListener('animationend', () => {}, true);

// Patch for process steps — add .rv via simple observer
const stepRevealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delayVal = entry.target.style.getPropertyValue('--delay') ||
                       getComputedStyle(entry.target).getPropertyValue('--delay') || '0s';
      entry.target.style.transitionDelay = delayVal;
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      stepRevealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

processSteps.forEach(step => stepRevealObserver.observe(step));

// ================================================================
// MAGNETIC BUTTON EFFECT
// ================================================================
function applyMagnetic(selector) {
  qsa(selector).forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect     = el.getBoundingClientRect();
      const centerX  = rect.left + rect.width  / 2;
      const centerY  = rect.top  + rect.height / 2;
      const dx       = e.clientX - centerX;
      const dy       = e.clientY - centerY;
      const dist     = Math.hypot(dx, dy);
      const maxDist  = 90;

      if (dist < maxDist) {
        const strength  = (maxDist - dist) / maxDist;
        const tx = dx * strength * 0.38;
        const ty = dy * strength * 0.38;
        el.style.transform = `translate(${tx}px, ${ty}px)`;
      }
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });
}

applyMagnetic('.magnetic');
applyMagnetic('.badge-btn');

// ================================================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ================================================================
qsa('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const href   = anchor.getAttribute('href');
    if (href === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = qs(href);
    if (target) {
      e.preventDefault();
      const offset = nav ? nav.offsetHeight : 80;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ================================================================
// BACK TO TOP
// ================================================================
const backBtn = qs('#backToTop');
if (backBtn) {
  backBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ================================================================
// MARQUEE — pause on hover already handled via CSS
// ================================================================

// ================================================================
// SERVICE ROWS — cursor class on .hov-service elements
// ================================================================
qsa('.hov-service').forEach(row => {
  row.addEventListener('mouseenter', () => {
    if (cursorRing) cursorRing.classList.add('hov-active');
  });
  row.addEventListener('mouseleave', () => {
    if (cursorRing) cursorRing.classList.remove('hov-active');
  });
});

// ================================================================
// FOOTER CTA — line-mask reveal
// ================================================================
const footerHeading = qs('.footer__cta-heading');
if (footerHeading) {
  const footerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        footerHeading.classList.add('lm-revealed');
        footerObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  footerObserver.observe(footerHeading);
}

// ================================================================
// ACTIVE NAV HIGHLIGHT — highlight nav link for visible section
// ================================================================
const sections = qsa('section[id], footer[id]');
const navLinks = qsa('.nav__link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === '#' + id) {
          link.style.color = 'var(--text)';
        } else {
          link.style.color = '';
        }
      });
    }
  });
}, { threshold: 0.3 });

sections.forEach(sec => sectionObserver.observe(sec));

// ================================================================
// BADGE BUTTON — magnetic follow on hero badge
// ================================================================
const heroBadge = qs('#heroBadgeBtn');
if (heroBadge) {
  heroBadge.addEventListener('mousemove', (e) => {
    const rect    = heroBadge.getBoundingClientRect();
    const centerX = rect.left + rect.width  / 2;
    const centerY = rect.top  + rect.height / 2;
    const dx = (e.clientX - centerX) * 0.3;
    const dy = (e.clientY - centerY) * 0.3;
    heroBadge.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  heroBadge.addEventListener('mouseleave', () => {
    heroBadge.style.transform = 'translate(0, 0)';
    heroBadge.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1), background 0.4s cubic-bezier(0.16,1,0.3,1)';
  });
}

// ================================================================
// PERFORMANCE — pause marquee animation when off-screen
// ================================================================
const marqueeSection = qs('.marquee-section');
if (marqueeSection) {
  const mObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      qsa('.marquee-content').forEach(mc => {
        mc.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
      });
    });
  }, { threshold: 0 });
  mObserver.observe(marqueeSection);
}
