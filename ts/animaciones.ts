declare const gsap: any;
declare const ScrollTrigger: any;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setHeaderState(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;

  const updateHeader = (): void => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

function setupMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const nav = document.querySelector<HTMLElement>('.primary-nav');
  if (!toggle || !nav) return;

  const closeMenu = (): void => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', (): void => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));

    if (isOpen && !reducedMotion && typeof gsap !== 'undefined') {
      gsap.fromTo(nav.querySelectorAll('a'), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.28, stagger: 0.05, ease: 'power2.out' });
    }
  });

  nav.querySelectorAll('a').forEach((link: Element): void => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event: KeyboardEvent): void => {
    if (event.key === 'Escape') closeMenu();
  });
}

function setupActiveNavigation(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  if (!links.length || !sections.length) return;

  const observer = new IntersectionObserver((entries): void => {
    const current = entries
      .filter((entry): boolean => entry.isIntersecting)
      .sort((a, b): number => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;

    links.forEach((link): void => {
      const matches = link.getAttribute('href') === `#${current.target.id}`;
      if (matches) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] });

  sections.forEach((section): void => observer.observe(section));
}

function setupProgress(): void {
  const progress = document.querySelector<HTMLElement>('.scroll-progress');
  if (!progress) return;

  const updateProgress = (): void => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = range > 0 ? window.scrollY / range : 0;
    progress.style.transform = `scaleX(${Math.min(Math.max(ratio, 0), 1)})`;
  };

  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
}

function setupParallax(): void {
  if (reducedMotion || window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll<HTMLElement>('.project-image').forEach((frame): void => {
    const image = frame.querySelector<HTMLImageElement>('img');
    if (!image) return;

    frame.addEventListener('pointermove', (event: PointerEvent): void => {
      const bounds = frame.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 10;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 10;
      gsap.to(image, { x, y, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
    });

    frame.addEventListener('pointerleave', (): void => {
      gsap.to(image, { x: 0, y: 0, duration: 0.65, ease: 'power3.out', overwrite: 'auto' });
    });
  });
}

function setupAnimations(): void {
  if (reducedMotion || typeof gsap === 'undefined') return;

  document.documentElement.classList.add('js-motion');
  const canUseScrollTrigger = typeof ScrollTrigger !== 'undefined';

  const hero = gsap.timeline({ defaults: { ease: 'power3.out' } });
  hero
    .to('.hero-meta', { opacity: 1, y: 0, duration: 0.55 })
    .to('.hero-line', { opacity: 1, y: 0, duration: 1.05, stagger: 0.12 }, '-=0.2')
    .to('.hero .reveal', { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, '-=0.55');

  if (!canUseScrollTrigger) {
    document.querySelectorAll<HTMLElement>('.reveal').forEach((element): void => {
      element.style.opacity = '1';
      element.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.section-wrap').forEach((section: HTMLElement): void => {
    const elements = section.querySelectorAll<HTMLElement>('.reveal');
    if (!elements.length || section.classList.contains('hero')) return;

    gsap.to(elements, {
      opacity: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 76%', once: true }
    });
  });

  gsap.utils.toArray('.project-image img').forEach((image: HTMLImageElement): void => {
    gsap.fromTo(image, { scale: 1.07 }, {
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: image, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  });
}

function initialize(): void {
  setHeaderState();
  setupMenu();
  setupActiveNavigation();
  setupProgress();

  if (typeof gsap !== 'undefined') {
    setupAnimations();
    setupParallax();
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
else initialize();
