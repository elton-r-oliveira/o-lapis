import type { DesenhoDados } from "../components/traco/Desenho";

// O marretao do episodio 4 (roteiro-ep4.md, cena 5). Desenho original: um
// martelo de madeira de desenho animado, cabeca grande em barril e cabo comprido,
// em pe (cabeca em cima, cabo para baixo). Riscado com o lapis CEGO: o traco
// grosso e torto vem do storyboard (pressao.espessura alta, irregularidade e
// traco.tremido), nao do desenho.
// Coordenadas locais: centro da cabeca em (0, -200); o cabo desce ate y = 216.
// Ordem = como a mao desenharia: o barril inteiro (comeca no canto de cima da
// esquerda e fecha nele), os dois aneis, o cabo (desce pela esquerda, volta pela
// direita) e as tres voltas da empunhadura, de cima para baixo.

/** Contorno da cabeca (barril: lados de cima e de baixo abaulados). */
export const MARTELO_CABECA =
  "M -150 -282 C -60 -302 60 -302 150 -282 C 166 -240 166 -158 150 -116 " +
  "C 60 -96 -60 -96 -150 -116 C -166 -158 -166 -240 -150 -282";
/** Aneis da cabeca (a linha de cada anel; no objeto real viram faixas de metal). */
export const MARTELO_ANEIS = [
  "M -110 -288 C -121 -240 -121 -160 -110 -110",
  "M 110 -288 C 121 -240 121 -160 110 -110",
];
/** Cabo (aberto em cima: encosta na cabeca). */
export const MARTELO_CABO = "M -20 -104 L -25 196 C -25 222 25 222 25 196 L 20 -104";
/** Voltas da empunhadura (onde a mao segura). */
export const MARTELO_EMPUNHADURA = [
  "M -24 112 L 24 98",
  "M -24 142 L 24 128",
  "M -24 172 L 24 158",
];

/**
 * Pontos de referencia (coords do desenho). `pegada` e o PIVO do martelo real
 * (MarteloForma): a mao de baixo. `maoDeCima`: a segunda mao, no mesmo cabo.
 */
export const MARTELO_PONTOS = {
  pegada: { x: 0, y: 165 },
  maoDeCima: { x: 0, y: 95 },
  centroCabeca: { x: 0, y: -200 },
  /** Meio da face da direita (onde bate, com o martelo de pe virado para a direita). */
  faceDireita: { x: 158, y: -200 },
  faceEsquerda: { x: -158, y: -200 },
  fimDoCabo: { x: 0, y: 216 },
} as const;

export const MARTELO: DesenhoDados = {
  tracos: [
    { d: MARTELO_CABECA, preencher: true },
    ...MARTELO_ANEIS.map((d) => ({ d })),
    { d: MARTELO_CABO, preencher: true },
    ...MARTELO_EMPUNHADURA.map((d) => ({ d })),
  ],
  centroCor: { x: 0, y: -80 },
  pivoEstalo: MARTELO_PONTOS.fimDoCabo,
  raioCor: 380,
};

// O MARTELO TORTO do ep. 5 (v3): o mesmo martelo, riscado as pressas com o
// toquinho cego. Cabeca desigual (a ponta da esquerda maior e mais alta que a
// da direita, o topo caido), aneis tortos, cabo inclinado e curvo. O objeto
// real (MarteloForma com forma "torto") segue esta mesma silhueta.
// Mesma ordem de tracos do MARTELO.

export const MARTELO_TORTO_CABECA =
  "M -160 -300 C -70 -318 40 -296 140 -268 C 158 -236 156 -168 138 -132 " +
  "C 50 -112 -60 -100 -158 -96 C -178 -150 -176 -250 -160 -300";
export const MARTELO_TORTO_ANEIS = [
  "M -118 -306 C -130 -250 -128 -160 -114 -100",
  "M 98 -278 C 108 -236 106 -170 96 -126",
];
export const MARTELO_TORTO_CABO =
  "M -28 -106 C -30 -20 -6 50 2 130 C 4 154 48 152 46 128 C 38 50 16 -20 14 -112";
export const MARTELO_TORTO_EMPUNHADURA = [
  "M -6 72 L 38 56",
  "M -3 98 L 42 82",
  "M 0 124 L 44 108",
];
export const MARTELO_TORTO_PONTOS = {
  pegada: { x: 22, y: 100 },
  maoDeCima: { x: 12, y: 40 },
  centroCabeca: { x: -10, y: -200 },
  faceDireita: { x: 150, y: -200 },
  faceEsquerda: { x: -170, y: -198 },
  fimDoCabo: { x: 24, y: 146 },
} as const;

export const MARTELO_TORTO: DesenhoDados = {
  tracos: [
    { d: MARTELO_TORTO_CABECA, preencher: true },
    ...MARTELO_TORTO_ANEIS.map((d) => ({ d })),
    { d: MARTELO_TORTO_CABO, preencher: true },
    ...MARTELO_TORTO_EMPUNHADURA.map((d) => ({ d })),
  ],
  centroCor: { x: 0, y: -80 },
  pivoEstalo: MARTELO_TORTO_PONTOS.fimDoCabo,
  raioCor: 380,
};

/** As duas formas do martelo (desenho e objeto real com a mesma silhueta). */
export type FormaMartelo = "reto" | "torto";
export const FORMAS_MARTELO = {
  reto: {
    cabeca: MARTELO_CABECA,
    cabo: MARTELO_CABO,
    aneis: MARTELO_ANEIS,
    empunhadura: MARTELO_EMPUNHADURA,
    pontos: MARTELO_PONTOS,
    desenho: MARTELO,
  },
  torto: {
    cabeca: MARTELO_TORTO_CABECA,
    cabo: MARTELO_TORTO_CABO,
    aneis: MARTELO_TORTO_ANEIS,
    empunhadura: MARTELO_TORTO_EMPUNHADURA,
    pontos: MARTELO_TORTO_PONTOS,
    desenho: MARTELO_TORTO,
  },
} as const;
