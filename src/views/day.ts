import { asset } from '../config';
import { DAYS } from '../data/days';
import { longDate } from '../lib/dates';
import { esc, icon, reducedMotion } from '../lib/dom';
import { HEAD_FIT, tileSrc } from '../data/tiles';
import { progress } from '../lib/progress';
import { Day, DayContent } from '../types';

/**
 * Vista de una puerta abierta: hoja inferior en móvil, ventana centrada en tablet y escritorio.
 * El contenido lo pinta el renderizador de su tipo (RENDERERS).
 */
type Renderer<K extends DayContent['kind']> = (content: Extract<DayContent, { kind: K }>, day: Day) => string;

const RENDERERS: { [K in DayContent['kind']]: Renderer<K> } = {
  pendiente: () => '<p class="day-text">Contenido en camino.</p>',
  texto: (c) => `
    ${c.image ? `<img class="day-img" src="${esc(asset(c.image))}" alt="${esc(c.imageAlt || '')}">` : ''}
    <p class="day-text">${esc(c.body)}</p>
    ${c.link ? `<a class="day-link" href="${esc(c.link.url)}" target="_blank" rel="noopener">${esc(c.link.label)}</a>` : ''}`,
  chispa: (c) => `
    ${c.quote ? `<blockquote class="spark-quote"><p>${esc(c.quote)}</p></blockquote>` : ''}
    ${c.author ? `<p class="spark-source"><b>${esc(c.author)}</b>, ${esc(c.work)}</p>` : ''}
    <p class="day-text">${esc(c.body)}</p>
    ${c.link ? `<a class="day-link" href="${esc(c.link.url)}" target="_blank" rel="noopener">${esc(c.link.label)}</a>` : ''}`,
};

const TAGS = { leer: 'Para leer', escuchar: 'Para escuchar', pensar: 'Para pensar', pausar: 'Para pausar' } as const;
/** Icono de línea de cada etiqueta (libro, auriculares, bombilla, taza). */
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TAG_ICON = {
  leer: ico('<path d="M12 6.5C10 5 7 4.6 4 5.2v13c3-.6 6-.2 8 1.3 2-1.5 5-1.9 8-1.3v-13c-3-.6-6-.2-8 1.3zM12 6.5v13"/>'),
  escuchar: ico('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6" rx="1.5"/><rect x="16" y="14" width="4.5" height="6" rx="1.5"/>'),
  pensar: ico('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
  pausar: ico('<path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M11.5 3.5c0 1.5 1 1.5 1 3"/>'),
} as const;

function renderContent(day: Day) {
  const render = RENDERERS[day.content.kind] as Renderer<typeof day.content.kind>;
  return render(day.content as never, day);
}

export function openDay(dayNumber: number, onClose: () => void) {
  const day = DAYS[dayNumber - 1];
  progress.update(dayNumber, { seen: true });
  const opener = document.activeElement as HTMLElement | null;

  const layer = document.createElement('div');
  layer.className = 'day-layer';
  layer.innerHTML = `
    <div class="day-backdrop" data-close></div>
    <section class="day-sheet" role="dialog" aria-modal="true" aria-labelledby="day-title">
      <div class="day-art day-art--${day.tag || 'none'}">
        <div class="day-meta">
          <span class="day-line">
            ${day.tag ? `<span class="spark-tag">${TAG_ICON[day.tag]}${TAGS[day.tag]}</span>` : ''}
            <span class="day-date">${longDate(day.day)}</span>
          </span>
        </div>
        <span class="day-ill${HEAD_FIT[day.day] ? ` fit-${HEAD_FIT[day.day]}` : ''}"><img src="${asset(tileSrc(day.day))}" alt=""></span>
      </div>
      <button class="icon-btn day-close" data-close aria-label="Cerrar">${icon.close}</button>
      <div class="day-scroll">
      <header class="day-head">
        <h2 id="day-title">${esc(day.title || `Día ${day.day}`)}</h2>
      </header>
      <div class="day-body">${renderContent(day)}</div>
      </div>
      <footer class="day-foot">
        <p class="day-ok">${icon.star} Esta chispa ya cuelga en tu árbol.</p>
        <button class="btn" data-close>Volver al calendario</button>
      </footer>
    </section>`;
  document.body.appendChild(layer);
  document.body.classList.add('no-scroll');
  const sheetEl = layer.querySelector<HTMLElement>('.day-sheet')!;
  const doorBtn = document.querySelector<HTMLElement>(`.door[data-day="${dayNumber}"]`);
  const animated = !!doorBtn && !reducedMotion();
  let foldTarget: HTMLElement | null = null;

  if (animated) {
    unfoldFromDrawer(doorBtn!, layer, sheetEl, dayNumber).then((r) => (foldTarget = r));
  } else {
    requestAnimationFrame(() => layer.classList.add('in'));
  }

  const sheet = layer.querySelector<HTMLElement>('.day-sheet')!;
  const focusables = () => Array.from(sheet.querySelectorAll<HTMLElement>('button, a[href]'));

  let closing = false;
  async function close() {
    if (closing) return;
    closing = true;
    document.removeEventListener('keydown', onKey);
    layer.classList.remove('in');
    if (animated && foldTarget && foldTarget.isConnected) await foldIntoDrawer(sheetEl, foldTarget);
    else await wait(220);
    layer.remove();
    document.body.classList.remove('no-scroll');
    onClose();
    opener?.focus?.();
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', onKey);

  layer.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));

  layer.querySelector<HTMLElement>('.day-close')?.focus({ preventScroll: true });
}

/* ─── Animación: la hoja sale del cajón y se despliega ──────────────────
   1. Subida: una hoja con la lámina asoma desde el hueco del cajón (detrás del frente)
      y sube acelerando.
   2. Despliegue: sin pausa, la hoja vuela hasta su sitio y se abre (rotateX) frenando
      suavemente. Acelerar y luego frenar se percibe como un único movimiento.
   La página crece con escala uniforme y se recorta con clip-path, así el texto no se
   deforma. Encima viaja la hoja original, que se funde al principio del despliegue. */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const RISE_MS = 280;
const UNFOLD_MS = 600;
const EASE_ACCEL = 'cubic-bezier(.5, 0, 1, 1)';    // sale del cajón cogiendo velocidad
const EASE_DECEL = 'cubic-bezier(0, 0, .2, 1)';    // llega a su sitio frenando
const RISE_FROM = 'translateY(58%) scale(.9)';
const RISE_TO = 'translateY(-92%) scale(1.06)';
const TILT = 'perspective(900px) rotateX(-32deg)';

const frontOf = (door: HTMLElement) => door.querySelector<HTMLElement>('.front') || door;

function makePaper(door: HTMLElement, day: number) {
  const paper = document.createElement('span');
  paper.className = 'paper';
  paper.innerHTML = `<span class="paper-fold"></span><img src="${asset(tileSrc(day))}" alt="">`;
  door.insertBefore(paper, frontOf(door));
  return paper;
}

/** Transformación que lleva la página (ya en su sitio) hasta el rectángulo de la hoja. */
function toPaper(sheet: HTMLElement, pr: DOMRect) {
  const to = sheet.getBoundingClientRect();
  const s = pr.width / to.width;
  return {
    s,
    transform: `translate(${pr.left - to.left}px, ${pr.top - to.top}px) scale(${s}) ${TILT}`,
    clip: `inset(0 0 ${Math.max(0, to.height - pr.height / s)}px 0 round ${4 / s}px)`,
  };
}

/** Copia de la hoja que viaja encima de la página (compensando su escala) para fundirse con ella. */
function paperGhost(paper: HTMLElement, sheet: HTMLElement, pr: DOMRect, s: number) {
  const g = paper.cloneNode(true) as HTMLElement;
  g.classList.add('morph-ghost');
  g.style.width = `${pr.width}px`;
  g.style.height = `${pr.height}px`;
  g.style.padding = `${pr.width * 0.12}px`;
  g.style.transform = `scale(${1 / s})`;
  sheet.appendChild(g);
  return g;
}

const contentParts = (sheet: HTMLElement) =>
  (Array.from(sheet.children) as HTMLElement[]).filter((el) => !el.classList.contains('morph-ghost'));

async function unfoldFromDrawer(doorBtn: HTMLElement, layer: HTMLElement, sheet: HTMLElement, day: number) {
  // 1. La hoja asoma del cajón y sube
  layer.classList.add('rising', 'in');
  doorBtn.classList.add('lifting');
  const paper = makePaper(doorBtn, day);
  await paper.animate([{ transform: RISE_FROM }, { transform: RISE_TO }], { duration: RISE_MS, easing: EASE_ACCEL, fill: 'forwards' }).finished;

  // 2. En el mismo fotograma, la página toma el relevo desde la hoja y se despliega
  const pr = paper.getBoundingClientRect();
  layer.classList.replace('rising', 'morphing');
  const m = toPaper(sheet, pr);
  const ghost = paperGhost(paper, sheet, pr, m.s);
  paper.remove();

  const anims = [
    sheet.animate(
      [
        { transform: m.transform, clipPath: m.clip },
        { transform: 'none', clipPath: 'inset(0 0 0 0 round var(--sheet-r, 22px))' },
      ],
      { duration: UNFOLD_MS, easing: EASE_DECEL },
    ),
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: UNFOLD_MS * 0.35, easing: 'linear', fill: 'forwards' }),
    ...contentParts(sheet).map((el) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: UNFOLD_MS * 0.5, delay: UNFOLD_MS * 0.3, easing: 'ease-out', fill: 'backwards' }),
    ),
  ];
  await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
  ghost.remove();
  layer.classList.remove('morphing');
  return doorBtn;
}

/** Al cerrar: la página se pliega en hoja y la hoja vuelve a meterse en el cajón. */
async function foldIntoDrawer(sheet: HTMLElement, doorBtn: HTMLElement) {
  const layer = sheet.closest<HTMLElement>('.day-layer')!;
  layer.classList.add('morphing');
  doorBtn.classList.add('lifting');
  const day = Number(doorBtn.dataset.day);
  const paper = makePaper(doorBtn, day);
  paper.style.transform = RISE_TO;
  const pr = paper.getBoundingClientRect();
  paper.style.visibility = 'hidden';
  const m = toPaper(sheet, pr);
  const ghost = paperGhost(paper, sheet, pr, m.s);
  const FOLD_MS = 380;
  const anims = [
    sheet.animate(
      [
        { transform: 'none', clipPath: 'inset(0 0 0 0 round var(--sheet-r, 22px))' },
        { transform: m.transform, clipPath: m.clip },
      ],
      { duration: FOLD_MS, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' },
    ),
    ...contentParts(sheet).map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FOLD_MS * 0.4, easing: 'ease-in', fill: 'forwards' })),
    ghost.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FOLD_MS * 0.35, delay: FOLD_MS * 0.65, easing: 'linear', fill: 'both' }),
  ];
  await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
  // La hoja baja y se guarda en el cajón
  sheet.style.visibility = 'hidden';
  paper.style.visibility = '';
  await paper.animate([{ transform: RISE_TO }, { transform: RISE_FROM }], { duration: 260, easing: EASE_DECEL, fill: 'forwards' }).finished;
  paper.remove();
  doorBtn.classList.remove('lifting', 'pulling');
}
