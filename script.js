'use strict';

// Icons
if (window.lucide) lucide.createIcons();

// Elegant, sub-second intro loader
window.addEventListener('load', () => {
  window.setTimeout(() => document.getElementById('preloader')?.classList.add('done'), 520);
});

// Sticky glass navigation + scroll progress
const header = document.getElementById('siteHeader');
const progress = document.getElementById('scrollProgress');
function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
  progress.style.width = `${Math.min(100, ratio * 100)}%`;
  header.classList.toggle('scrolled', window.scrollY > 30);
  updateTimeline();
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => {
  const opened = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(opened));
  menuToggle.innerHTML = opened ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
  if (window.lucide) lucide.createIcons();
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.innerHTML = '<i data-lucide="menu"></i>';
  if (window.lucide) lucide.createIcons();
}));

// Typing headline
const roles = [
  'Mahasiswa Manajemen Keuangan',
  'Asisten Dosen Keuangan',
  'Excel Educator & Mentor',
  'Creative Content Designer'
];
const typedText = document.getElementById('typedText');
let roleIndex = 0, charIndex = 0, deleting = false;
function typeRole() {
  const current = roles[roleIndex];
  typedText.textContent = current.slice(0, charIndex);
  if (!deleting && charIndex < current.length) {
    charIndex++; window.setTimeout(typeRole, 62);
  } else if (!deleting) {
    deleting = true; window.setTimeout(typeRole, 1450);
  } else if (charIndex > 0) {
    charIndex--; window.setTimeout(typeRole, 28);
  } else {
    deleting = false; roleIndex = (roleIndex + 1) % roles.length; window.setTimeout(typeRole, 260);
  }
}
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) typeRole();
else typedText.textContent = roles[0];

// Scroll reveal with Intersection Observer
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Animated statistics
const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count || 0);
    const start = performance.now();
    const duration = 1250;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    observer.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

// Timeline progress grows as the section enters the viewport
const timeline = document.getElementById('timeline');
const timelineFill = document.getElementById('timelineFill');
function updateTimeline() {
  if (!timeline || !timelineFill) return;
  const rect = timeline.getBoundingClientRect();
  const available = rect.height;
  const travelled = window.innerHeight * 0.72 - rect.top;
  const percentage = Math.max(0, Math.min(1, travelled / available));
  timelineFill.style.height = `${percentage * 100}%`;
}

// Cursor spotlight and card border highlight
const spotlight = document.getElementById('spotlight');
let pointerX = -1000, pointerY = -1000;
window.addEventListener('pointermove', event => {
  pointerX = event.clientX; pointerY = event.clientY;
  spotlight.style.left = `${pointerX}px`;
  spotlight.style.top = `${pointerY}px`;
  const card = event.target.closest('.tilt-card');
  if (card) {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${pointerX - rect.left}px`);
    card.style.setProperty('--my', `${pointerY - rect.top}px`);
  }
}, { passive: true });

// Lightweight 3D tilt (disabled for touch/reduced-motion devices)
const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canTilt) {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 7;
      const rotateX = (0.5 - y) * 7;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

// Magnetic CTA buttons
if (canTilt) {
  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      button.style.transform = `translate(${dx * 0.10}px, ${dy * 0.14}px)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });
}

// Copy contact details with toast feedback
const toast = document.getElementById('toast');
let toastTimer;
async function copyText(value) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const helper = document.createElement('textarea');
      helper.value = value; helper.setAttribute('readonly', '');
      helper.style.position = 'absolute'; helper.style.left = '-9999px';
      document.body.appendChild(helper); helper.select();
      const copied = document.execCommand('copy'); helper.remove();
      if (!copied) throw new Error('Copy command failed');
    }
    toast.querySelector('span').textContent = 'Berhasil disalin!';
    toast.classList.add('show');
  } catch (error) {
    toast.querySelector('span').textContent = 'Gagal menyalin. Silakan salin manual.';
    toast.classList.add('show');
  }
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2400);
}
document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', () => copyText(button.dataset.copy));
});

// Interactive particle network canvas with subtle pointer repulsion
(() => {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;
  let width = 0, height = 0, particles = [], dpr = Math.min(window.devicePixelRatio || 1, 1.7);
  const pointer = { x: -1000, y: -1000, active: false };
  const spacing = window.innerWidth < 650 ? 105 : 135;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(95, Math.max(28, Math.floor((width * height) / 14500)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      ox: Math.random() * width, oy: Math.random() * height,
      vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
      r: Math.random() * 1.4 + .5
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vx += (p.ox - p.x) * .000035; p.vy += (p.oy - p.y) * .000035;
      if (p.x < -10 || p.x > width + 10) p.vx *= -1;
      if (p.y < -10 || p.y > height + 10) p.vy *= -1;
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 125 && dist > 0) {
          const force = (125 - dist) / 125 * .75;
          p.x += dx / dist * force; p.y += dy / dist * force;
        }
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(80,218,173,.55)'; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const distance = Math.hypot(p.x - q.x, p.y - q.y);
        if (distance < spacing) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(49,178,139,${(1 - distance / spacing) * .13})`;
          ctx.lineWidth = .7; ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top; pointer.active = true;
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { pointer.active = false; });
  window.addEventListener('resize', resize, { passive: true });
  resize(); draw();
})();
