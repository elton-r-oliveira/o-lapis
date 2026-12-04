import { noise2D } from "@remotion/noise";
import { random } from "remotion";

// Movimento secundario organico e "linha que ferve".

/** Balanco suave de ruido em [-amplitude, amplitude]; periodo aproximado `cicloSegundos`. */
export const balancoRuido = (
  t: number,
  semente: string,
  amplitude: number,
  cicloSegundos: number,
): number => (cicloSegundos > 0 ? noise2D(semente, t / cicloSegundos, 0) * amplitude : 0);

/**
 * Semente que muda a cada `quadrosPorPasso` frames: usada para a linha que
 * ferve dos desenhos magicos (o desenho "treme" em poucos quadros por segundo).
 */
export const sementeFervendo = (semente: string, frame: number, quadrosPorPasso: number) =>
  `${semente}-${Math.floor(frame / Math.max(1, quadrosPorPasso))}`;

/**
 * Micro-sacadas: pequenos saltos do olhar em intervalos irregulares, com
 * semente fixa. Devolve o deslocamento [x, y] (em unidades do olhar, -1..1)
 * que vale no instante `t`. Os saltos sao secos; quem suaviza e quem usa.
 */
export const microSacada = (
  t: number,
  semente: string,
  amplitude: number,
  intervaloMin: number,
  intervaloMax: number,
): [number, number] => {
  if (amplitude <= 0 || intervaloMax <= 0) return [0, 0];
  let inicio = 0;
  let i = 0;
  for (;;) {
    const dur = intervaloMin + random(`${semente}-iv-${i}`) * (intervaloMax - intervaloMin);
    if (t < inicio + dur) break;
    inicio += Math.max(dur, 0.05);
    i++;
  }
  // o primeiro trecho fica no centro
  if (i === 0) return [0, 0];
  return [
    (random(`${semente}-x-${i}`) * 2 - 1) * amplitude,
    (random(`${semente}-y-${i}`) * 2 - 1) * amplitude,
  ];
};
