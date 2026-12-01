import { CONFIG } from '../config';
import { DAYS } from '../data/days';
import { SparkTag } from '../types';

/**
 * Árbol de la cabecera, de pie sobre el mueble: cinco pisos de ramas con volumen y sombra,
 * macetero de latón y adornos con brillo. Empieza sin adornos; cada cajón abierto cuelga una bola.
 * Los días 8 y 16 traen una guirnalda de luces y el día 24 se enciende la estrella.
 */
const GARLAND_DAYS = [8, 16];
const CX = 120;

/** Pisos del árbol, de arriba abajo (viewBox 240×300). */
const TIERS = [
  { top: 40, base: 98, hw: 34, n: 4 },
  { top: 66, base: 138, hw: 52, n: 5 },
  { top: 96, base: 180, hw: 70, n: 6 },
  { top: 130, base: 222, hw: 88, n: 7 },
  { top: 164, base: 262, hw: 104, n: 8 },
];

function tierPath({ top, base, hw, n }: (typeof TIERS)[number]) {
  const h = base - top;
  const l = CX - hw;
  const r = CX + hw;
  let d = `M${CX} ${top}C${CX - hw * 0.28} ${top + h * 0.42} ${CX - hw * 0.72} ${base - 14} ${l} ${base}`;
  const w = (r - l) / n;
  for (let i = 0; i < n; i++) d += `q${w / 2} ${7} ${w} 0`;
  d += `C${CX + hw * 0.72} ${base - 14} ${CX + hw * 0.28} ${top + h * 0.42} ${CX} ${top}Z`;
  return d;
}

/** Agujas: trazos cortos en el borde de cada piso, para dar textura. */
function needles({ base, hw }: (typeof TIERS)[number]) {
  let s = '';
  for (let x = CX - hw + 6; x < CX + hw - 4; x += 6.5) {
    const k = (x - CX) / hw;
    s += `M${x.toFixed(1)} ${(base - 9).toFixed(1)}l${(k * 3).toFixed(1)} 8`;
  }
  return s;
}

/** Huecos para las bolas, cerca del borde de cada piso. Orden alterno para repartirlas por todo el árbol. */
const SPOTS: [number, number][] = (() => {
  const per = [2, 3, 4, 5, 7];
  const byTier = TIERS.map((t, i) =>
    Array.from({ length: per[i] }, (_, j) => {
      const f = per[i] === 1 ? 0 : -0.82 + (1.64 * j) / (per[i] - 1);
      const jitter = ((i * 7 + j * 3) % 5) - 2;
      return [CX + t.hw * f, t.base - 11 + jitter + Math.abs(f) * 2] as [number, number];
    }),
  );
  const order: [number, number][] = [];
  const pick = [3, 1, 4, 2, 0, 4, 3, 2, 1, 4, 3, 2, 4, 1, 3, 0, 4, 2, 3, 4, 2];
  const used = byTier.map(() => 0);
  for (const t of pick) order.push(byTier[t][used[t]++ % byTier[t].length]);
  return order;
})();

/* ─── Adornos: cada uno dibujado en coordenadas locales, colgando de (0,-10) ─── */
type Kind = 'ball' | 'bell' | 'cane' | 'bow' | 'star' | 'gift' | 'cone' | 'flake' | 'book' | 'bulb' | 'heart' | 'icicle';

const hook = '<line x1="0" y1="-11" x2="0" y2="-6" stroke="#8d6a22" stroke-width=".8"/>';
const cap = '<rect x="-1.6" y="-6.8" width="3.2" height="2.2" rx=".5" fill="url(#brass)"/>';

const ORN: Record<Kind, (v: number) => string> = {
  ball: (v) => `${hook}${cap}<circle r="5.2" fill="url(#${['ball-red', 'ball-brass', 'ball-cream'][v % 3]})"/>`,
  bell: () => `${hook}<path d="M0-6c-3.2 0-4.4 2.6-4.4 5.4v2.2L-6.2 4h12.4L4.4 1.6V-.6C4.4-3.4 3.2-6 0-6z" fill="url(#ball-brass)"/><circle cy="5.2" r="1.4" fill="#8d6a22"/><path d="M-2.6-3.6c.8-1 1.8-1.4 2.6-1.4" stroke="#fff8" stroke-width=".8" fill="none"/>`,
  cane: () => `<path d="M1.5 8V-4a3 3 0 0 0-6 0" fill="none" stroke="#f1e8d6" stroke-width="2.6" stroke-linecap="round"/><path d="M1.5 8V-4a3 3 0 0 0-6 0" fill="none" stroke="#d9442b" stroke-width="2.6" stroke-dasharray="1.6 1.6"/>`,
  bow: () => `<path d="M0 0c-2-4-7-5-7-1.5S-2 2 0 0zm0 0c2-4 7-5 7-1.5S2 2 0 0z" fill="url(#ball-red)"/><path d="M0 0l-3 6.5M0 0l3 6.5" stroke="#b5321d" stroke-width="1.6" stroke-linecap="round"/><circle r="1.4" fill="#8e2414"/>`,
  star: () => `${hook}<path d="m0-5.6 1.7 3.5 3.8.5-2.8 2.7.7 3.8L0 3.1l-3.4 1.8.7-3.8-2.8-2.7 3.8-.5z" fill="url(#ball-brass)"/>`,
  gift: () => `${hook}<rect x="-4.6" y="-4.6" width="9.2" height="9" rx=".6" fill="url(#ball-cream)"/><path d="M0-4.6v9M-4.6 0h9.2" stroke="#d9442b" stroke-width="1.5"/><path d="M0-4.6c-1.6-2-3.4-1.4-2.4 0zm0 0c1.6-2 3.4-1.4 2.4 0z" fill="#d9442b"/>`,
  cone: () => `${hook}<path d="M0-5c-3 0-4.4 2.6-4.4 5.6 0 3 2.2 6 4.4 6.4 2.2-.4 4.4-3.4 4.4-6.4C4.4-2.4 3-5 0-5z" fill="#7a4a26"/><path d="M-3.6-1.6l2 1.4 1.6-1.4 1.6 1.4 2-1.4M-3.8 1.8l1.8 1.4L0 1.8l2 1.4 1.8-1.4M-2.6 4.6 0 5.8l2.6-1.2" stroke="#c99a5e" stroke-width=".8" fill="none"/>`,
  flake: () => `${hook}<g stroke="#f4f1e8" stroke-width="1.1" stroke-linecap="round">${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0-5.6v11.2M-1.6-4l1.6 1.4 1.6-1.4M-1.6 4l1.6-1.4 1.6 1.4"/></g>`).join('')}</g>`,
  book: () => `${hook}<path d="M0-3.2C-1.8-4.6-4-4.8-5.6-4.2v8.4C-4 3.6-1.8 3.8 0 5.2c1.8-1.4 4-1.6 5.6-1V-4.2C4-4.8 1.8-4.6 0-3.2z" fill="#f4eedf"/><path d="M0-3.2v8.4" stroke="#b9ab8c" stroke-width=".6"/><path d="M-5.6 4.2C-4 3.6-1.8 3.8 0 5.2c1.8-1.4 4-1.6 5.6-1" stroke="#d9442b" stroke-width="1.2" fill="none"/><path d="M-4-1.8h2.6M-4 0h2.6M1.4-1.8H4M1.4 0H4" stroke="#b9ab8c" stroke-width=".5"/>`,
  bulb: () => `${hook}<rect x="-1.8" y="-6.4" width="3.6" height="2.8" rx=".5" fill="url(#brass)"/><path d="M0-3.6c-3 .4-4.6 3-4 6 .6 3 2.6 4.4 4 4.4s3.4-1.4 4-4.4c.6-3-1-5.6-4-6z" fill="#ffe7a1" opacity=".95"/><path d="M-1.2 4.6V1.6l1.2-1 1.2 1v3" stroke="#c99a36" stroke-width=".6" fill="none"/>`,
  heart: () => `${hook}<path d="M0 5.8C-6-.6-5.4-5.6-2.4-5.6-1.1-5.6-.4-4.8 0-4c.4-.8 1.1-1.6 2.4-1.6 3 0 3.6 5-2.4 11.4z" fill="url(#ball-red)"/>`,
  icicle: () => `${hook}<path d="M-2.6-5.4h5.2L0 9z" fill="#eaf2f4" opacity=".95"/><path d="M-.8-4.6.2 6" stroke="#fff" stroke-width=".7"/>`,
};

/** Adorno de cada etiqueta de chispa. */
const BY_TAG: Record<SparkTag, Kind> = { leer: 'book', escuchar: 'bell', pensar: 'bulb', pausar: 'flake' };
/** Sin etiqueta: una secuencia variada que no repite seguido. */
const CYCLE: Kind[] = ['ball', 'bell', 'cane', 'star', 'gift', 'bow', 'ball', 'cone', 'heart', 'flake', 'ball', 'icicle', 'gift', 'cane', 'star', 'bell', 'ball', 'bow', 'heart', 'cone', 'flake'];

function kindOf(day: number, slot: number): Kind {
  const tag = DAYS[day - 1]?.tag;
  return tag ? BY_TAG[tag] : CYCLE[slot % CYCLE.length];
}

function dayToSpot(day: number) {
  let i = 0;
  for (let d = 1; d < day; d++) if (!GARLAND_DAYS.includes(d) && d !== CONFIG.totalDays) i++;
  return i;
}

/** Luces de una guirnalda a lo largo de una curva cuadrática. */
function lights(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number) {
  let s = `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#8d6a22" stroke-width=".8" opacity=".7"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    s += `<circle class="light" cx="${x.toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="2.1" fill="#ffe7a1" style="animation-delay:${(i * 0.37) % 2}s"/>`;
  }
  return s;
}

export function treeSvg(days: Set<number>, fresh: Set<number> = new Set()) {
  const pop = (d: number) => (fresh.has(d) ? ' pop' : '');
  const lit = days.has(CONFIG.totalDays);

  const tiers = [...TIERS]
    .reverse()
    .map((t) => `<g filter="url(#t-shadow)"><path d="${tierPath(t)}" fill="url(#t-green)"/><path d="${needles(t)}" stroke="#7fbf7c" stroke-width="1.1" stroke-linecap="round" opacity=".5"/><path d="${tierPath(t)}" fill="url(#t-shade)"/></g>`)
    .join('');

  const balls = Array.from({ length: CONFIG.totalDays }, (_, k) => k + 1)
    .filter((d) => days.has(d) && !GARLAND_DAYS.includes(d) && d !== CONFIG.totalDays)
    .map((d) => {
      const slot = dayToSpot(d);
      const [x, y] = SPOTS[slot % SPOTS.length];
      const kind = kindOf(d, slot);
      return `<g class="ball${pop(d)}" style="transform-origin:${x.toFixed(1)}px ${(y - 8).toFixed(1)}px"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.22)">${ORN[kind](d)}</g></g>`;
    })
    .join('');

  const garlands =
    (days.has(8) ? `<g class="garland${pop(8)}">${lights(80, 140, CX, 166, 160, 138, 11)}</g>` : '') +
    (days.has(16) ? `<g class="garland${pop(16)}">${lights(56, 212, CX, 248, 186, 208, 15)}</g>` : '');

  const starPath = 'M120 14l4.6 9.6 10.6 1.4-7.7 7.4 1.9 10.5L120 37.9l-9.4 5 1.9-10.5-7.7-7.4 10.6-1.4z';
  const star = lit
    ? `<g class="tree-star on${pop(CONFIG.totalDays)}" style="transform-origin:120px 28px">
        <g class="tree-rays" stroke="#e8c46a" stroke-width="1.2" stroke-linecap="round"><path d="M120 0v7M98 12l5 4M142 12l-5 4M94 30h7M139 30h7"/></g>
        <path d="${starPath}" fill="url(#brass)" stroke="#8d6a22" stroke-width=".8" stroke-linejoin="round"/></g>`
    : `<path class="tree-star" d="${starPath}" fill="none" stroke="#b88d34" stroke-width="1.1" stroke-dasharray="2 2.2" stroke-linejoin="round"/>`;

  return `<svg viewBox="0 0 240 300" class="tree-svg${lit ? ' lit' : ''}" aria-hidden="true">
    <defs>
      <linearGradient id="t-green" x1="0" x2="1"><stop offset="0" stop-color="#3f8f50"/><stop offset=".5" stop-color="#2c6f3d"/><stop offset="1" stop-color="#1b4a29"/></linearGradient>
      <linearGradient id="t-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a17" stop-opacity=".35"/><stop offset=".45" stop-color="#0d2a17" stop-opacity="0"/></linearGradient>
      <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc98"/><stop offset=".55" stop-color="#c99a36"/><stop offset="1" stop-color="#8f6618"/></linearGradient>
      <linearGradient id="pot" x1="0" x2="1"><stop offset="0" stop-color="#e7c77c"/><stop offset=".45" stop-color="#c99a36"/><stop offset="1" stop-color="#7f5c18"/></linearGradient>
      <radialGradient id="ball-red" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ff8a6e"/><stop offset=".45" stop-color="#d9442b"/><stop offset="1" stop-color="#8e2414"/></radialGradient>
      <radialGradient id="ball-brass" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fff0c2"/><stop offset=".45" stop-color="#d1a445"/><stop offset="1" stop-color="#7f5c18"/></radialGradient>
      <radialGradient id="ball-cream" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#efe6d2"/><stop offset="1" stop-color="#b9ab8c"/></radialGradient>
      <filter id="t-shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#0b2414" flood-opacity=".35"/></filter>
    </defs>
    <ellipse cx="120" cy="290" rx="44" ry="4" fill="#00000022"/>
    <rect x="114" y="252" width="12" height="16" fill="#5a3a22"/>
    ${tiers}
    <path d="M100 266h40l-4.5 24h-31z" fill="url(#pot)"/>
    <rect x="97" y="262" width="46" height="6" rx="1.5" fill="url(#brass)"/>
    ${garlands}
    ${balls}
    ${star}
  </svg>`;
}
