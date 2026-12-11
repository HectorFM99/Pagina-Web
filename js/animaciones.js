"use strict";
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Paleta de 70 niveles de grises ASCII con colores stone tones
const asciiPalette = [
    { min: 0, char: ' ', color: '#1a1816' },
    { min: 4, char: '░', color: '#24211d' },
    { min: 8, char: '░', color: '#2d2925' },
    { min: 12, char: '.', color: '#383531' },
    { min: 16, char: '.', color: '#413d37' },
    { min: 20, char: '·', color: '#4a4540' },
    { min: 24, char: '·', color: '#534f49' },
    { min: 28, char: ':', color: '#59544e' },
    { min: 32, char: ':', color: '#625d56' },
    { min: 36, char: ':', color: '#6b665f' },
    { min: 40, char: '*', color: '#4a4540' },
    { min: 44, char: '*', color: '#534f49' },
    { min: 48, char: '*', color: '#5d5850' },
    { min: 52, char: '#', color: '#59544e' },
    { min: 56, char: '#', color: '#625d56' },
    { min: 60, char: '#', color: '#6b6f66' },
    { min: 64, char: '#', color: '#746f66' },
    { min: 68, char: 'M', color: '#7f7970' },
    { min: 72, char: 'M', color: '#88837a' },
    { min: 76, char: 'M', color: '#908a82' },
    { min: 80, char: 'W', color: '#7f7970' },
    { min: 84, char: 'W', color: '#88837a' },
    { min: 88, char: 'W', color: '#908a82' },
    { min: 92, char: 'W', color: '#98938a' },
    { min: 96, char: '@', color: '#a99b92' },
    { min: 100, char: '@', color: '#b2a49c' },
    { min: 104, char: '@', color: '#bbb0a5' },
    { min: 108, char: '@', color: '#c4b8ae' },
    { min: 112, char: '@', color: '#cdbdad' },
    { min: 116, char: '@', color: '#d6c7bc' },
    { min: 120, char: '█', color: '#c7bab0' },
    { min: 124, char: '█', color: '#d0c3b9' },
    { min: 128, char: '█', color: '#d9cbd0' },
    { min: 132, char: '█', color: '#e2d5c5' },
    { min: 136, char: '█', color: '#ebdecb' },
    { min: 140, char: '█', color: '#f4e7dd' },
    { min: 144, char: '█', color: '#e5d9ce' },
    { min: 148, char: '▓', color: '#e5d9ce' },
    { min: 152, char: '▓', color: '#e5d9ce' },
    { min: 156, char: '▓', color: '#e5d9ce' },
    { min: 160, char: '▓', color: '#e5d9ce' },
    { min: 164, char: '▓', color: '#e5d9ce' },
    { min: 168, char: '▓', color: '#e5d9ce' },
    { min: 172, char: '▓', color: '#e5d9ce' },
    { min: 176, char: '▓', color: '#e5d9ce' },
    { min: 180, char: '▓', color: '#e5d9ce' },
    { min: 184, char: '▓', color: '#e5d9ce' },
    { min: 188, char: '▓', color: '#e5d9ce' },
    { min: 192, char: '▓', color: '#e5d9ce' },
    { min: 196, char: '▓', color: '#e5d9ce' },
    { min: 200, char: '▓', color: '#e5d9ce' },
    { min: 204, char: '▓', color: '#e5d9ce' },
    { min: 208, char: '▓', color: '#e5d9ce' },
    { min: 212, char: '▓', color: '#e5d9ce' },
    { min: 216, char: '▓', color: '#e5d9ce' },
    { min: 220, char: '▓', color: '#c7bab0' },
    { min: 224, char: '▓', color: '#c7bab0' },
    { min: 228, char: '▓', color: '#c7bab0' },
    { min: 232, char: '▓', color: '#c7bab0' },
    { min: 236, char: '▓', color: '#c7bab0' },
    { min: 240, char: '▓', color: '#c7bab0' },
    { min: 244, char: '▓', color: '#c7bab0' },
    { min: 248, char: '▓', color: '#c7bab0' },
    { min: 252, char: '▓', color: '#c7bab0' }
];
function getAsciiIndex(value) {
    for (let i = asciiPalette.length - 1; i >= 0; i--) {
        if (value >= asciiPalette[i].min)
            return i;
    }
    return -1;
}
function initAsciiHero() {
    const container = document.querySelector('.hero-ascii-banner');
    const canvas = document.querySelector('.hero-ascii-canvas');
    if (!container || !canvas)
        return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx)
        return;
    const activeCanvas = canvas;
    const activeCtx = ctx;
    const config = {
        cellWidth: 12,
        cellHeight: 14,
        fontSize: 12,
        fontWeight: 400,
        terrainScale: 0.13,
        contourSpacing: 0.08,
        opacity: 1,
        animationEnabled: true,
        speed: 0.85,
        frameSkip: 2
    };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let animId = 0;
    let frameCount = 0;
    let needsRedraw = true;
    let imageData = null;
    let imageWidth = 0;
    let imageHeight = 0;
    const startTime = performance.now();
    function resize(w, h) {
        width = w;
        height = h;
        activeCanvas.width = Math.max(1, Math.floor(width * dpr));
        activeCanvas.height = Math.max(1, Math.floor(height * dpr));
        activeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        needsRedraw = true;
    }
    function loadProfileImage() {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = 'https://avatars.githubusercontent.com/u/331986084?v=4';
        img.onload = () => {
            const tmpCanvas = document.createElement('canvas');
            const tmpCtx = tmpCanvas.getContext('2d');
            if (!tmpCtx)
                return;
            // Resize image to match aspect ratio and ASCII grid
            // Ajustado para más detalle: 8x10 en vez de 12x14
            imageWidth = Math.floor(width / 8);
            imageHeight = Math.floor(height / 10);
            tmpCanvas.width = imageWidth;
            tmpCanvas.height = imageHeight;
            // Draw image at ASCII resolution
            tmpCtx.drawImage(img, 0, 0, imageWidth, imageHeight);
            const data = tmpCtx.getImageData(0, 0, imageWidth, imageHeight);
            imageData = data.data;
            needsRedraw = true;
        };
        img.onerror = () => console.warn('Failed to load profile image');
    }
    function getImageBrightness(x, y) {
        if (!imageData || x < 0 || y < 0 || x >= imageWidth || y >= imageHeight)
            return 0;
        const idx = (Math.floor(y) * imageWidth + Math.floor(x)) * 4;
        const r = imageData[idx];
        const g = imageData[idx + 1];
        const b = imageData[idx + 2];
        // Luminance formula with gamma correction for better facial detail
        return Math.pow(0.299 * r + 0.587 * g + 0.114 * b, 1.1) / 255 * 255;
    }
    function render() {
        const cols = Math.ceil(width / 8) + 1;
        const rows = Math.ceil(height / 10) + 1;
        activeCtx.clearRect(0, 0, width, height);
        activeCtx.font = `${config.fontWeight} ${config.fontSize}px "Space Grotesk", ui-monospace, monospace`;
        activeCtx.textAlign = 'center';
        activeCtx.textBaseline = 'middle';
        activeCtx.globalAlpha = config.opacity;
        const buckets = asciiPalette.map(() => []);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const imgX = (c / cols) * imageWidth;
                const imgY = (r / rows) * imageHeight;
                const brightness = getImageBrightness(imgX, imgY);
                const idx = getAsciiIndex(brightness);
                if (idx >= 0) {
                    buckets[idx].push(
                        c * 8 + 8 / 2,
                        r * 10 + 10 / 2
                    );
                }
            }
        }
        for (let p = 0; p < asciiPalette.length; p++) {
            const pts = buckets[p];
            if (pts.length > 0) {
                activeCtx.fillStyle = asciiPalette[p].color;
                for (let j = 0; j < pts.length; j += 2) {
                    activeCtx.fillText(asciiPalette[p].char, pts[j], pts[j + 1]);
                }
            }
        }
        activeCtx.globalAlpha = 1;
    }
    function loop(now) {
        frameCount++;
        if (needsRedraw) {
            render();
            needsRedraw = false;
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
function setHeaderState() {
    const header = document.querySelector('.site-header');
    if (!header)
        return;
    const updateHeader = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
}
function setupMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.primary-nav');
    if (!toggle || !nav)
        return;
    const closeMenu = () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        if (isOpen && !reducedMotion && typeof gsap !== 'undefined') {
            gsap.fromTo(nav.querySelectorAll('a'), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.28, stagger: 0.05, ease: 'power2.out' });
        }
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape')
            closeMenu();
    });
}
function setupActiveNavigation() {
    const links = Array.from(document.querySelectorAll('.nav-link'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    if (!links.length || !sections.length)
        return;
    const observer = new IntersectionObserver((entries) => {
        const current = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!current)
            return;
        links.forEach((link) => {
            const matches = link.getAttribute('href') === `#${current.target.id}`;
            if (matches)
                link.setAttribute('aria-current', 'location');
            else
                link.removeAttribute('aria-current');
        });
    }, { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] });
    sections.forEach((section) => observer.observe(section));
}
function setupProgress() {
    const progress = document.querySelector('.scroll-progress');
    if (!progress)
        return;
    const updateProgress = () => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = range > 0 ? window.scrollY / range : 0;
        progress.style.transform = `scaleX(${Math.min(Math.max(ratio, 0), 1)})`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
}
function setupParallax() {
    if (reducedMotion || window.matchMedia('(hover: none)').matches)
        return;
    document.querySelectorAll('.project-image').forEach((frame) => {
        const image = frame.querySelector('img');
        if (!image)
            return;
        frame.addEventListener('pointermove', (event) => {
            const bounds = frame.getBoundingClientRect();
            const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 10;
            const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 10;
            gsap.to(image, { x, y, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
        });
        frame.addEventListener('pointerleave', () => {
            gsap.to(image, { x: 0, y: 0, duration: 0.65, ease: 'power3.out', overwrite: 'auto' });
        });
    });
}
function setupAnimations() {
    if (reducedMotion || typeof gsap === 'undefined')
        return;
    document.documentElement.classList.add('js-motion');
    const canUseScrollTrigger = typeof ScrollTrigger !== 'undefined';
    const hero = gsap.timeline({ defaults: { ease: 'power3.out' } });
    hero
        .to('.hero-meta', { opacity: 1, y: 0, duration: 0.55 })
        .to('.hero-line', { opacity: 1, y: 0, duration: 1.05, stagger: 0.12 }, '-=0.2')
        .to('.hero .reveal', { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, '-=0.55');
    if (!canUseScrollTrigger) {
        document.querySelectorAll('.reveal').forEach((element) => {
            element.style.opacity = '1';
            element.style.transform = 'none';
        });
        return;
    }
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.section-wrap').forEach((section) => {
        const elements = section.querySelectorAll('.reveal');
        if (!elements.length || section.classList.contains('hero'))
            return;
        gsap.to(elements, {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 76%', once: true }
        });
    });
    gsap.utils.toArray('.project-image img').forEach((image) => {
        gsap.fromTo(image, { scale: 1.07 }, {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: image, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
        });
    });
}
function initialize() {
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
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', initialize);
else
    initialize();