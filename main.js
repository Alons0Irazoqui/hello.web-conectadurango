/* =============================================
   CONECTA DURANGO — CONTRATISTA AUTORIZADO MEGA
   main.js — Animations & Interactions
   ============================================= */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let heroAnimated = false;

/* ---------- NAVBAR SCROLL ---------- */
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });

/* ---------- SCROLL PROGRESS BAR ---------- */
const scrollProgressFill = document.getElementById('scroll-progress-fill');

function handleScrollProgress() {
  if (!scrollProgressFill) return;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  scrollProgressFill.style.width = pct + '%';
}

window.addEventListener('scroll', handleScrollProgress, { passive: true });

/* ---------- MOBILE MENU ---------- */
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

mobileMenuBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

mobileNavLinks.forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
  });
});

/* ---------- COUNT-UP STAT NUMBERS ---------- */
function animateCounter(el) {
  if (!el) return;
  const target = parseInt(el.dataset.counter, 10);
  if (isNaN(target)) return;
  const suffix = el.dataset.counterSuffix || '';

  if (prefersReducedMotion) {
    el.textContent = target + suffix;
    return;
  }

  const counterObj = { val: 0 };
  anime({
    targets: counterObj,
    val: target,
    round: 1,
    duration: 1600,
    easing: 'easeOutExpo',
    update: () => { el.textContent = counterObj.val + suffix; },
  });
}

/* ---------- HERO ENTRANCE ANIMATIONS ---------- */
function animateHero() {
  if (heroAnimated) return;
  heroAnimated = true;

  const tl = [
    { targets: '#hero-badge', delay: 0 },
    { targets: '#hero-title', delay: 150 },
    { targets: '#hero-subtitle', delay: 280 },
    { targets: '#hero-ctas', delay: 400 },
    { targets: '#hero-stats', delay: 550 },
    { targets: '#hero-visual', delay: 300 },
  ];

  tl.forEach(({ targets, delay }) => {
    anime({
      targets,
      opacity: [0, 1],
      translateY: [30, 0],
      duration: 900,
      delay,
      easing: 'cubicBezier(0.25, 0.46, 0.45, 0.94)',
    });
  });

  document.querySelectorAll('#hero-stats [data-counter]').forEach(el => {
    setTimeout(() => animateCounter(el), 650);
  });

  setTimeout(() => {
    anime({
      targets: '#whatsapp-float',
      scale: [0.5, 1],
      opacity: [0, 1],
      duration: 600,
      easing: 'spring(1, 80, 10, 0)',
    });
  }, 900);
}

/* ---------- PRELOADER ---------- */
const preloader = document.getElementById('preloader');
const PRELOADER_MIN_MS = 1700;
const preloaderStartedAt = Date.now();
let preloaderHidden = false;

function hidePreloader() {
  if (preloaderHidden) return;
  preloaderHidden = true;

  const elapsed = Date.now() - preloaderStartedAt;
  const remaining = Math.max(0, PRELOADER_MIN_MS - elapsed);

  setTimeout(() => {
    document.body.classList.remove('no-scroll');

    if (!preloader) {
      animateHero();
      return;
    }

    preloader.classList.add('is-hidden');
    setTimeout(() => {
      preloader.style.display = 'none';
      animateHero();
    }, 650);
  }, remaining);
}

window.addEventListener('load', hidePreloader);
setTimeout(hidePreloader, 4000); // safety fallback in case 'load' stalls

/* ---------- INTERSECTION OBSERVER — SCROLL ANIMATIONS ---------- */
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px',
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateElement(entry.target);
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

function animateElement(el) {
  const className = [...el.classList].find(c =>
    ['section-header', 'plan-card', 'addon-card', 'benefit-card', 'empresas-content', 'empresas-visual', 'contact-info', 'contact-form-wrapper'].includes(c)
  );

  if (!className) return;

  el.classList.add('animated');
}

/* ---------- STAGGER OBSERVER FOR GRIDS ---------- */
const plansGrid = document.querySelector('.plans-grid');
const benefitsGrid = document.querySelector('.benefits-grid');
const addonsGrid = document.querySelector('.addons-grid');

const gridObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const cards = entry.target.querySelectorAll('.plan-card, .benefit-card, .addon-card');

      anime({
        targets: cards,
        opacity: [0, 1],
        translateY: [40, 0],
        delay: anime.stagger(120, { start: 100 }),
        duration: 800,
        easing: 'cubicBezier(0.25, 0.46, 0.45, 0.94)',
        complete: () => {
          cards.forEach(card => card.classList.add('animated'));
        }
      });

      gridObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

if (plansGrid) gridObserver.observe(plansGrid);
if (benefitsGrid) gridObserver.observe(benefitsGrid);
if (addonsGrid) gridObserver.observe(addonsGrid);

/* ---------- SINGLE ELEMENT OBSERVERS ---------- */
const singleObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      anime({
        targets: entry.target,
        opacity: [0, 1],
        translateY: [25, 0],
        translateX: 0,
        duration: 850,
        easing: 'cubicBezier(0.25, 0.46, 0.45, 0.94)',
        complete: () => entry.target.classList.add('animated'),
      });
      singleObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.section-header, .contact-info, .contact-form-wrapper').forEach(el => {
  singleObserver.observe(el);
});

/* Slide-in for empresas (with counter trigger for the big stat number) */
const empresasObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const isLeft = entry.target.classList.contains('empresas-content');
      anime({
        targets: entry.target,
        opacity: [0, 1],
        translateX: [isLeft ? -40 : 40, 0],
        duration: 900,
        easing: 'cubicBezier(0.25, 0.46, 0.45, 0.94)',
        delay: isLeft ? 0 : 200,
        complete: () => {
          entry.target.classList.add('animated');
          entry.target.querySelectorAll('[data-counter]').forEach(animateCounter);
        },
      });
      empresasObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.empresas-content, .empresas-visual').forEach(el => {
  empresasObserver.observe(el);
});

/* ---------- HERO PARALLAX ON SCROLL ---------- */
const heroVisual = document.getElementById('hero-visual');

function handleParallax() {
  const scrollY = window.scrollY;
  if (heroVisual && scrollY < window.innerHeight) {
    heroVisual.style.transform = `translateY(${scrollY * 0.2}px)`;
  }
}

window.addEventListener('scroll', handleParallax, { passive: true });

/* ---------- HERO IMAGE MOUSE TILT ---------- */
(function initHeroTilt() {
  const heroSection = document.getElementById('hero');
  const tiltTarget = document.querySelector('#hero-visual .hero-image-wrapper');
  if (!heroSection || !tiltTarget || prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

  heroSection.addEventListener('mousemove', (e) => {
    const rect = tiltTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));
    tiltTarget.style.transform = `perspective(1000px) rotateX(${dy * -7}deg) rotateY(${dx * 7}deg)`;
  });

  heroSection.addEventListener('mouseleave', () => {
    tiltTarget.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
  });
})();

/* ---------- MAGNETIC BUTTONS ---------- */
(function initMagneticButtons() {
  if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
})();

/* ---------- HERO PARTICLES (canvas constellation network) ---------- */
(function initHeroParticles() {
  const canvas = document.getElementById('particles-canvas');
  const heroSection = document.getElementById('hero');
  if (!canvas || !heroSection || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  const colors = ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.6)', 'rgba(255,95,161,0.8)', 'rgba(167,139,250,0.75)'];

  let width = 0;
  let height = 0;
  let particles = [];
  let mouse = { x: null, y: null };
  let isVisible = true;

  function createParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.4 + 1.1,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function resize() {
    width = canvas.width = heroSection.offsetWidth;
    height = canvas.height = heroSection.offsetHeight;
    const count = Math.min(130, Math.floor((width * height) / 9000));
    particles = Array.from({ length: count }, createParticle);
  }

  function step() {
    requestAnimationFrame(step);
    if (!isVisible) return;

    ctx.clearRect(0, 0, width, height);

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      if (mouse.x !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160 && dist > 0.01) {
          const force = (160 - dist) / 160;
          p.x += (dx / dist) * force * 1.8;
          p.y += (dy / dist) * force * 1.8;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx2 = p.x - p2.x;
        const dy2 = p.y - p2.y;
        const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        if (dist2 < 150) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255,255,255,${0.28 * (1 - dist2 / 150)})`;
          ctx.lineWidth = 1.2;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    });
  }

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  heroSection.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    isVisible = !document.hidden;
  });

  new IntersectionObserver((entries) => {
    entries.forEach(entry => { isVisible = entry.isIntersecting && !document.hidden; });
  }, { threshold: 0 }).observe(heroSection);

  resize();
  step();
})();

/* ---------- CONTACT FORM → WHATSAPP ---------- */
function handleFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const nombre = form.nombre.value.trim();
  const telefono = form.telefono.value.trim();
  const plan = form.plan.value;
  const mensaje = form.mensaje.value.trim();

  const planLabels = {
    'internet-200': 'Internet 200 Megas ($350/mes)',
    'internet-tv-200': 'Internet + TV 200 Megas ($500/mes)',
    'promo-1000': 'Promoción 1000 Megas ($500/mes x 6 meses)',
    'empresarial': 'Plan Empresarial',
    'otro': 'No lo sé aún, necesito asesoría',
  };

  const planText = plan ? planLabels[plan] || plan : 'Sin especificar';

  let text = `Hola, te contacto desde la página web de Conecta Durango 👋\n\n`;
  text += `*Nombre:* ${nombre}\n`;
  text += `*Teléfono:* ${telefono}\n`;
  text += `*Plan de interés:* ${planText}\n`;
  if (mensaje) text += `*Mensaje:* ${mensaje}`;

  const whatsappUrl = `https://wa.me/526181525434?text=${encodeURIComponent(text)}`;
  window.open(whatsappUrl, '_blank');

  // Visual feedback
  const btn = form.querySelector('button[type="submit"]');
  const originalContent = btn.innerHTML;
  btn.innerHTML = `<svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> Abriendo WhatsApp...`;
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = '✅ ¡Mensaje enviado a WhatsApp!';
    btn.classList.replace('bg-primary-600', 'bg-green-600');
    setTimeout(() => {
      btn.innerHTML = originalContent;
      btn.disabled = false;
      btn.classList.replace('bg-green-600', 'bg-primary-600');
      form.reset();
    }, 3000);
  }, 1200);
}
