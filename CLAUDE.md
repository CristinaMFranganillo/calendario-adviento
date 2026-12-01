# CLAUDE.md

Calendario de adviento: 24 puertas que se abren una por día de diciembre. El contenido de cada día está por decidir; la base permite añadir tipos de contenido nuevos. Ver `README.md` para comandos y estructura.

## Reglas

- Solo frontend (Vite + TS vanilla). Sin servidor ni base de datos; el progreso vive en `localStorage` (`src/lib/progress.ts`) y no se envía a ningún sitio.
- Todo texto de datos se inserta con `esc()` (`src/lib/dom.ts`); nunca HTML sin escapar.
- Responsive: móvil primero, también tablet y escritorio. La puerta abierta es una hoja inferior en móvil y una ventana centrada desde 700 px (`src/styles/day.css`).
- Las rutas a ficheros de `public/` usan `asset()` (`src/config.ts`) porque `base` es relativa.
- Tipos de contenido: se declaran en `src/types.ts` (`DayContent`) y se pintan en `RENDERERS` (`src/views/day.ts`).
- Colores y tipografía en `src/styles/tokens.css`. Accesibilidad WCAG 2.1 AA (foco visible, objetivos de 44 px, `prefers-reduced-motion`, diálogo con foco atrapado y Escape).
