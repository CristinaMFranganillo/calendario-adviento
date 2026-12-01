import { CONFIG } from '../config';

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

export const progress = {
  get: (day: number): DayProgress => state[day] || {},
  update(day: number, patch: DayProgress) {
    state[day] = { ...state[day], ...patch, at: new Date().toISOString() };
    write();
  },
  /** Estrellas encendidas (días completados). */
  stars: () => Object.values(state).filter((d) => d.done).length,
  reset() {
    state = {};
    write();
  },
};
