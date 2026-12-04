import type { DesenhoDados } from "../components/traco/Desenho";

// Skate visto de lado (ep. 2, cena 3). Desenho original, simples.
// Coordenadas locais: centro do shape em (0, 0), ~620 de comprimento; o chao
// (base das rodas) fica em y = 86. Ordem = como a mao desenharia: o shape
// inteiro (comeca na rabeta de tras, fecha nela), depois truck e roda de tras,
// truck e roda da frente. So o shape ganha cor (a roda real e grafite).

/** Base das rodas (onde o skate encosta no chao), em coords do desenho. */
export const SKATE_BASE_Y = 86;
/** Topo do shape no meio (onde os pes pisam), em coords do desenho. */
export const SKATE_TOPO_Y = -14;
export const SKATE_RODAS = [
  { x: -180, y: 60, r: 26 },
  { x: 180, y: 60, r: 26 },
];

/** Circulo como 4 cubicas, comecando em cima e indo no sentido horario. */
const circulo = (cx: number, cy: number, r: number) => {
  const k = 0.5523 * r;
  return (
    `M ${cx} ${cy - r} C ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} ` +
    `C ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} ` +
    `C ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} ` +
    `C ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}`
  );
};

/** Shape com as duas rabetas levantadas (fechado). */
export const SKATE_SHAPE =
  "M -306 -50 C -290 -54 -262 -20 -228 -14 L 228 -14 C 262 -20 290 -54 306 -50 " +
  "C 320 -46 318 -28 306 -20 C 284 -2 258 16 226 16 L -226 16 " +
  "C -258 16 -284 -2 -306 -20 C -318 -28 -320 -46 -306 -50";

/** Truck (trapezio aberto, preso embaixo do shape) centrado em x. */
export const truck = (x: number) => `M ${x - 30} 16 L ${x - 16} 38 L ${x + 16} 38 L ${x + 30} 16`;

export const SKATE: DesenhoDados = {
  tracos: [
    { d: SKATE_SHAPE, preencher: true },
    { d: truck(SKATE_RODAS[0].x) },
    { d: circulo(SKATE_RODAS[0].x, SKATE_RODAS[0].y, SKATE_RODAS[0].r) },
    { d: truck(SKATE_RODAS[1].x) },
    { d: circulo(SKATE_RODAS[1].x, SKATE_RODAS[1].y, SKATE_RODAS[1].r) },
  ],
  centroCor: { x: 0, y: 0 },
  pivoEstalo: { x: 0, y: SKATE_BASE_Y },
  raioCor: 340,
};

/**
 * Gira um path de coordenadas absolutas (so M, L, C) em -90 graus: (x, y) -> (y, -x).
 * O skate "em pe" fica com o shape virado para a esquerda e as rodas para a direita.
 */
const girarMenos90 = (d: string) => {
  const nums = d.match(/-?\d+(\.\d+)?/g) ?? [];
  const pares: string[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) pares.push(`${+nums[i + 1]} ${-+nums[i]}`);
  let k = 0;
  return d.replace(/(-?\d+(\.\d+)?)\s+(-?\d+(\.\d+)?)/g, () => pares[k++]);
};

/**
 * Skate desenhado EM PE na parede (ep. 2, cena 3): o mesmo skate girado -90 graus
 * (rabeta de tras embaixo, shape do lado esquerdo, rodas do lado direito). Cabe no
 * alcance do braco do Teo; ao virar real ele cai girando ate deitar no chao
 * (SkateReal com giroGraus -90). Mesma ordem de tracos.
 */
export const SKATE_EM_PE: DesenhoDados = {
  tracos: SKATE.tracos.map((tr) => ({ ...tr, d: girarMenos90(tr.d) })),
  centroCor: { x: 0, y: 0 },
  pivoEstalo: { x: SKATE_BASE_Y, y: 0 },
  raioCor: 340,
};
