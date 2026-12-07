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
