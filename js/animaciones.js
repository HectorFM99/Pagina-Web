"use strict";
// Hero animations on page load
function heroAnimations() {
    const timeline = gsap.timeline();
    // Badge fade in
    timeline.to('.cyber-badge-container', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 0.1);
    // Title stagger animation
    timeline.to('.titulo', {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out'
    }, 0.2);
    // Subtitle
    timeline.to('.subtitulo', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 0.4);
    // Stack badges
    timeline.to('.stack-badges', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 0.5);
    // Hero text
    timeline.to('.texto-hero', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 0.6);
    // CTA buttons
    timeline.to('.cta-hero', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 0.7);
    // Scroll hint with animation
    timeline.to('.scroll-hint', {
        opacity: 0.6,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 0.8);
}
// Scroll animations for sections
function setupScrollAnimations() {
    if (typeof ScrollTrigger === 'undefined') {
        console.log('ScrollTrigger not available, using simple observer');
        setupSimpleScrollAnimations();
        return;
    }
    gsap.registerPlugin(ScrollTrigger);
    // Animate tarjetas (project cards)
    gsap.to('.tarjeta', {
        scrollTrigger: {
            trigger: '.proyectos',
            start: 'top center',
            toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out'
    });
    // Animate study cards
    gsap.to('.tarjeta-estudio', {
        scrollTrigger: {
            trigger: '.estudios-certificados',
            start: 'top center',
            toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out'
    });
    // Animate certificate cards
    gsap.to('.tarjeta-certificado', {
        scrollTrigger: {
            trigger: '.estudios-certificados',
            start: 'center center',
            toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out'
    });
    // Animate bio text and panel
    gsap.to('.texto-bio, .bio-panel', {
        scrollTrigger: {
            trigger: '.sobre-mi',
            start: 'top center',
            toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out'
    });
    // Animate contact cards
    gsap.to('.contacto-social', {
        scrollTrigger: {
            trigger: '.contactos',
            start: 'top center',
            toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out'
    });
}
// Fallback simple scroll animations using Intersection Observer
function setupSimpleScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                gsap.to(entry.target, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: 'power3.out'
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    // Observe all animated elements
    document.querySelectorAll('.tarjeta, .tarjeta-estudio, .tarjeta-certificado, .contacto-social, .texto-bio, .bio-panel').forEach((el) => {
        observer.observe(el);
    });
}
// Header scroll behavior
function headerScrollBehavior() {
    let lastScrollY = 0;
    const header = document.querySelector('.cyber-header');
    if (!header)
        return;
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        // Hide header when scrolling down, show when scrolling up
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
            gsap.to(header, {
                y: -100,
                duration: 0.3,
                overwrite: 'auto'
            });
        }
        else {
            gsap.to(header, {
                y: 0,
                duration: 0.3,
                overwrite: 'auto'
            });
        }
        lastScrollY = currentScrollY;
    });
}
// Scroll progress bar
function scrollProgressBar() {
    const progressBar = document.querySelector('.scroll-progress');
    if (!progressBar)
        return;
    window.addEventListener('scroll', () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = (window.scrollY / totalHeight) * 100;
        gsap.to(progressBar, {
            width: scrolled + '%',
            duration: 0.1,
            overwrite: 'auto'
        });
    });
}
// Menu toggle
function setupMenuToggle() {
    const botonMenu = document.querySelector('.boton-menu');
    const navApartados = document.querySelector('.nav-apartados');
    if (!botonMenu || !navApartados)
        return;
    botonMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        navApartados.classList.toggle('abierto');
        // Animate menu items
        if (navApartados.classList.contains('abierto')) {
            gsap.fromTo('.nav-link', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.05 });
        }
    });
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        const target = e.target;
        if (!navApartados.contains(target) && !botonMenu.contains(target)) {
            navApartados.classList.remove('abierto');
        }
    });
    // Close menu when clicking on a link
    navApartados.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            navApartados.classList.remove('abierto');
        });
    });
}
// Active nav link on scroll
function setupActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id') ?? '';
            }
        });
        navLinks.forEach((link) => {
            link.classList.remove('activo');
            const href = link.getAttribute('href')?.slice(1) ?? '';
            if (href === current) {
                link.classList.add('activo');
            }
        });
    });
}
// Button hover effects with GSAP
function setupButtonHoverEffects() {
    const buttons = document.querySelectorAll('a, button, .tarjeta, .contacto-social');
    buttons.forEach((button) => {
        button.addEventListener('mouseenter', function () {
            if (window.innerWidth > 768) {
                gsap.to(this, {
                    duration: 0.3,
                    overwrite: 'auto'
                });
            }
        });
    });
}
// Typing effect for bio text (enhanced with GSAP)
function setupTypingEffect() {
    const elemento = document.getElementById('texto-escrito');
    if (!elemento)
        return;
    const texto = elemento.textContent?.trim() ?? '';
    elemento.textContent = '';
    let posicion = 0;
    const escribir = () => {
        if (posicion < texto.length) {
            const contenidoActual = elemento.textContent ?? '';
            elemento.textContent = contenidoActual + texto.charAt(posicion);
            posicion++;
            setTimeout(escribir, 15);
        }
    };
    // Start typing when element comes into view
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            escribir();
            observer.unobserve(elemento);
        }
    }, { threshold: 0.5 });
    observer.observe(elemento);
}
// Image hover parallax effect
function setupImageParallax() {
    const imagenes = document.querySelectorAll('.imagen-proyecto img');
    imagenes.forEach((img) => {
        img.addEventListener('mousemove', (e) => {
            if (window.innerWidth > 768) {
                const rect = img.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                gsap.to(img, {
                    x: (x - 0.5) * 20,
                    y: (y - 0.5) * 20,
                    duration: 0.5,
                    overwrite: 'auto',
                    ease: 'power2.out'
                });
            }
        });
        img.addEventListener('mouseleave', () => {
            gsap.to(img, {
                x: 0,
                y: 0,
                duration: 0.5,
                overwrite: 'auto',
                ease: 'power2.out'
            });
        });
    });
}
// Initialize all animations
function initAnimations() {
    // Add initial opacity to animated elements
    gsap.set([
        '.cyber-badge-container',
        '.titulo',
        '.subtitulo',
        '.stack-badges',
        '.texto-hero',
        '.cta-hero',
        '.scroll-hint',
        '.tarjeta',
        '.tarjeta-estudio',
        '.tarjeta-certificado',
        '.contacto-social',
        '.texto-bio',
        '.bio-panel'
    ], {
        opacity: 0,
        y: 30
    });
    // Run animations
    heroAnimations();
    setupScrollAnimations();
    headerScrollBehavior();
    scrollProgressBar();
    setupMenuToggle();
    setupActiveNavLink();
    setupButtonHoverEffects();
    setupTypingEffect();
    setupImageParallax();
}
// Wait for GSAP to load
if (typeof gsap !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAnimations);
    }
    else {
        initAnimations();
    }
}
else {
    console.error('GSAP not loaded');
}
