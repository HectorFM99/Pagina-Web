"use strict";
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ==========================================================================
   Retrato ASCII (Canvas 2D)
   Convierte assets/images/retrato.jpg en arte ASCII de alta densidad:
   1. Se elimina el fondo blanco de la foto (relleno desde los bordes).
   2. Se normaliza el contraste usando solo los píxeles del retrato.
   3. Cada celda de texto promedia su área de la foto (tabla de sumas),
      se realza el detalle (unsharp mask) y se elige el carácter por densidad.
   ========================================================================== */
const ASCII_SRC = 'assets/images/retrato.jpg';
// Rampa de caracteres ordenada de menor a mayor "tinta" visual.
const ASCII_RAMP = ' .,:;-~=+*ic?oxaO0#%&@';
// Punto de la foto que debe quedar visible al recortar (centro de la cara).
const ASCII_FOCUS = { x: 0.5, y: 0.45 };
// Zoom sobre la foto para que la cara ocupe más espacio en el panel.
const ASCII_ZOOM = 1.3;
// Fracción mínima de la altura de la foto visible (pelo → hombros).
const ASCII_MIN_VIEW_H = 0.68;
const ASCII_COLOR_STEPS = 24;
function preparePortrait(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    if (!tctx)
        return null;
    tctx.drawImage(img, 0, 0);
    const px = tctx.getImageData(0, 0, w, h).data;
    const n = w * h;
    const lum = new Float32Array(n);
    const isBgLike = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
        const r = px[i * 4];
        const g = px[i * 4 + 1];
        const b = px[i * 4 + 2];
        lum[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        isBgLike[i] = lum[i] > 0.86 && sat < 30 ? 1 : 0;
    }
    // Relleno desde los bordes: solo el blanco conectado al borde es fondo.
    const bg = new Uint8Array(n);
    const stack = [];
    const seed = (i) => {
        if (isBgLike[i] && !bg[i]) {
            bg[i] = 1;
            stack.push(i);
        }
    };
    for (let x = 0; x < w; x++) {
        seed(x);
        seed((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
        seed(y * w);
        seed(y * w + w - 1);
    }
    while (stack.length) {
        const i = stack.pop();
        const x = i % w;
        if (x > 0)
            seed(i - 1);
        if (x < w - 1)
            seed(i + 1);
        if (i >= w)
            seed(i - w);
        if (i < n - w)
            seed(i + w);
    }
    // Alfa suavizado (dos pasadas de caja 3×3) para bordes limpios.
    let alpha = new Float32Array(n);
    for (let i = 0; i < n; i++)
        alpha[i] = bg[i] ? 0 : 1;
    for (let pass = 0; pass < 2; pass++) {
        const next = new Float32Array(n);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                let s = 0;
                let c = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const yy = y + dy;
                    if (yy < 0 || yy >= h)
                        continue;
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx;
                        if (xx < 0 || xx >= w)
                            continue;
                        s += alpha[yy * w + xx];
                        c++;
                    }
                }
                next[y * w + x] = s / c;
            }
        }
        alpha = next;
    }
    // Estiramiento de contraste con percentiles 1–99 del retrato.
    const hist = new Uint32Array(256);
    let fgCount = 0;
    for (let i = 0; i < n; i++) {
        if (alpha[i] > 0.5) {
            hist[Math.round(lum[i] * 255)]++;
            fgCount++;
        }
    }
    const percentile = (p) => {
        const target = fgCount * p;
        let acc = 0;
        for (let v = 0; v < 256; v++) {
            acc += hist[v];
            if (acc >= target)
                return v / 255;
        }
        return 1;
    };
    const lo = percentile(0.01);
    const hi = Math.max(lo + 0.05, percentile(0.99));
    // Ecualización del histograma: reparte los tonos de piel por toda la
    // rampa para que ojos, cejas, nariz y boca se distingan.
    const cdf = new Float32Array(256);
    let acc = 0;
    for (let v = 0; v < 256; v++) {
        acc += hist[v];
        cdf[v] = fgCount ? acc / fgCount : v / 255;
    }
    const tone = (l) => {
        const linear = Math.min(1, Math.max(0, (l - lo) / (hi - lo)));
        return 0.65 * cdf[Math.round(l * 255)] + 0.35 * linear;
    };
    const sumLum = new Float64Array((w + 1) * (h + 1));
    const sumAlpha = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) {
        let rowL = 0;
        let rowA = 0;
        for (let x = 0; x < w; x++) {
            const i = y * w + x;
            const l = tone(lum[i]);
            rowL += l * alpha[i];
            rowA += alpha[i];
            const o = (y + 1) * (w + 1) + (x + 1);
            sumLum[o] = sumLum[o - (w + 1)] + rowL;
            sumAlpha[o] = sumAlpha[o - (w + 1)] + rowA;
        }
    }
    return { w, h, sumLum, sumAlpha };
}
function lerpColor(t) {
    // De piedra oscura a blanco cálido.
    const a = [58, 54, 50];
    const b = [246, 238, 229];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function initAsciiHero() {
    const containerEl = document.querySelector('.hero-ascii-banner');
    const canvasEl = document.querySelector('.hero-ascii-canvas');
    if (!containerEl || !canvasEl)
        return;
    const ctxEl = canvasEl.getContext('2d');
    if (!ctxEl)
        return;
    const container = containerEl;
    const canvas = canvasEl;
    const ctx = ctxEl;
    const palette = Array.from({ length: ASCII_COLOR_STEPS }, (_, i) => lerpColor(i / (ASCII_COLOR_STEPS - 1)));
    let portrait = null;
    let width = 0;
    let height = 0;
    // Rejilla calculada: índice de carácter, color y umbral de aparición.
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let fontPx = 0;
    let chars = new Uint8Array(0);
    let shades = new Uint8Array(0);
    let noise = new Float32Array(0);
    let introStart = -1;
    let rafId = 0;
    const introMs = reducedMotion ? 0 : 1400;
    function computeGrid() {
        if (!portrait || width < 2 || height < 2)
            return;
        const p = portrait;
        // ~1 columna cada 4 px: denso pero legible como textura.
        const targetCols = Math.round(Math.min(150, Math.max(64, width / 4.2)));
        ctx.font = `500 10px "JetBrains Mono", ui-monospace, monospace`;
        const ratio = ctx.measureText('M').width / 10 || 0.6;
        cellW = width / targetCols;
        fontPx = cellW / ratio;
        cellH = fontPx * 1.08;
        cols = targetCols;
        rows = Math.ceil(height / cellH);
        // Recorte tipo "cover" centrado en la cara, sin cortar nunca la cabeza:
        // en paneles anchos se deja aire a los lados (el fondo ya es transparente).
        const scale = Math.min(Math.max(width / p.w, height / p.h) * ASCII_ZOOM, height / (ASCII_MIN_VIEW_H * p.h));
        const viewW = width / scale;
        const viewH = height / scale;
        const place = (focus, view, size) => view >= size ? (size - view) / 2 : Math.min(Math.max(focus * size - view / 2, 0), size - view);
        const ox = place(ASCII_FOCUS.x, viewW, p.w);
        const oy = place(ASCII_FOCUS.y, viewH, p.h);
        const total = cols * rows;
        const val = new Float32Array(total);
        const cov = new Float32Array(total);
        const W1 = p.w + 1;
        const rect = (tbl, x0, y0, x1, y1) => tbl[y1 * W1 + x1] - tbl[y0 * W1 + x1] - tbl[y1 * W1 + x0] + tbl[y0 * W1 + x0];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const sx0 = ox + (c * cellW) / scale;
                const sy0 = oy + (r * cellH) / scale;
                const i = r * cols + c;
                const sx1 = sx0 + cellW / scale;
                const sy1 = sy0 + cellH / scale;
                // Fuera de la foto: celda vacía.
                if (sx1 <= 0 || sy1 <= 0 || sx0 >= p.w || sy0 >= p.h)
                    continue;
                const x0 = Math.min(Math.max(Math.floor(sx0), 0), p.w - 1);
                const y0 = Math.min(Math.max(Math.floor(sy0), 0), p.h - 1);
                const x1 = Math.min(Math.max(Math.ceil(sx1), x0 + 1), p.w);
                const y1 = Math.min(Math.max(Math.ceil(sy1), y0 + 1), p.h);
                const area = Math.max(1, (sx1 - sx0) * (sy1 - sy0), (x1 - x0) * (y1 - y0));
                const a = rect(p.sumAlpha, x0, y0, x1, y1);
                cov[i] = a / area;
                val[i] = a > 1e-6 ? rect(p.sumLum, x0, y0, x1, y1) / a : 0;
            }
        }
        // Unsharp mask sobre la rejilla para marcar ojos, cejas y barba.
        const blur = new Float32Array(total);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let s = 0;
                let k = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    const rr = r + dr;
                    if (rr < 0 || rr >= rows)
                        continue;
                    for (let dc = -1; dc <= 1; dc++) {
                        const cc = c + dc;
                        if (cc < 0 || cc >= cols)
                            continue;
                        const j = rr * cols + cc;
                        if (cov[j] < 0.05)
                            continue;
                        s += val[j];
                        k++;
                    }
                }
                blur[r * cols + c] = k ? s / k : val[r * cols + c];
            }
        }
        chars = new Uint8Array(total);
        shades = new Uint8Array(total);
        noise = new Float32Array(total);
        const maxChar = ASCII_RAMP.length - 1;
        for (let i = 0; i < total; i++) {
            let v = val[i] + 0.6 * (val[i] - blur[i]);
            v = Math.min(1, Math.max(0, v));
            v = Math.pow(v, 1.1);
            // Suelo mínimo: el pelo y la barba oscuros siguen dibujando la silueta.
            const d = cov[i] < 0.08 ? 0 : cov[i] * (0.08 + 0.92 * v);
            chars[i] = Math.round(d * maxChar);
            shades[i] = Math.max(1, Math.round(Math.pow(d, 0.8) * (ASCII_COLOR_STEPS - 1)));
            // Aparición de arriba abajo con algo de ruido.
            noise[i] = 0.7 * (Math.floor(i / cols) / rows) + 0.3 * Math.random();
        }
    }
    function draw(progress) {
        ctx.clearRect(0, 0, width, height);
        if (!chars.length)
            return;
        ctx.font = `500 ${fontPx}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        const maxChar = ASCII_RAMP.length - 1;
        const band = 0.12;
        // Se agrupa por color para cambiar fillStyle solo 24 veces.
        for (let s = 1; s < ASCII_COLOR_STEPS; s++) {
            ctx.fillStyle = palette[s];
            for (let i = 0; i < chars.length; i++) {
                if (shades[i] !== s || chars[i] === 0)
                    continue;
                let ch = chars[i];
                if (progress < 1) {
                    const t = progress * (1 + band) - noise[i];
                    if (t < 0)
                        continue;
                    if (t < band)
                        ch = 1 + Math.floor(Math.random() * maxChar);
                }
                const r = Math.floor(i / cols);
                const c = i - r * cols;
                ctx.fillText(ASCII_RAMP[ch], c * cellW, r * cellH);
            }
        }
    }
    function frame(now) {
        if (introStart < 0)
            introStart = now;
        const progress = introMs ? Math.min(1, (now - introStart) / introMs) : 1;
        draw(progress);
        if (progress < 1)
            rafId = requestAnimationFrame(frame);
    }
    function rebuild() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = container.clientWidth;
        height = container.clientHeight;
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        computeGrid();
        // Tras la intro, un redimensionado se redibuja al instante.
        if (introStart < 0 || !rafId)
            draw(1);
    }
    const img = new Image();
    img.decoding = 'async';
    img.src = ASCII_SRC;
    img.onload = () => {
        portrait = preparePortrait(img);
        const start = () => {
            rebuild();
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(frame);
        };
        // Esperar a la fuente para medir bien el ancho de cada carácter.
        if (document.fonts && document.fonts.ready)
            document.fonts.ready.then(start, start);
        else
            start();
    };
    img.onerror = () => console.warn('No se pudo cargar el retrato ASCII');
    let resizeRaf = 0;
    const observer = new ResizeObserver(() => {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
            if (!portrait)
                return;
            cancelAnimationFrame(rafId);
            rafId = 0;
            introStart = 0;
            rebuild();
        });
    });
    observer.observe(container);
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

function setupCertificatePanel() {
    const toggle = document.querySelector('.certificate-toggle');
    const panel = document.getElementById('certificate-panel');
    if (!toggle || !panel)
        return;
    const image = panel.querySelector('img');
    // Al terminar de abrir, altura libre para que se adapte al redimensionar
    panel.addEventListener('transitionend', (event) => {
        if (event.target === panel && event.propertyName === 'height' && panel.classList.contains('is-open'))
            panel.style.height = 'auto';
    });
    // Cada pulsación alterna entre desplegado y estado original
    toggle.addEventListener('click', async () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Ver certificado de Bootcamp de desarrollo web Full Stack' : 'Ocultar certificado de Bootcamp de desarrollo web Full Stack');
        panel.setAttribute('aria-hidden', String(isOpen));
        if (isOpen) {
            // Cerrar: fijar la altura actual y animar hasta 0
            panel.style.height = `${panel.scrollHeight}px`;
            void panel.offsetHeight;
            panel.classList.remove('is-open');
            panel.style.height = '0px';
            return;
        }
        // Abrir: esperar a la imagen para medir su altura real
        if (image && !image.complete)
            await image.decode().catch(() => undefined);
        panel.classList.add('is-open');
        panel.style.height = `${panel.scrollHeight}px`;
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
    setupCertificatePanel();
    if (typeof gsap !== 'undefined') {
        setupAnimations();
        setupParallax();
    }
}
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', initialize);
else
    initialize();
