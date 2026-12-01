/**
 * Cómo se recorre el calendario, elegido en la portada:
 *  - «diario»: cada cajón se abre en su fecha y el árbol se adorna con lo que vas abriendo.
 *  - «completo»: los 24 cajones abiertos y el árbol terminado, para verlo todo de una vez.
 */
export type Mode = 'diario' | 'completo';

let mode: Mode = 'diario';

export const getMode = () => mode;
export const setMode = (m: Mode) => { mode = m; };
/** Ruta de la vista del calendario para el modo actual. */
export const modeHash = (m: Mode = mode) => (m === 'completo' ? 'completo' : 'dia-a-dia');
