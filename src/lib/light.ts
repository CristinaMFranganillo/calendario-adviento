import { CONFIG } from '../config';

/**
 * Luz de la habitación: de día o de noche según la hora del visitante (de 8:00 a 18:59 es de día).
 * El cordón de la lámpara permite cambiarla a mano; esa elección se recuerda hasta el día siguiente.
 */
export type Light = 'day' | 'night';
const KEY = `${CONFIG.storageKey}-luz`;

const byClock = (): Light => {
  const forced = new URLSearchParams(location.search).get('luz');
  if (forced === 'dia') return 'day';
  if (forced === 'noche') return 'night';
  const h = new Date().getHours();
  return h >= 8 && h < 19 ? 'day' : 'night';
};

const todayKey = () => new Date().toDateString();

export function currentLight(): Light {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as { light: Light; on: string } | null;
    if (saved && saved.on === todayKey()) return saved.light;
  } catch { /* sin almacenamiento: se usa la hora */ }
  return byClock();
}

export function applyLight(light: Light = currentLight()) {
  document.documentElement.dataset.light = light;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light === 'night' ? '#0e1a1f' : '#d9e5eb');
}

export function toggleLight() {
  const next: Light = currentLight() === 'day' ? 'night' : 'day';
  try { localStorage.setItem(KEY, JSON.stringify({ light: next, on: todayKey() })); } catch { /* ignore */ }
  applyLight(next);
  return next;
}
