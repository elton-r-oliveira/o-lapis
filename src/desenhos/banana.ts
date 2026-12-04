import type { DesenhoDados } from "../components/traco/Desenho";

// Casca de banana (ep. 2, cena 4), no formato classico de desenho: em pe no
// chao, o pescoco curvo com o cabinho em cima e as abas caidas para os lados e
// para a frente. Desenho original. Origem na BASE (o chao), no centro;
// ~230 de largura, ~160 de altura. Ordem = como a mao desenharia: o pescoco,
// a aba da esquerda, a da direita, a da frente e o cabinho.
// Os mesmos caminhos desenham a casca real (BananaReal).

export const BANANA_PESCOCO =
  "M -24 -26 C -28 -76 -14 -118 6 -138 C 12 -136 16 -132 18 -126 C 4 -106 10 -66 26 -26";
export const BANANA_ABA_E =
  "M -24 -26 C -58 -38 -96 -20 -114 6 C -92 10 -62 4 -38 -2 C -32 -10 -28 -18 -24 -26";
export const BANANA_ABA_D =
  "M 26 -26 C 60 -38 98 -20 116 6 C 94 10 64 4 40 -2 C 34 -10 30 -18 26 -26";
export const BANANA_ABA_FRENTE =
  "M -22 -20 C -32 0 -22 14 0 16 C 22 14 32 0 22 -20 C 12 -26 -10 -26 -22 -20";
export const BANANA_CABINHO = "M 6 -138 C 8 -146 10 -154 16 -160 C 22 -156 22 -146 18 -126";

export const CASCA_BANANA: DesenhoDados = {
  tracos: [
    { d: BANANA_PESCOCO, preencher: true },
    { d: BANANA_ABA_E, preencher: true },
    { d: BANANA_ABA_D, preencher: true },
    { d: BANANA_ABA_FRENTE, preencher: true },
    { d: BANANA_CABINHO },
  ],
  centroCor: { x: 0, y: -40 },
  pivoEstalo: { x: 0, y: 16 },
  raioCor: 200,
};
