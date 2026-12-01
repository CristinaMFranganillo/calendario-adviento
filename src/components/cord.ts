import { currentLight, toggleLight } from '../lib/light';

/** Cordón de la lámpara: cuelga arriba a la derecha y apaga o enciende la luz de la habitación. */
export function cordHtml() {
  const night = currentLight() === 'night';
  return `<button class="cord" type="button" title="Luz" aria-pressed="${night}" aria-label="${night ? 'Encender la luz' : 'Apagar la luz'}">
    <span class="cord-chain" aria-hidden="true"></span>
    <svg class="cord-pull" viewBox="0 0 24 40" aria-hidden="true">
      <defs>
        <linearGradient id="pull-brass" x1="0" x2="1"><stop offset="0" stop-color="#f8e3a6"/><stop offset=".4" stop-color="#d4a640"/><stop offset="1" stop-color="#7d5a17"/></linearGradient>
        <radialGradient id="pull-shine" cx=".32" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect x="9" y="0" width="6" height="5" rx="1.5" fill="url(#pull-brass)"/>
      <path d="M12 5c-6 0-9 7-9 15 0 9 4 16 9 18 5-2 9-9 9-18 0-8-3-15-9-15z" fill="url(#pull-brass)"/>
      <path d="M5 15h14M4 27h16" stroke="#7d5a17" stroke-opacity=".45" stroke-width=".8"/>
      <ellipse cx="9" cy="15" rx="4" ry="7" fill="url(#pull-shine)"/>
    </svg>
  </button>`;
}

export function bindCord(root: ParentNode) {
  const cord = root.querySelector<HTMLButtonElement>('.cord');
  cord?.addEventListener('click', () => {
    cord.classList.remove('tugging');
    void cord.offsetWidth;
    cord.classList.add('tugging');
    const next = toggleLight();
    cord.setAttribute('aria-pressed', String(next === 'night'));
    cord.setAttribute('aria-label', next === 'night' ? 'Encender la luz' : 'Apagar la luz');
  });
}

export const roomHtml = () =>
  `<div class="room" aria-hidden="true"><div class="window-light"><i></i><i></i><i></i><i></i></div><div class="snow"></div></div>`;
