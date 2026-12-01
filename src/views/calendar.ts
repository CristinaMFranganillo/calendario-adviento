import { asset, CONFIG } from '../config';
import { DAYS } from '../data/days';
import { ART, tileSrc } from '../data/tiles';
import { currentDay, isUnlocked, longDate } from '../lib/dates';
import { $, esc, icon, reducedMotion } from '../lib/dom';
import { progress } from '../lib/progress';
import { treeSvg } from '../components/tree';
import { toast } from '../components/toast';
import { bindCord, cordHtml, roomHtml } from '../components/cord';
import { getMode } from '../lib/mode';

/** Adornos ya pintados en el árbol, para animar solo los nuevos al volver de un cajón. */
let shownOnTree: Set<number> | null = null;

export function renderCalendar(root: HTMLElement) {
  const full = getMode() === 'completo';
  const today = full ? 0 : currentDay();
  const seen = new Set(DAYS.map((d) => d.day).filter((d) => progress.get(d).seen));
  // En el modo completo el árbol ya está terminado: todos los adornos y la estrella encendida
  const onTree = full ? new Set(DAYS.map((d) => d.day)) : seen;
  const fresh = !full && shownOnTree ? new Set([...seen].filter((d) => !shownOnTree!.has(d))) : new Set<number>();
  if (!full) shownOnTree = seen;
  const complete = onTree.has(CONFIG.totalDays);

  const drawers = DAYS.map((d) => {
    const open = isUnlocked(d.day);
    const p = progress.get(d.day);
    const isToday = d.day === today;
    const cls = ['door', open ? 'open' : 'locked', isToday ? 'today' : '', p.seen ? 'seen' : ''].join(' ');
    const label = open
      ? `Día ${d.day}${d.title ? `: ${d.title}` : ''}${p.seen ? ', ya abierto' : ''}`
      : `Día ${d.day}, se abre el ${longDate(d.day)}`;
    const art = ART[d.day];
    // Cajón: hueco oscuro detrás (slot) + frente de papel con la ilustración a sangre y el tirador
    return `<button class="${cls}" data-day="${d.day}" aria-label="${esc(label)}">
      <span class="slot" aria-hidden="true"></span>
      <span class="front">
        <img class="art" src="${asset(tileSrc(d.day))}" alt="" draggable="false"
          style="--w:${art.w}%;--l:${art.l}%;--t:${art.t}%;--r:${art.r}deg">
        <span class="pull" aria-hidden="true"></span>
        ${p.seen ? `<span class="door-star" title="Adorno colgado en el árbol">${icon.star}</span>` : ''}
        ${isToday && !p.seen ? '<span class="door-tag">Hoy</span>' : ''}
      </span>
    </button>`;
  }).join('');

  const intro =
    full ? 'Los 24 cajones abiertos y el árbol terminado. Recórrelos en el orden que quieras.'
    : today < 1 ? `Empieza el ${longDate(1)}. Ese día se abre el primer cajón.`
    : complete ? 'Las 24 chispas ya están en el árbol y la estrella brilla. Feliz Navidad.'
    : 'Cada cajón guarda una frase, un libro o una charla que cambió mi forma de ver el diseño. Al abrirlo, se cuelga en el árbol.';
  const pct = Math.round((seen.size / CONFIG.totalDays) * 100);

  root.innerHTML = `
  <main class="cal">
    <header class="hero${complete ? ' lit' : ''}">
      ${roomHtml()}
      ${cordHtml()}
      <nav class="wrap view-nav" aria-label="Vista">
        <a class="view-back" href="#inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Portada</a>
        <span class="view-seg">
          <a href="#dia-a-dia"${full ? '' : ' aria-current="page"'}>Día a día</a>
          <a href="#completo"${full ? ' aria-current="page"' : ''}>Completo</a>
        </span>
      </nav>
      <div class="wrap hero-in">
        <div class="hero-copy">
          <h1 class="hero-title">Una chispa cada día</h1>
          <p class="hero-intro">${esc(intro)}</p>
          <div class="hero-progress">
            <span class="hero-count"><b>${seen.size}</b> de ${CONFIG.totalDays} ${full ? 'chispas leídas' : 'chispas en el árbol'}</span>
            <span class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${CONFIG.totalDays}" aria-valuenow="${seen.size}" aria-label="Adornos en el árbol"><i style="width:${pct}%"></i></span>
          </div>
        </div>
        <figure class="hero-tree" aria-label="Tu árbol: ${onTree.size} de ${CONFIG.totalDays} chispas" role="img">
          ${treeSvg(onTree, fresh)}
        </figure>
      </div>
    </header>

    <section class="wrap cabinet-wrap" aria-label="Los cajones">
      <div class="cabinet">
        <div class="cabinet-top" aria-hidden="true"></div>
        <div class="doors">${drawers}</div>
      </div>
      <div class="feet" aria-hidden="true"><i></i><i></i></div>
    </section>

    <footer class="wrap foot">
      <p>Hecho por <a href="https://www.linkedin.com/in/cristina-mart%C3%ADnez-franganillo/" target="_blank" rel="noopener">Cristina Martínez Franganillo</a></p>
    </footer>
  </main>`;

  bindCord(root);

  $('.doors', root).addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.door');
    if (!btn) return;
    const day = Number(btn.dataset.day);
    if (!isUnlocked(day)) return toast(`Este cajón se abre el ${longDate(day)}.`);
    if (DAYS[day - 1].content.kind === 'pendiente') return toast(`El contenido del día ${day} está en camino.`);
    btn.classList.add('pulling');
    setTimeout(() => (location.hash = `dia-${day}`), reducedMotion() ? 0 : 260);
  });

  // Al volver de un cajón con un adorno nuevo, deja ver el árbol un momento
  if (fresh.size && !reducedMotion()) {
    root.querySelector('.hero-tree')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}
