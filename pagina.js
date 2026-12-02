const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('#primary-navigation');
const header = document.querySelector('.site-header');
const themeOptions = document.querySelectorAll('[data-theme-option]');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme, persist = false) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';

  themeOptions.forEach((option) => {
    option.setAttribute('aria-pressed', String(option.dataset.themeOption === (isDark ? 'dark' : 'light')));
  });
  if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#101518' : '#f5f4ef');

  if (persist) {
    try {
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
    } catch {
      // The selected theme still applies for the current page if storage is unavailable.
    }
  }
}

applyTheme(document.documentElement.dataset.theme || 'light');

themeOptions.forEach((option) => {
  option.addEventListener('click', () => applyTheme(option.dataset.themeOption, true));
});

try {
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  systemTheme.addEventListener('change', (event) => {
    if (!localStorage.getItem('portfolio-theme')) applyTheme(event.matches ? 'dark' : 'light');
  });
} catch {
  // Older browsers can still use the theme toggle.
}

function setMenuOpen(isOpen) {
  if (!menuToggle || !navMenu) return;
  navMenu.classList.toggle('show', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  navMenu.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMenuOpen(false);
    });
  });

  document.addEventListener('click', (event) => {
    if (header && !header.contains(event.target)) setMenuOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 680) setMenuOpen(false);
  });
}

// Revela el contenido al entrar en pantalla, sin ocultarlo si falta soporte o hay movimiento reducido.
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealTargets = document.querySelectorAll(
    '.hero-copy, .hero-portrait, .section-heading, .service-card, .project-art, .project-info, .project-note, .experience-intro, .timeline-item, .toolkit-grid article, .education-line, .english-panel, .contact-wrap > div',
  );

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  revealTargets.forEach((target, index) => {
    target.dataset.reveal = '';
    target.style.setProperty('--reveal-delay', `${(index % 3) * 75}ms`);
    target.addEventListener('focusin', () => target.classList.add('is-visible'), { once: true });
    revealObserver.observe(target);
  });
}
