import type { DesenhoDados } from "../components/traco/Desenho";

// Ideias do Teo (ep. 1, cena 5, balao de pensamento): o que o lapis poderia
// criar. Desenhos originais e simples, a lapis, ~200 px, centro em (0, 0).
// Ordem e sentido dos tracos = como a mao desenharia.

const base = { centroCor: { x: 0, y: 0 }, raioCor: 160 };

export const CASA: DesenhoDados = {
  ...base,
  pivoEstalo: { x: 0, y: 90 },
  tracos: [
    // telhado
    { d: "M -84 -8 L 0 -82 L 84 -8" },
    // paredes
    { d: "M -64 -16 L -64 90 L 64 90 L 64 -16" },
    // porta
    { d: "M -16 90 L -16 38 L 16 38 L 16 90" },
    // janela
    { d: "M 26 2 L 50 2 L 50 24 L 26 24 Z" },
  ],
};

// estrela de cinco pontas (raio 92 / 38), um traco so, fecha onde comecou
const pontasEstrela = Array.from({ length: 10 }, (_, k) => {
  const r = k % 2 === 0 ? 92 : 38;
  const a = -Math.PI / 2 + (k * Math.PI) / 5;
  return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a) + 8).toFixed(1)}`;
});
export const ESTRELA: DesenhoDados = {
  ...base,
  pivoEstalo: { x: 0, y: 80 },
  tracos: [{ d: `M ${pontasEstrela.join(" L ")} Z` }],
};

export const FOGUETE: DesenhoDados = {
  ...base,
  pivoEstalo: { x: 0, y: 100 },
  tracos: [
    // corpo
    { d: "M 0 -100 C 42 -62 40 18 30 60 L -30 60 C -40 18 -42 -62 0 -100" },
    // janela redonda
    {
      d: "M 0 -50 C 12 -50 18 -40 18 -30 C 18 -18 10 -12 0 -12 C -10 -12 -18 -18 -18 -30 C -18 -40 -12 -50 0 -50",
    },
    // aletas
    { d: "M -32 30 L -58 76 L -28 62" },
    { d: "M 32 30 L 58 76 L 28 62" },
    // fogo
    { d: "M -16 66 Q -6 82 0 108 Q 6 82 16 66" },
  ],
};

export const PIPA: DesenhoDados = {
  ...base,
  pivoEstalo: { x: 0, y: 150 },
  tracos: [
    // losango
    { d: "M 0 -92 L 62 -12 L 0 76 L -62 -12 Z" },
    // varetas
    { d: "M 0 -92 L 0 76" },
    { d: "M -62 -12 L 62 -12" },
    // rabiola
    { d: "M 0 76 C -26 100 24 118 0 140 C -22 158 18 170 4 186" },
  ],
};
