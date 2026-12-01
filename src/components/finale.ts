import { CONFIG } from '../config';
import { DAYS } from '../data/days';
import { progress } from '../lib/progress';
import { currentDay } from '../lib/dates';
import { toast } from './toast';

/**
 * Final del calendario: cuando se enciende la estrella (al cerrar el cajón 24)
 * o la primera visita a partir del 25, una tarjeta de Navidad. Sale una sola vez;
 * con ?final en la URL se fuerza para revisarla.
 */
const KEY = `${CONFIG.storageKey}-final`;

const alreadyShown = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const markShown = () => { try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } };
export const forcedFinale = () => new URLSearchParams(location.search).has('final');

/** ¿Toca mostrarla al entrar? Solo pasada Nochebuena y si aún no se vio. */
export const finaleDue = () => forcedFinale() || (currentDay() > CONFIG.totalDays && !alreadyShown());
export const finalePending = () => forcedFinale() || !alreadyShown();

const STAR = 'M60 12l11.5 24 26.5 3.5-19.3 18.5 4.8 26.2L60 71.6 36.5 84.2l4.8-26.2L22 39.5l26.5-3.5z';

export function showFinale() {
  if (document.querySelector('.finale')) return;
  markShown();
  const opened = DAYS.filter((d) => progress.get(d.day, 'diario').seen).length;
  const left = CONFIG.totalDays - opened;
  const christmas = currentDay() > CONFIG.totalDays;

  const dlg = document.createElement('dialog');
  dlg.className = 'finale';
  dlg.setAttribute('aria-labelledby', 'finale-title');
  dlg.innerHTML = `
    <div class="finale-sky" aria-hidden="true">
      <span class="finale-sparks">${'<i></i>'.repeat(14)}</span>
      <svg class="finale-star" viewBox="0 0 120 100">
        <defs>
          <linearGradient id="fin-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7ae"/><stop offset=".45" stop-color="#e0b24a"/><stop offset="1" stop-color="#9a7428"/></linearGradient>
        </defs>
        <g class="finale-rays" stroke="#f1cf7a" stroke-width="2" stroke-linecap="round">
          <path d="M60 0v6M24 14l5 5M96 14l-5 5M8 44h8M104 44h8M28 86l5-5M92 86l-5-5"/>
        </g>
        <path d="${STAR}" fill="url(#fin-brass)" stroke="#8d6a22" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="finale-body">
      <p class="finale-kicker">${christmas ? '25 de diciembre' : 'La estrella ya brilla'}</p>
      <h2 class="finale-title" id="finale-title">Feliz Navidad</h2>
      <p>Veinticuatro días, veinticuatro chispas y un árbol que has ido encendiendo tú, cajón a cajón. Gracias por hacerme un hueco cada mañana.</p>
      <p>Te deseo unas fiestas tranquilas, con tiempo para las personas que quieres y para alguna de estas ideas. Nos vemos el año que viene.</p>
      ${left > 0 ? `<p class="finale-note">Te ${left === 1 ? 'queda 1 cajón' : `quedan ${left} cajones`} sin abrir. Siguen aquí, sin prisa.</p>` : ''}
      <p class="finale-sign">Cristina</p>
      <div class="finale-actions">
        <button class="btn" type="button" data-close>Ver mi árbol</button>
        <button class="btn btn-ghost" type="button" data-share>Compartir</button>
      </div>
    </div>`;
  document.body.append(dlg);

  const close = () => {
    dlg.classList.add('closing');
    setTimeout(() => { dlg.close(); dlg.remove(); }, 260);
  };
  dlg.querySelector('[data-close]')!.addEventListener('click', close);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.querySelector('[data-share]')!.addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    const data = { title: CONFIG.appName, text: 'Mi árbol de «Una chispa cada día» ya tiene la estrella encendida. ¡Feliz Navidad!', url };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(url);
      toast('Enlace copiado.');
    } catch { /* compartir cancelado */ }
  });

  dlg.showModal();
  dlg.tabIndex = -1;
  dlg.focus();
}
