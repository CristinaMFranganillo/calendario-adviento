import { asset, CONFIG } from '../config';
import { DAYS } from '../data/days';
import { ART, tileSrc } from '../data/tiles';
import { currentDay, longDate } from '../lib/dates';
import { progress } from '../lib/progress';
import { treeSvg } from '../components/tree';
import { bindCord, cordHtml, roomHtml } from '../components/cord';

/**
 * Portada: dos maneras de entrar. Cada opción es una miniatura de lo que hay dentro
 * (el árbol sobre el mueble de cajones), así se ve a dónde lleva antes de pulsar.
 */
type DrawerState = 'open' | 'today' | 'locked';

function miniDrawer(day: number, state: DrawerState, seen: boolean) {
  const art = ART[day];
  return `<span class="mini-door ${state}">
    <img src="${asset(tileSrc(day))}" alt="" draggable="false" style="--w:${art.w}%;--l:${art.l}%;--t:${art.t}%;--r:${art.r}deg">
    <i class="mini-pull"></i>
    ${state === 'today' ? '<b class="mini-tag">Hoy</b>' : ''}
    ${seen && state !== 'today' ? '<b class="mini-star"></b>' : ''}
  </span>`;
}

function scene(tree: Set<number>, drawers: string, lit: boolean) {
  return `<span class="gate-scene${lit ? ' lit' : ''}" aria-hidden="true">
    <span class="gate-light"></span>
    <span class="mini-tree">${treeSvg(tree)}</span>
    <span class="mini-cab"><i class="mini-top"></i><span class="mini-doors">${drawers}</span></span>
  </span>`;
}

const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function renderEntrance(root: HTMLElement) {
  const total = CONFIG.totalDays;
  const all = DAYS.map((d) => d.day);
  const seen = new Set(all.filter((d) => progress.get(d, 'diario').seen));
  const today = currentDay();
  const t = Math.min(Math.max(today, 1), total);

  // Día a día: la fila de ocho cajones donde cae hoy; los anteriores abiertos, los siguientes cerrados
  const from = Math.floor((t - 1) / 8) * 8 + 1;
  const dailyDoors = Array.from({ length: 8 }, (_, i) => from + i)
    .map((d) => miniDrawer(d, today > total || d < today ? 'open' : d === today ? 'today' : 'locked', seen.has(d)))
    .join('');
  // Completo: los últimos ocho, todos abiertos, bajo el árbol terminado
  const fullDoors = all.slice(-8).map((d) => miniDrawer(d, 'open', false)).join('');

  const dailyDesc =
    today < 1 ? `Empieza el ${longDate(1)}. Cada mañana se abre un cajón nuevo y tu árbol se va adornando.`
    : today > total ? 'El calendario ya terminó. Vuelve a los cajones que abriste y a tu árbol.'
    : `Hoy se abre el cajón ${today}. Cada chispa cuelga un adorno en tu árbol.`;
  const dailyCta = 'Ver mi calendario';

  root.innerHTML = `
  <main class="entry">
    ${roomHtml()}
    ${cordHtml()}
    <div class="wrap entry-in">
      <header class="entry-head">
        <p class="entry-eyebrow">Calendario de Adviento · ${CONFIG.year}</p>
        <h1 class="entry-title">Una chispa cada día</h1>
        <p class="entry-lead">Veinticuatro cajones con frases, libros y charlas que cambiaron mi forma de ver el diseño.</p>
      </header>

      <section class="choose" aria-labelledby="choose-title">
      <h2 class="choose-title" id="choose-title">Elige cómo verlo</h2>
      <nav class="gates" aria-label="Elige cómo verlo">
        <a class="gate gate--daily" href="#dia-a-dia">
          ${scene(seen, dailyDoors, seen.has(total))}
          <span class="gate-copy">
            <span class="gate-kicker">Un cajón cada mañana</span>
            <span class="gate-name">Día a día</span>
            <span class="gate-desc">${dailyDesc}</span>
            <span class="gate-cta">${dailyCta}${arrow}</span>
          </span>
          <svg class="gate-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
        <a class="gate gate--full" href="#completo">
          ${scene(new Set(all), fullDoors, true)}
          <span class="gate-copy">
            <span class="gate-kicker">Las 24 de una vez</span>
            <span class="gate-name">Completo</span>
            <span class="gate-desc">Los 24 cajones abiertos y el árbol terminado.</span>
            <span class="gate-cta">Verlo entero${arrow}</span>
          </span>
          <svg class="gate-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
      </nav>
      </section>
    </div>
    <footer class="wrap foot">
      <p>Hecho por <a href="https://www.linkedin.com/in/cristina-mart%C3%ADnez-franganillo/" target="_blank" rel="noopener">Cristina Martínez Franganillo</a></p>
    </footer>
  </main>`;

  bindCord(root);
}
