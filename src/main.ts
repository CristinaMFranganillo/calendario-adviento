import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/calendar.css';
import './styles/entrance.css';
import './styles/day.css';
import { renderCalendar } from './views/calendar';
import { renderEntrance } from './views/entrance';
import { openDay } from './views/day';
import { isUnlocked } from './lib/dates';
import { DAYS } from './data/days';
import { CONFIG } from './config';
import { applyLight } from './lib/light';
import { getMode, modeHash, setMode, type Mode } from './lib/mode';
import { reducedMotion } from './lib/dom';
import { finaleDue, finalePending, showFinale } from './components/finale';

applyLight();
// Si la página se queda abierta, cambia sola al pasar de día a noche
setInterval(() => applyLight(), 10 * 60_000);

const app = document.getElementById('app')!;
let dayOpen = false;
/** Lo que hay pintado ahora: la portada o el calendario en uno de sus dos modos. */
let shown: 'entrada' | Mode | null = null;

const setHash = (h: string) => history.replaceState(null, '', location.pathname + location.search + (h ? `#${h}` : ''));

/** Cambia de pantalla con un fundido (View Transitions donde exista). */
function paint(next: 'entrada' | Mode) {
  if (shown === next) return;
  const first = shown === null;
  const draw = () => {
    if (next === 'entrada') renderEntrance(app);
    else renderCalendar(app);
    shown = next;
    if (!first) window.scrollTo(0, 0);
  };
  const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
  if (!first && vt && !reducedMotion()) {
    document.documentElement.dataset.going = next === 'entrada' ? 'out' : 'in';
    vt.call(document, draw);
  } else draw();
}

/**
 * Rutas:
 *  «» o «#inicio»  → portada
 *  «#dia-a-dia»     → calendario, cada cajón en su fecha
 *  «#completo»      → calendario con todo abierto
 *  «#dia-N»         → cajón N abierto sobre el calendario (en el modo elegido)
 */
function route() {
  const h = location.hash.slice(1);

  if (!h || h === 'inicio') {
    if (dayOpen) return document.querySelector<HTMLElement>('.day-layer [data-close]')?.click();
    return paint('entrada');
  }
  if (h === 'dia-a-dia' || h === 'completo') setMode(h === 'completo' ? 'completo' : 'diario');

  const m = h.match(/^dia-(\d{1,2})$/);
  const day = m ? Number(m[1]) : 0;
  const valid = day >= 1 && day <= CONFIG.totalDays && isUnlocked(day) && DAYS[day - 1].content.kind !== 'pendiente';

  if (!m && h !== 'dia-a-dia' && h !== 'completo') return setHash(''), paint('entrada');
  paint(getMode());
  if (m && !valid) setHash(modeHash());

  if (valid && !dayOpen) {
    dayOpen = true;
    openDay(day, () => {
      dayOpen = false;
      if (/^#dia-\d/.test(location.hash)) setHash(modeHash());
      if (!location.hash) return paint('entrada');
      renderCalendar(app);
      app.querySelector<HTMLElement>(`.door[data-day="${day}"]`)?.focus();
      // Último cajón: deja ver cómo se enciende la estrella y después la tarjeta de Navidad
      if (day === CONFIG.totalDays && finalePending()) setTimeout(showFinale, reducedMotion() ? 0 : 1600);
    });
  } else if (!valid && dayOpen) {
    // Botón «atrás» del navegador con la puerta abierta
    document.querySelector<HTMLElement>('.day-layer [data-close]')?.click();
  }
}

window.addEventListener('hashchange', route);
route();
// A partir del 25 (o con ?final en la URL), la tarjeta de Navidad al entrar
if (finaleDue()) setTimeout(showFinale, 900);
