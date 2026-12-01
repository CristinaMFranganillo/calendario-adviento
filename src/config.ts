export const CONFIG = {
  appName: 'Una chispa cada día',
  year: 2026,
  /** Mes del calendario (0 = enero … 11 = diciembre). */
  month: 11,
  /** Del 1 al 24 de diciembre. */
  totalDays: 24,
  /** Abre todos los cajones en el modo «día a día» sin esperar a su fecha (solo para pruebas). El modo «completo» ya los abre todos. */
  previewAll: false,
  /** Clave de localStorage para el progreso (cambiarla en cada edición). */
  storageKey: 'calendario-adviento-2026',
} as const;

/** Rutas a ficheros de public/ (vite base './'). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
