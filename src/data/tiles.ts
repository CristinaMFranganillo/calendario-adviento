/**
 * Ilustraciones de cada día: recortes sin fondo de «Hand-painted retro advent calendar» (Freepik)
 * en public/img/tiles/dia-NN.webp. Cada una ya lleva su número dibujado.
 */
export const tileSrc = (day: number) => `img/tiles/dia-${String(day).padStart(2, '0')}.webp`;

/**
 * Encuadre de cada ilustración en el frente del cajón (4:5). No van centradas ni enteras:
 * se agrandan y se salen por los bordes, como una lámina impresa a sangre.
 * w = ancho en % del cajón · l = desplazamiento horizontal (% del ancho) · t = vertical (% del alto) · r = giro en grados.
 */
export const ART: Record<number, { w: number; l: number; t: number; r: number }> = {
  1: { w: 130, l: -15, t: 14, r: -4 },
  2: { w: 150, l: -6, t: 9, r: 0 },
  3: { w: 125, l: -12, t: 4, r: 6 },
  4: { w: 120, l: -10, t: 0, r: -8 },
  5: { w: 92, l: 6, t: -39, r: 3 },
  6: { w: 100, l: -2, t: -6, r: 0 },
  7: { w: 140, l: -20, t: -7, r: 0 },
  8: { w: 200, l: -55, t: 12, r: -6 },
  9: { w: 80, l: 12, t: -2, r: -3 },
  10: { w: 160, l: -60, t: 10, r: 0 },
  11: { w: 190, l: -88, t: 28, r: 0 },
  12: { w: 175, l: -4, t: 26, r: 0 },
  13: { w: 165, l: -62, t: 20, r: 0 },
  14: { w: 115, l: -10, t: -4, r: 0 },
  15: { w: 135, l: -18, t: 0, r: 0 },
  16: { w: 140, l: -20, t: -4, r: 0 },
  17: { w: 240, l: -4, t: 24, r: -8 },
  18: { w: 150, l: -25, t: 7, r: 0 },
  19: { w: 200, l: -95, t: 30, r: 0 },
  20: { w: 165, l: -10, t: -4, r: 0 },
  21: { w: 190, l: -90, t: 30, r: 0 },
  22: { w: 135, l: -18, t: 22, r: -5 },
  23: { w: 125, l: -12, t: 0, r: 4 },
  24: { w: 105, l: -2, t: -16, r: 3 },
};
