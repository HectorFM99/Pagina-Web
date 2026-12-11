declare const gsap: any;
declare const ScrollTrigger: any;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   Griffin ASCII Pattern Generator (Canvas)
   Profile Image to ASCII Art Conversion - Facial Recognition Optimized
   ========================================================================== */

interface AsciiConfig {
  fontSize: number;
  fontWeight: number;
  opacity: number;
}

// Stone-tone palette optimized for facial recognition with 10 levels
const asciiPalette = [
  { min: 0, char: ' ', color: '#0c0b0a' },
  { min: 45, char: '.', color: '#242421' },
  { min: 90, char: ':', color: '#4a4540' },
  { min: 135, char: '*', color: '#6b665f' },
  { min: 180, char: '#', color: '#88837a' },
  { min: 225, char: 'M', color: '#a99b92' },
  { min: 270, char: 'W', color: '#bbb0a5' },
  { min: 315, char: '@', color: '#d6c7bc' },
  { min: 360, char: '█', color: '#e5d9ce' },
  { min: 400, char: '▓', color: '#f4e7dd' }
];

function getAsciiIndex(value: number): number {
  for (let i = asciiPalette.length - 1; i >= 0; i--) {
    if (value >= asciiPalette[i].min) return i;
  }
  return 0;
}

function initAsciiHero(): void {
  const containerEl = document.querySelector<HTMLElement>('.hero-ascii-banner');
  const canvasEl = document.querySelector<HTMLCanvasElement>('.hero-ascii-canvas');
  if (!containerEl || !canvasEl) return;

  const ctxEl = canvasEl.getContext('2d');
  if (!ctxEl) return;

  // Copias ya comprobadas: las funciones internas las ven como no nulas.
  const container: HTMLElement = containerEl;
  const canvas: HTMLCanvasElement = canvasEl;
  const activeCtx: CanvasRenderingContext2D = ctxEl;

  const config: AsciiConfig = {
    fontSize: 14,
    fontWeight: 600,
    opacity: 1
  };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let animId = 0;
  let needsRedraw = true;
  let imageData: Uint8ClampedArray | null = null;
  let imageWidth = 0;
  let imageHeight = 0;

  function resize(w: number, h: number): void {
    width = w;
    height = h;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    activeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    needsRedraw = true;
  }

  function loadProfileImage(): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = 'https://avatars.githubusercontent.com/u/331986084?v=4';

    img.onload = (): void => {
      const tmpCanvas = document.createElement('canvas');
      const tmpCtx = tmpCanvas.getContext('2d');
      if (!tmpCtx) return;

      // Calculate dimensions for optimal facial detail
      // Using 30x50 grid for even better facial recognition (more pixels)
      imageWidth = 30;
      imageHeight = 50;

      tmpCanvas.width = imageWidth;
      tmpCanvas.height = imageHeight;

      // Draw and process image
      tmpCtx.drawImage(img, 0, 0, imageWidth, imageHeight);
      const data = tmpCtx.getImageData(0, 0, imageWidth, imageHeight);
      imageData = data.data;

      needsRedraw = true;
    };

    img.onerror = (): void => console.warn('Failed to load profile image');
  }

  function getImageBrightness(x: number, y: number): number {
    if (!imageData || x < 0 || y < 0 || x >= imageWidth || y >= imageHeight) return 0;

    const idx = (Math.floor(y) * imageWidth + Math.floor(x)) * 4;
    const r = imageData[idx];
    const g = imageData[idx + 1];
    const b = imageData[idx + 2];

    // ITU-R BT.601 luminance with facial enhancement
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // Boost contrast: darken shadows, brighten highlights for facial definition
    if (lum < 128) {
      return lum * 0.75; // Darken shadows more
    } else {
      return lum * 1.35; // Brighten highlights more
    }
  }

  function render(): void {
    if (!imageData) return;
    
    // More chars per row for better density
    const charWidth = 8;
    const charHeight = 12;
    const cols = Math.ceil(width / charWidth);
    const rows = Math.ceil(height / charHeight);

    activeCtx.clearRect(0, 0, width, height);
    activeCtx.font = `${config.fontWeight} ${config.fontSize}px "JetBrains Mono", ui-monospace, monospace`;
    activeCtx.textBaseline = 'top';
    activeCtx.imageSmoothingEnabled = false;

    let output = '';
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const imgX = Math.floor((col / cols) * imageWidth);
        const imgY = Math.floor((row / rows) * imageHeight);
        const brightness = getImageBrightness(imgX, imgY);

        const idx = getAsciiIndex(brightness);
        output += asciiPalette[idx].char;
      }
      output += '\n';
    }

    const lines = output.split('\n');
    for (let i = 0; i < lines.length; i++) {
      activeCtx.fillText(lines[i], 0, i * charHeight);
    }

    needsRedraw = false;
  }

  function loop(): void {
    if (needsRedraw) {
      render();
    }
    animId = requestAnimationFrame(loop);
  }

  resize(container.clientWidth, container.clientHeight);
  loadProfileImage();
  animId = requestAnimationFrame(loop);

  let resizeTimer = 0;
  const observer = new ResizeObserver((entries) => {
    cancelAnimationFrame(resizeTimer);
    resizeTimer = requestAnimationFrame(() => {
      const rect = entries[0].contentRect;
      resize(rect.width, rect.height);
      loadProfileImage();
    });
  });

  observer.observe(container);

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(animId);
    cancelAnimationFrame(resizeTimer);
    observer.disconnect();
  });
}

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
  initAsciiHero();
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