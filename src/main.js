/* Mariusz Świergula — wnętrza i architektura
   Warstwa ruchu: Lenis (przewijanie) + GSAP (hero, aksonometria) + IntersectionObserver (odsłony).
   Każdy efekt respektuje prefers-reduced-motion. */

import '@fontsource-variable/fraunces';
import '@fontsource-variable/archivo';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles/main.css';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Płynne przewijanie ---------- */
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    anchors: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { offset: -64 });
  else target.scrollIntoView({ behavior: 'smooth' });
}

/* ---------- Nawigacja ---------- */
const nav = document.getElementById('site-nav');
const hero = document.querySelector('.hero');

const navObserver = new IntersectionObserver(
  ([entry]) => nav.classList.toggle('is-solid', !entry.isIntersecting),
  { rootMargin: '-72px 0px 0px 0px', threshold: 0 }
);
navObserver.observe(hero);

/* chowanie paska przy zjeżdżaniu w dół, powrót przy scrollu w górę */
let lastY = window.scrollY;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    const goingDown = y > lastY;
    if (y > 600 && goingDown) nav.classList.add('is-hidden');
    else nav.classList.remove('is-hidden');
    lastY = y;
  },
  { passive: true }
);

/* aktywna sekcja w menu */
const sectionLinks = new Map();
document.querySelectorAll('.nav-links a').forEach((a) => {
  const section = document.querySelector(a.getAttribute('href'));
  if (section) sectionLinks.set(section, a);
});
const currentObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((l) => l.removeAttribute('aria-current'));
      const link = sectionLinks.get(entry.target);
      if (link) link.setAttribute('aria-current', 'true');
    });
  },
  { rootMargin: '-40% 0px -50% 0px' }
);
sectionLinks.forEach((_, section) => currentObserver.observe(section));
currentObserver.observe(hero); /* nad hero żaden punkt menu nie jest aktywny */

/* ---------- Menu mobilne ---------- */
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('mobile-menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('.nav-toggle-label').textContent = open ? 'Zamknij' : 'Menu';
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) lenis?.stop();
  else lenis?.start();
  if (open) {
    menu.querySelectorAll('nav a').forEach((a, i) => {
      a.style.transitionDelay = `${0.06 + i * 0.05}s`;
    });
  }
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    setMenu(false);
    const target = document.querySelector(a.getAttribute('href'));
    if (target) setTimeout(() => scrollToTarget(target), 80);
  })
);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
});

/* ---------- Hero — sekwencja naświetlania ---------- */
const heroImg = document.getElementById('hero-img');
if (!reducedMotion && heroImg) {
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .fromTo(
      heroImg,
      { filter: 'brightness(0.06) contrast(1.2) saturate(0.75)', scale: 1.07 },
      { filter: 'brightness(1) contrast(1) saturate(1)', scale: 1, duration: 2.1, ease: 'power2.inOut' }
    )
    .from('.hero-eyebrow', { y: 18, opacity: 0, duration: 0.8 }, '-=1.35')
    .from('.hero-title', { y: 34, opacity: 0, duration: 1.0 }, '-=1.05')
    .from('.hero-lede', { y: 24, opacity: 0, duration: 0.9 }, '-=0.75')
    .from('.hero-foot', { opacity: 0, duration: 0.8 }, '-=0.5');

  /* delikatna paralaksa przy przewijaniu */
  gsap.to(heroImg, {
    yPercent: 9,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* ---------- Odsłony: ekspozycja i uniesienie ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add(
        entry.target.classList.contains('exposure') ? 'is-developed' : 'is-in'
      );
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
);
document.querySelectorAll('.exposure, .rise').forEach((el) => {
  if (reducedMotion) {
    el.classList.add(el.classList.contains('exposure') ? 'is-developed' : 'is-in');
  } else {
    revealObserver.observe(el);
  }
});

/* ---------- Aksonometria — rysunek kreślony na scroll ---------- */
const axoFigure = document.querySelector('.approach-figure');
if (axoFigure) {
  const lines = axoFigure.querySelectorAll('.axo-line');
  const beam = axoFigure.querySelector('.axo-beam');
  const labels = axoFigure.querySelectorAll('.axo-label');
  if (reducedMotion) {
    if (beam) beam.style.opacity = 1;
    labels.forEach((l) => (l.style.opacity = 1));
  } else {
    lines.forEach((line) => {
      const len = line.getTotalLength ? line.getTotalLength() : 600;
      line.style.strokeDasharray = line.style.strokeDasharray || `${len}`;
      line.dataset.len = len;
      line.style.strokeDashoffset = `${len}`;
    });
    const draw = gsap.timeline({
      scrollTrigger: { trigger: axoFigure, start: 'top 72%', once: true },
      defaults: { ease: 'power2.inOut' },
    });
    draw
      .to(lines, {
        strokeDashoffset: 0,
        duration: 1.6,
        stagger: 0.12,
      })
      .to([beam, ...labels], { opacity: 1, duration: 1.1 }, '-=0.5');
  }
}

/* ---------- Lightbox ---------- */
const lightbox = document.getElementById('lightbox');
const lbImg = lightbox.querySelector('.lightbox-stage img');
const lbCaption = lightbox.querySelector('.lightbox-caption');
const lbCounter = lightbox.querySelector('.lightbox-counter');
const plates = [...document.querySelectorAll('.plate-media')];
let lbIndex = 0;
let lastFocus = null;

/* Największy wariant z danego srcset — URL-e są już przepisane przez Vite
   z właściwym base, więc lightbox działa pod dowolną ścieżką (root i /repo/). */
function largestFromSrcset(srcset) {
  if (!srcset) return null;
  return srcset
    .split(',')
    .map((part) => {
      const [url, w] = part.trim().split(/\s+/);
      return { url, w: parseInt(w, 10) || 0 };
    })
    .sort((a, b) => b.w - a.w)[0]?.url ?? null;
}

function plateData(button) {
  const picture = button.querySelector('picture');
  const img = button.querySelector('img');
  const caption = button.closest('.plate')?.querySelector('figcaption')?.textContent.trim() ?? '';
  const webp = picture?.querySelector('source[type="image/webp"]');
  const full = largestFromSrcset(webp?.getAttribute('srcset')) || img.currentSrc || img.src;
  return { src: full, alt: img.alt, caption };
}

function showPlate(i) {
  lbIndex = (i + plates.length) % plates.length;
  const { src, alt, caption } = plateData(plates[lbIndex]);
  lbImg.src = src;
  lbImg.alt = alt;
  lbCaption.textContent = caption;
  lbCounter.textContent = `${String(lbIndex + 1).padStart(2, '0')} / ${String(plates.length).padStart(2, '0')}`;
}

function openLightbox(i) {
  lastFocus = document.activeElement;
  showPlate(i);
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('lightbox-open');
  document.body.style.overflow = 'hidden';
  lenis?.stop();
  lightbox.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('lightbox-open');
  document.body.style.overflow = '';
  lenis?.start();
  lastFocus?.focus();
}

plates.forEach((btn, i) => btn.addEventListener('click', () => openLightbox(i)));
lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-nav.prev').addEventListener('click', () => showPlate(lbIndex - 1));
lightbox.querySelector('.lightbox-nav.next').addEventListener('click', () => showPlate(lbIndex + 1));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) closeLightbox();
});
window.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPlate(lbIndex - 1);
  if (e.key === 'ArrowRight') showPlate(lbIndex + 1);
  if (e.key === 'Tab') {
    /* prosta pułapka fokusu w oknie dialogowym */
    const focusables = lightbox.querySelectorAll('button');
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

/* ---------- Formularz zapytania ---------- */
const form = document.getElementById('enquiry-form');
const statusEl = form.querySelector('.form-status');

function fieldValue(name) {
  const el = form.elements[name];
  return el ? el.value.trim() : '';
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  /* walidacja */
  let valid = true;
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('has-error'));
  form.querySelectorAll('[required]').forEach((input) => {
    const empty = !input.value.trim() || (input.tagName === 'SELECT' && !input.value);
    const badEmail = input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
    if (empty || badEmail) {
      input.closest('.field').classList.add('has-error');
      valid = false;
    }
  });
  if (!valid) {
    statusEl.textContent = 'Uzupełnij pola oznaczone gwiazdką.';
    form.querySelector('.has-error input, .has-error select, .has-error textarea')?.focus();
    return;
  }

  const lines = [
    `Imię i nazwisko: ${fieldValue('name')}`,
    fieldValue('company') && `Firma / pracownia: ${fieldValue('company')}`,
    `E-mail: ${fieldValue('email')}`,
    fieldValue('phone') && `Telefon: ${fieldValue('phone')}`,
    `Lokalizacja projektu: ${fieldValue('location')}`,
    `Typ przestrzeni: ${fieldValue('type')}`,
    fieldValue('size') && `Przybliżony metraż: ${fieldValue('size')}`,
    fieldValue('date') && `Preferowany termin: ${fieldValue('date')}`,
    fieldValue('use') && `Przeznaczenie zdjęć: ${fieldValue('use')}`,
    '',
    'Opis projektu:',
    fieldValue('description'),
  ].filter(Boolean);

  const subject = encodeURIComponent(`Zapytanie o sesję — ${fieldValue('type')}, ${fieldValue('location')}`);
  const body = encodeURIComponent(lines.join('\n'));
  window.location.href = `mailto:mariusz.swiergula@gmail.com?subject=${subject}&body=${body}`;
  statusEl.textContent = 'Otwieram Twój program pocztowy z gotową wiadomością…';
});

/* czyszczenie błędu przy edycji */
form.addEventListener('input', (e) => {
  e.target.closest('.field')?.classList.remove('has-error');
});
