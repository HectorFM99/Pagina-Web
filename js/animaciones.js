"use strict";
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const asciiPalette = [
    { min: 15, char: '·', color: '#383531' },
    { min: 50, char: '/', color: '#59544e' },
    { min: 100, char: '$', color: '#908a82' },
    { min: 160, char: '£', color: '#e5e1da' }
];
function noise(x, y, t) {
    let v = 0;
    v += Math.sin(0.8 * x + 0.3 * t) * Math.cos(0.6 * y + 0.2 * t) * 0.5;
    v += 0.25 * Math.sin(1.6 * x + 1.2 * y + 0.15 * t);
    v += Math.sin(0.3 * x - 0.4 * t) * Math.cos(0.4 * y + 0.25 * t) * 0.6;
    v += 0.3 * Math.sin(0.5 * (x + y) + 0.35 * t);
    v += Math.sin(2.5 * x + 0.1 * t) * Math.cos(2.8 * y - 0.12 * t) * 0.15;
    return v;
}
function calculateValue(x, y, t, spacing) {
    let elevation = noise(x, y, t);
    elevation += 0.4 * noise(2.2 * x, 2.2 * y, 0.7 * t);
    elevation += 0.15 * noise(4.5 * x, 4.5 * y, 0.4 * t);
    const normalized = Math.max(0, Math.min(1, (elevation + 1.8) / 3.6));
    const contourPos = (normalized % spacing) / spacing;
    const isContourLine = contourPos < 0.12 || contourPos > 0.88;
    let brightness = isContourLine ? Math.round(200 * normalized + 55) : Math.round(140 * normalized);
    if (isContourLine) {
        const dx = noise(x + 0.01, y, t) - noise(x - 0.01, y, t);
        const dy = noise(x, y + 0.01, t) - noise(x, y - 0.01, t);
        const slope = 12 * Math.sqrt(dx * dx + dy * dy);
        if (slope > 0.5) {
            brightness = Math.min(255, brightness + Math.round(40 * slope));
        }
    }
    return brightness;
}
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
    const startTime = performance.now();
    function resize(w, h) {
        width = w;
        height = h;
        activeCanvas.width = Math.max(1, Math.floor(width * dpr));
        activeCanvas.height = Math.max(1, Math.floor(height * dpr));
        activeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        needsRedraw = true;
    }
    function render(timeSeconds) {
        const cols = Math.ceil(width / config.cellWidth) + 1;
        const rows = Math.ceil(height / config.cellHeight) + 1;
        activeCtx.clearRect(0, 0, width, height);
        activeCtx.font = `${config.fontWeight} ${config.fontSize}px "Space Grotesk", ui-monospace, monospace`;
        activeCtx.textAlign = 'center';
        activeCtx.textBaseline = 'middle';
        activeCtx.globalAlpha = config.opacity;
        const buckets = asciiPalette.map(() => []);
        for (let r = 0; r < rows; r++) {
            const ny = (r + 0.5) * config.terrainScale;
            for (let c = 0; c < cols; c++) {
                const nx = (c + 0.5) * config.terrainScale;
                const val = calculateValue(nx, ny, timeSeconds, config.contourSpacing);
                const idx = getAsciiIndex(val);
                if (idx >= 0) {
                    buckets[idx].push(c * config.cellWidth + config.cellWidth / 2, r * config.cellHeight + config.cellHeight / 2);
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
        if (config.animationEnabled && !reducedMotion) {
            if (frameCount % config.frameSkip === 0) {
                render(((now - startTime) / 1000) * config.speed);
            }
            animId = requestAnimationFrame(loop);
            return;
        }
        if (needsRedraw) {
            render(0);
            needsRedraw = false;
        }
    }
    resize(container.clientWidth, container.clientHeight);
    animId = requestAnimationFrame(loop);
    let resizeTimer = 0;
    const observer = new ResizeObserver((entries) => {
        cancelAnimationFrame(resizeTimer);
        resizeTimer = requestAnimationFrame(() => {
            const rect = entries[0].contentRect;
            resize(rect.width, rect.height);
            if (reducedMotion || !config.animationEnabled) {
                render(0);
            }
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
