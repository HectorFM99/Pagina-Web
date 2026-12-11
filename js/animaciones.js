"use strict";
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
function getAsciiIndex(value) {
    for (let i = asciiPalette.length - 1; i >= 0; i--) {
        if (value >= asciiPalette[i].min)
            return i;
    }
    return 0;
}
function initAsciiHero() {
    const containerEl = document.querySelector('.hero-ascii-banner');
    const canvasEl = document.querySelector('.hero-ascii-canvas');
    if (!containerEl || !canvasEl)
        return;
    const ctxEl = canvasEl.getContext('2d');
    if (!ctxEl)
        return;
    // Copias ya comprobadas: las funciones internas las ven como no nulas.
    const container = containerEl;
    const canvas = canvasEl;
    const activeCtx = ctxEl;
    const config = {
        fontSize: 14,
        fontWeight: 600,
        opacity: 1
    };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let animId = 0;
    let needsRedraw = true;
    let imageData = null;
    let imageWidth = 0;
    let imageHeight = 0;
    function resize(w, h) {
        width = w;
        height = h;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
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
        img.onerror = () => console.warn('Failed to load profile image');
    }
    function getImageBrightness(x, y) {
        if (!imageData || x < 0 || y < 0 || x >= imageWidth || y >= imageHeight)
            return 0;
        const idx = (Math.floor(y) * imageWidth + Math.floor(x)) * 4;
        const r = imageData[idx];
        const g = imageData[idx + 1];
        const b = imageData[idx + 2];
        // ITU-R BT.601 luminance with facial enhancement
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        // Boost contrast: darken shadows, brighten highlights for facial definition
        if (lum < 128) {
            return lum * 0.75; // Darken shadows more
        }
        else {
            return lum * 1.35; // Brighten highlights more
        }
    }
    function render() {
        if (!imageData)
            return;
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
    function loop() {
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
