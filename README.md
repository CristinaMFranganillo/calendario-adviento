# Calendario de Adviento

24 cajones, uno por cada día de diciembre hasta Nochebuena, con las ilustraciones de «Hand-painted retro advent calendar» (Freepik). Cada cajón se abre en su fecha: el frente sale, asoma una hoja y se despliega con el contenido del día. En la cabecera hay un árbol que empieza sin adornos: cada cajón abierto le añade uno (los días 8 y 16, una guirnalda) y el día 24 aparece la estrella y la cabecera se ilumina.

- Solo frontend: Vite + TypeScript, sin framework ni servidor.
- Se adapta a móvil, tablet y escritorio.
- El progreso se guarda solo en el navegador (`localStorage`).

## Puesta en marcha

```bash
npm install
npm run dev     # http://localhost:5174/
npm run build   # dist/ (rutas relativas: se puede servir en cualquier subcarpeta)
```

## Probar otros días

Las puertas se abren por fecha. Para simular otro día:

- En la URL: `http://localhost:5174/?fecha=2026-12-10`
- O en `.env.local`: `VITE_FECHA=2026-12-10`

Con `?fecha=2026-12-24` se abren todas. Para empezar de cero, borra la clave `calendario-adviento-2026` del `localStorage`.

## Estructura

```
src/
├── config.ts          # nombre, año, mes, nº de días, clave de almacenamiento
├── types.ts           # Day y DayContent (tipos de contenido)
├── data/days.ts       # qué hay detrás de cada cajón
├── data/tiles.ts      # ruta de la ilustración de cada día
├── lib/               # fechas, progreso, utilidades DOM
├── components/        # árbol de la cabecera, aviso flotante
├── views/
│   ├── calendar.ts    # portada con las 24 puertas
│   └── day.ts         # puerta abierta + renderizadores por tipo
└── styles/            # tokens, base, calendario, puerta abierta
```

Rutas: `#` = calendario, `#dia-N` = puerta N abierta (solo si ya toca).

## Añadir contenido

En `src/data/days.ts` cada día empieza como `{ kind: 'pendiente' }` (la puerta se abre en su fecha pero avisa de que el contenido está en camino). De momento hay un tipo, `texto`:

```ts
{ day: 5, title: 'Título', content: { kind: 'texto', body: 'Texto…', image: 'img/dia-05.webp', link: { label: 'Saber más', url: 'https://…' } } }
```

`image` y `link` son opcionales; las imágenes van en `public/`. El día 1 lleva un contenido de ejemplo.

### Un tipo nuevo

1. Añádelo a `DayContent` en `src/types.ts`.
2. Registra su renderizador en `RENDERERS` (`src/views/day.ts`). TypeScript avisa si falta.

## Ilustraciones

Recortes de la ilustración original (`.ai` de Freepik) en `public/img/tiles/dia-NN.webp`, sin la casilla 25 del original. El pie de página lleva el crédito «diseñado por Freepik», obligatorio con la licencia gratuita (si se usa con licencia Premium se puede quitar).
