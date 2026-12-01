import { CONFIG } from '../config';
import { getMode, type Mode } from './mode';
import { dateOf, today } from './dates';

/** Progreso del usuario. Solo vive en su navegador: no se envía a ningún sitio. */
export interface DayProgress {
  /** Puerta abierta al menos una vez. */
  seen?: boolean;
  /** Día completado: enciende su estrella. */
  done?: boolean;
  at?: string;
}

type State = Record<number, DayProgress>;

function read(): State {
  try {
    return JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}') as State;
  } catch {
    return {};
  }
}

let state: State = read();

function write() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
  } catch {
    /* modo privado o almacenamiento lleno: el progreso dura lo que la sesión */
  }
}

/**
 * Solo «Día a día» guarda progreso. En «Completo» los 24 cajones se dan por vistos
 * y abrirlos ahí no cuenta para el recorrido diario.
 */
const ALL_SEEN: DayProgress = { seen: true };

/** En «Día a día» un cajón que aún no ha llegado a su fecha nunca cuenta como visto. */
const reached = (day: number) => CONFIG.previewAll || today() >= dateOf(day);

export const progress = {
  get: (day: number, m: Mode = getMode()): DayProgress =>
    m === 'completo' ? ALL_SEEN : reached(day) ? state[day] || {} : {},
  update(day: number, patch: DayProgress, m: Mode = getMode()) {
    if (m === 'completo') return;
    state[day] = { ...state[day], ...patch, at: new Date().toISOString() };
    write();
  },
  /** Estrellas encendidas (días completados) en el recorrido diario. */
  stars: () => Object.entries(state).filter(([d, p]) => reached(Number(d)) && p.done).length,
  reset() {
    state = {};
    write();
  },
};
