/**
 * Qué hay detrás de una puerta. Cada tipo tiene su renderizador en src/views/day.ts.
 * Para un tipo nuevo: añádelo aquí y registra su renderizador en RENDERERS.
 */
export type DayContent =
  | { kind: 'pendiente' }
  | {
      kind: 'texto';
      body: string;
      /** Imagen opcional en public/ (p. ej. 'img/dia-01.webp'). */
      image?: string;
      imageAlt?: string;
      link?: { label: string; url: string };
    }
  | {
      /** Una chispa: un recurso que inspira, con su cita (opcional) y por qué importa. */
      kind: 'chispa';
      /** Cita breve y verificada, si la hay. */
      quote?: string;
      /** Autor o autora del recurso. */
      author: string;
      /** Obra: libro, charla, pódcast… */
      work: string;
      /** Párrafo personal: por qué me tocó la fibra. */
      body: string;
      link?: { label: string; url: string };
    };

/** Etiqueta de la chispa: decide el adorno que se cuelga en el árbol. */
export type SparkTag = 'leer' | 'escuchar' | 'pensar' | 'pausar';

export interface Day {
  day: number;
  /** Para leer, escuchar, pensar o pausar. */
  tag?: SparkTag;
  /** Título visible cuando la puerta está abierta. */
  title?: string;
  content: DayContent;
}
