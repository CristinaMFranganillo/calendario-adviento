import { asset } from '../config';
import { DAYS } from '../data/days';
import { longDate } from '../lib/dates';
import { esc, icon, reducedMotion } from '../lib/dom';
import { tileSrc } from '../data/tiles';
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
        <img src="${asset(tileSrc(day.day))}" alt="">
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
  let foldTarget: DOMRect | null = null;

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
    if (animated && foldTarget) await foldIntoDrawer(sheetEl, foldTarget);
    else await wait(200);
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

/* ─── Animación: la página sale del cajón y se despliega ──────────── */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const EASE = 'cubic-bezier(.2,.8,.2,1)';

/**
 * 1. Una hoja doblada asoma desde el hueco del cajón (detrás del frente) y sube.
 * 2. La hoja se convierte en la página: viaja a su sitio mientras se despliega (rotateX).
 * 3. El contenido aparece cuando la página ya está abierta.
 * Devuelve el rectángulo de la hoja, para volver a guardarla al cerrar.
 */
async function unfoldFromDrawer(doorBtn: HTMLElement, layer: HTMLElement, sheet: HTMLElement, day: number) {
  // El dibujo viaja con la hoja; el resto del contenido aparece al final
  const parts = (Array.from(sheet.children) as HTMLElement[]).filter((el) => !el.classList.contains('day-art') && !el.classList.contains('day-close'));
  parts.forEach((el) => (el.style.opacity = '0'));
  sheet.style.opacity = '0';

  // 1. Hoja doblada dentro del cajón
  doorBtn.classList.add('lifting');
  const paper = document.createElement('span');
  paper.className = 'paper';
  paper.innerHTML = `<span class="paper-fold"></span><img src="${asset(tileSrc(day))}" alt="">`;
  doorBtn.insertBefore(paper, doorBtn.querySelector('.front'));
  await paper.animate(
    [
      { transform: 'translateY(55%) scale(.9)', opacity: 1 },
      { transform: 'translateY(-30%) scale(1)', offset: 0.6 },
      { transform: 'translateY(-88%) scale(1.08)', opacity: 1 },
    ],
    { duration: 520, easing: EASE, fill: 'forwards' },
  ).finished;

  // 2. De hoja a página: FLIP desde la hoja hasta su sitio, desplegándose
  const from = paper.getBoundingClientRect();
  const to = sheet.getBoundingClientRect();
  paper.remove();
  doorBtn.classList.remove('lifting');
  layer.classList.add('in');
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  const sx = from.width / to.width;
  const sy = from.height / to.height;
  sheet.style.transformOrigin = 'top left';
  sheet.style.opacity = '1';
  await sheet.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) perspective(700px) rotateX(-55deg)`, borderRadius: '6px' },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) scale(${0.55 + sx * 0.45}, ${0.55 + sy * 0.45}) perspective(900px) rotateX(-18deg)`, offset: 0.55 },
      { transform: 'none' },
    ],
    { duration: 700, easing: EASE },
  ).finished;

  // 3. Aparece el contenido
  parts.forEach((el, i) =>
    el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 60, easing: 'ease-out', fill: 'forwards' }),
  );
  return from;
}

/** Al cerrar: la página se pliega y vuelve al cajón. */
async function foldIntoDrawer(sheet: HTMLElement, target: DOMRect) {
  const to = sheet.getBoundingClientRect();
  const dx = target.left - to.left;
  const dy = target.top - to.top;
  sheet.style.transformOrigin = 'top left';
  await sheet.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx}px, ${dy + target.height * 0.9}px) scale(${target.width / to.width}, ${target.height / to.height}) perspective(700px) rotateX(-60deg)`, opacity: 0 },
    ],
    { duration: 420, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' },
  ).finished;
}
