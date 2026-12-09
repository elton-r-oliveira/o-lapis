import type { DesenhoDados } from "../components/traco/Desenho";

// A rua do Teo (ep. 7, o ultimo traco): o maior desenho da serie, riscado no
// chao do corredor como uma porta deitada. Por dentro, de frente: a calcada,
// o meio-fio, a porta de casa (com a macaneta) e o poste com a luminaria. A
// MOLDURA vem por ultimo: e o traco que fecha o desenho (e a passagem).
// Coordenadas locais, centro em (0, 0); 560 x 840 px. Desenho original.
// Ordem e sentido = como a mao desenharia (um traco por path, sem saltos).
export const RUA_MOLDURA = { largura: 560, altura: 840 } as const;

export const RUA: DesenhoDados = {
  tracos: [
    // a linha da calcada (o pe da parede), da esquerda para a direita
    { d: "M -262 250 C -120 246 40 254 262 249" },
    // o meio-fio, mais embaixo
    { d: "M -262 330 C -100 334 80 326 262 331" },
    // a porta de casa: sobe pela esquerda, atravessa em cima e desce
    { d: "M -196 250 L -194 -78 C -140 -82 -80 -80 -34 -77 L -32 250" },
    // a macaneta (um circulinho)
    { d: "M -58 96 C -58 84 -44 84 -44 96 C -44 108 -58 108 -58 96" },
    // o poste: a haste, de baixo para cima
    { d: "M 176 250 C 174 80 178 -100 174 -262" },
    // o braco curvo da luminaria
    { d: "M 174 -256 C 172 -312 128 -318 84 -306" },
    // a luminaria (fecha no mesmo ponto)
    { d: "M 46 -306 L 120 -306 L 108 -284 L 58 -284 L 46 -306" },
    // a moldura: o traco que fecha tudo (comeca e termina embaixo, a esquerda)
    {
      d: "M -280 420 L -280 -420 L 280 -420 L 280 420 L -280 420",
      preencher: true,
    },
  ],
  centroCor: { x: 0, y: 0 },
  pivoEstalo: { x: 0, y: 420 },
  raioCor: 520,
};
