import { CONFIG } from '../config';
import { getMode } from './mode';

/**
 * Fecha «de hoy». Para probar otros días sin tocar el reloj:
 *  - en la URL: ?fecha=2026-12-10
 *  - o en .env.local: VITE_FECHA=2026-12-10
 */
export function today(): Date {
  const forced = new URLSearchParams(location.search).get('fecha') || import.meta.env.VITE_FECHA;
  if (forced && /^\d{4}-\d{2}-\d{2}$/.test(forced)) {
    const [y, m, d] = forced.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export const dateOf = (day: number) => new Date(CONFIG.year, CONFIG.month, day);

export const isUnlocked = (day: number) => CONFIG.previewAll || getMode() === 'completo' || today() >= dateOf(day);

/** Día del calendario que toca hoy (0 si aún no ha empezado; > totalDays si ya terminó). */
export function currentDay(): number {
  const t = today();
  const start = dateOf(1);
  if (t < start) return 0;
  return Math.floor((t.getTime() - start.getTime()) / 86_400_000) + 1;
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const longDate = (day: number) => `${day} de ${MONTHS[CONFIG.month]}`;
export const shortMonth = () => MONTHS[CONFIG.month].slice(0, 3).toUpperCase();

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const weekday = (d: Date) => WEEKDAYS[d.getDay()];
export const monthName = (d: Date) => MONTHS[d.getMonth()];
