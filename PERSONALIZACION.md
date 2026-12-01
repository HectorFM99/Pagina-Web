# 🎨 Guía de Personalización - Animaciones y Estilos

## 📝 Tabla de Contenidos
1. [Cambiar Colores](#cambiar-colores)
2. [Modificar Animaciones](#modificar-animaciones)
3. [Ajustar Tipografía](#ajustar-tipografía)
4. [Personalizar Espaciado](#personalizar-espaciado)
5. [Crear Nuevas Animaciones](#crear-nuevas-animaciones)

---

## 🎨 Cambiar Colores

### Ubicación: `css/cuerpo.css` (línea 4-15)

```css
:root {
  --bg-primary: #faf8f6;      /* Fondo principal */
  --bg-secondary: #f3f0ed;    /* Fondo secundario */
  --text-primary: #1a1816;    /* Texto principal (títulos, cuerpo) */
  --text-secondary: #666159;  /* Texto secundario (descripciones) */
  --text-tertiary: #9e9994;   /* Texto terciario (muy suave) */
  --accent: #000;             /* Color de acento (botones, hover) */
  --accent-light: #e8e4df;    /* Bordes sutiles */
  --white: #ffffff;           /* Blanco puro */
}
```

### Ejemplos de Cambios

#### Opción 1: Tema Oscuro
```css
:root {
  --bg-primary: #1a1816;
  --bg-secondary: #2a2622;
  --text-primary: #faf8f6;
  --text-secondary: #c4bfb8;
  --text-tertiary: #8a8580;
  --accent: #fff;
  --accent-light: #3a3630;
  --white: #0a0806;
}
```

#### Opción 2: Tema Azul Minimalista
```css
:root {
  --bg-primary: #f0f4f8;
  --bg-secondary: #e3ebf2;
  --text-primary: #1a3a52;
  --text-secondary: #4a6080;
  --text-tertiary: #7a90a8;
  --accent: #0052cc;
  --accent-light: #d1e3f0;
  --white: #ffffff;
}
```

#### Opción 3: Tema Verde Elegante
```css
:root {
  --bg-primary: #f4f8f6;
  --bg-secondary: #ecf3f0;
  --text-primary: #1a3a32;
  --text-secondary: #5a7a72;
  --text-tertiary: #8aaa9a;
  --accent: #2d7a66;
  --accent-light: #d4e8e0;
  --white: #ffffff;
}
```

### Cambiar Color de Acento Específico

Busca la clase y cambia el `color` o `background`:

```css
/* Badges */
.cyber-badge { color: var(--text-secondary); }

/* Botones primarios */
.btn-primary { 
  color: var(--white); 
  background: var(--text-primary);
  border-color: var(--text-primary);
}

/* Links en hover */
a:hover { color: var(--accent); }
```

---

## 🎬 Modificar Animaciones

### Ubicación: `ts/animaciones.ts`

Después de editar, **compila**: `npm run build`

### Cambiar Velocidad de Animaciones

#### Hacer todo más rápido (reducir `duration`)
```typescript
// Antes
timeline.to('.titulo', {
  opacity: 1,
  y: 0,
  duration: 1,        // ← 1 segundo
  ease: 'power3.out'
}, 0.2);

// Después (más rápido)
timeline.to('.titulo', {
  opacity: 1,
  y: 0,
  duration: 0.5,      // ← 0.5 segundos
  ease: 'power3.out'
}, 0.2);
```

#### Hacer todo más lento (aumentar `duration`)
```typescript
duration: 1.5,  // ← 1.5 segundos (más lento)
```

### Cambiar Distancia de Entrada

```typescript
// Antes (entra desde 30px abajo)
gsap.set(['.tarjeta', '.contacto-social'], {
  opacity: 0,
  y: 30  // ← Distancia
});

// Después (entra desde 50px abajo)
gsap.set(['.tarjeta', '.contacto-social'], {
  opacity: 0,
  y: 50  // ← Mayor distancia
});
```

### Cambiar Easing (Suavidad)

```typescript
// Opciones disponibles:
duration: 0.8,
ease: 'power1.out',    // Suave
ease: 'power2.out',    // Más suave
ease: 'power3.out',    // Muy suave (actual)
ease: 'power4.out',    // Extremadamente suave
ease: 'expo.out',      // Drama aumentado
ease: 'elastic.out',   // Rebote
ease: 'back.out',      // Retroceso elegante
```

### Cambiar Stagger (Separación entre Items)

```typescript
// Antes (0.15s entre tarjetas)
gsap.to('.tarjeta', {
  opacity: 1,
  y: 0,
  duration: 0.8,
  stagger: 0.15,  // ← Separación
  ease: 'power3.out'
});

// Después (0.05s = más rápido)
stagger: 0.05,

// O (0.3s = más lento)
stagger: 0.3,
```

### Deshabilitar Animación Específica

```typescript
// Comentar toda la función
/*
function setupScrollAnimations(): void {
  // ... código comentado
}
*/

// O solo una animación
/*
gsap.to('.tarjeta', { ... });
*/
```

### Cambiar Distancia de Scroll Trigger

```typescript
// Antes (anima cuando el elemento está 20% visible)
{ threshold: 0.2 }

// Después (20% = muy pronto, 0.5 = al medio, 0.8 = muy tarde)
{ threshold: 0.5 }  // ← Anima más tarde
```

---

## 🔤 Ajustar Tipografía

### Ubicación: `css/cuerpo.css`

#### Cambiar Fuentes

```css
/* Línea 2 (importar nuevas fuentes) */
@import url('https://fonts.googleapis.com/css2?family=NUEVA_FUENTE:wght@400;500;600;700');

/* Luego en body */
body {
  font-family: "NUEVA_FUENTE", -apple-system, BlinkMacSystemFont, sans-serif;
}

/* Y títulos */
.titulo, .titulo-seccion {
  font-family: "NUEVA_FUENTE_SERIF", Georgia, serif;
}
```

#### Ejemplos de Fuentes Alternativas

**Modernas:**
```css
/* Inter (actual - perfecto) */
font-family: "Inter", sans-serif;

/* Alternatives */
font-family: "Poppins", sans-serif;
font-family: "Raleway", sans-serif;
font-family: "Open Sans", sans-serif;
```

**Para Títulos:**
```css
/* Playfair Display (actual - excelente) */
font-family: "Playfair Display", serif;

/* Alternatives */
font-family: "Cormorant Garamond", serif;
font-family: "EB Garamond", serif;
font-family: "Crimson Text", serif;
```

#### Cambiar Tamaño de Texto

```css
/* Título principal */
.titulo { 
  font-size: clamp(3rem, 10vw, 7rem);  /* min, preferred, max */
}

/* Cambiar a más grande */
.titulo { 
  font-size: clamp(3.5rem, 12vw, 8rem);
}

/* Cambiar a más pequeño */
.titulo { 
  font-size: clamp(2.5rem, 8vw, 5rem);
}
```

#### Cambiar Peso (Grosor)

```css
.titulo { 
  font-weight: 500;   /* Actual (medium) */
  font-weight: 400;   /* Más ligero */
  font-weight: 600;   /* Más pesado */
  font-weight: 700;   /* Muy pesado (bold) */
}
```

---

## 📏 Personalizar Espaciado

### Ubicación: `css/cuerpo.css`

#### Cambiar Padding de Secciones

```css
/* Línea ~89 */
.seccion { 
  padding: clamp(80px, 12vw, 160px) 24px;
  /* vertical: 80px min, 12% of viewport, 160px max */
  /* horizontal: 24px */
}

/* Cambiar a menos espaciado */
.seccion { 
  padding: clamp(40px, 8vw, 80px) 24px;
}

/* Cambiar a más espaciado */
.seccion { 
  padding: clamp(100px, 15vw, 200px) 24px;
}
```

#### Cambiar Gaps en Grillas

```css
/* Proyectos (línea ~200) */
.grid-proyectos { 
  gap: 32px;  /* Cambiar este valor */
}

/* Cambiar gap */
.grid-proyectos { 
  gap: 48px;  /* Más espaciado */
  gap: 16px;  /* Menos espaciado */
}
```

#### Cambiar Márgenes de Texto

```css
.titulo { 
  margin: 0 auto;
  margin-bottom: 16px;  /* Cambiar este */
}

/* Cambiar a más grande */
.titulo { 
  margin-bottom: 32px;
}

/* Cambiar a más pequeño */
.titulo { 
  margin-bottom: 8px;
}
```

---

## 🎪 Crear Nuevas Animaciones

### Adicionar Animación de Scroll

Edita `ts/animaciones.ts`:

```typescript
// Agregar dentro de setupScrollAnimations()
gsap.to('.MiNuevaClase', {
  scrollTrigger: {
    trigger: '.proyectos',  // Elemento que activa
    start: 'top center',    // Cuándo empezar
    toggleActions: 'play none none none'
  },
  opacity: 1,
  y: 0,
  duration: 0.8,
  stagger: 0.15,
  ease: 'power3.out'
});
```

### Adicionar Animación en Hover

```typescript
function setupHoverAnimations(): void {
  const elements = document.querySelectorAll('.MiElemento');
  
  elements.forEach((el) => {
    el.addEventListener('mouseenter', function(this: HTMLElement) {
      gsap.to(this, {
        scale: 1.05,         // Crecer 5%
        duration: 0.3,
        ease: 'power2.out'
      });
    });
    
    el.addEventListener('mouseleave', function(this: HTMLElement) {
      gsap.to(this, {
        scale: 1,            // Volver a tamaño normal
        duration: 0.3,
        ease: 'power2.out'
      });
    });
  });
}

// No olvides llamarla en initAnimations()
setupHoverAnimations();
```

### Crear Timeline Personalizado

```typescript
function customTimeline(): void {
  const tl = gsap.timeline();
  
  // Animar elemento A
  tl.to('.elementoA', {
    opacity: 1,
    y: 0,
    duration: 0.8
  }, 0);  // Tiempo: 0
  
  // Luego animar elemento B (0.2s después)
  tl.to('.elementoB', {
    opacity: 1,
    y: 0,
    duration: 0.8
  }, 0.2);  // Tiempo: 0.2s
  
  // Luego animar elemento C (0.4s después)
  tl.to('.elementoC', {
    opacity: 1,
    y: 0,
    duration: 0.8
  }, 0.4);  // Tiempo: 0.4s
}
```

### Animación con Rotación

```typescript
gsap.to('.elemento', {
  rotation: 360,      // Rotar 360°
  duration: 2,
  ease: 'back.out'
});
```

### Animación con Escala

```typescript
gsap.to('.elemento', {
  scale: 1.2,         // Crecer 20%
  duration: 0.8,
  ease: 'elastic.out'
});
```

### Animación de Color

```typescript
gsap.to('.elemento', {
  backgroundColor: '#000',  // Cambiar color de fondo
  duration: 0.8,
  ease: 'power2.out'
});
```

---

## 🎓 Ejemplos Prácticos

### Ejemplo 1: Hacer Hero Más Rápido

**Ubicación:** `ts/animaciones.ts` → `heroAnimations()`

```typescript
function heroAnimations(): void {
  const timeline = gsap.timeline();
  
  // Cambiar todos los duration de 0.8-1 a 0.4-0.5
  timeline.to('.cyber-badge-container', {
    opacity: 1,
    y: 0,
    duration: 0.4,  // ← Cambiar
    ease: 'power3.out'
  }, 0.05);  // ← También cambiar este (inicio más rápido)
  
  timeline.to('.titulo', {
    opacity: 1,
    y: 0,
    duration: 0.5,  // ← Cambiar
    ease: 'power3.out'
  }, 0.1);  // ← Cambiar
  
  // ... etc para todos los elementos
}
```

### Ejemplo 2: Cambiar Colores a Verde

**Ubicación:** `css/cuerpo.css` → `:root`

```css
:root {
  --bg-primary: #f0f8f4;      /* Verde muy claro */
  --bg-secondary: #e0f0e8;    /* Verde claro */
  --text-primary: #1a4a3a;    /* Verde oscuro */
  --text-secondary: #4a7a6a;  /* Verde medio */
  --text-tertiary: #8aaa9a;   /* Verde gris */
  --accent: #2d7a66;          /* Verde principal */
  --accent-light: #d4e8e0;    /* Verde borde */
  --white: #ffffff;
}
```

### Ejemplo 3: Tipografía Más Grande

**Ubicación:** `css/cuerpo.css`

```css
.titulo { 
  font-size: clamp(4rem, 12vw, 9rem);  /* Más grande */
}

.titulo-seccion {
  font-size: clamp(2.8rem, 6vw, 5rem);  /* Más grande */
}

body {
  font-size: 18px;  /* Más grande (era 16px) */
}
```

---

## ✅ Checklist de Personalización

- [ ] ¿Cambié los colores en `:root`?
- [ ] ¿Compilé TypeScript si edité animaciones? (`npm run build`)
- [ ] ¿Recargué la página en el navegador? (Ctrl+F5 para borrar caché)
- [ ] ¿Verifiqué en DevTools si hay errores? (F12 → Console)
- [ ] ¿Probé en móvil y desktop?
- [ ] ¿Guardé los cambios en Git?

---

## 🐛 Troubleshooting

### Cambios en CSS no se ven
```
1. Recarga con Ctrl+Shift+R (borrar caché)
2. Cierra DevTools si está abierto
3. Reinicia el servidor (si lo estás usando)
```

### Cambios en TypeScript no funcionan
```
1. Ejecuta: npm run build
2. Espera a que termine (sin errores)
3. Recarga página con Ctrl+Shift+R
```

### Animaciones se ven raras
```
1. Abre DevTools (F12)
2. Ve a Settings → Rendering
3. Habilita "Show rendering" y "Show fps meter"
4. Mira el performance en el scroll
5. Si hay jank, reduce duration de animaciones
```

### Colores se ven mal
```
1. Verifica el contraste (mínimo 4.5:1 para texto)
2. Prueba en luz natural y en la oscuridad
3. Usa: https://webaim.org/resources/contrastchecker/
```

---

## 🎉 ¡Listo!

Ahora puedes personalizar:
- ✅ Colores (tema completo)
- ✅ Animaciones (velocidad, estilo, distancia)
- ✅ Tipografía (fuentes, tamaños, pesos)
- ✅ Espaciado (padding, gaps, márgenes)
- ✅ Nuevas animaciones (custom)

**¡Haz tu página único!** 🚀
