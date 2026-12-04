import type { DesenhoDados } from "../components/traco/Desenho";

// A maca do episodio 1 (roteiro-ep1.md, cenas 3 a 5). Desenho original.
// Coordenadas locais, centro da maca em (0, 0); ~280 px de largura.
// Ordem e sentido = como a mao desenharia: contorno inteiro (fecha no topo),
// cabinho, folha (e, na variante com olhos, os dois olhos por ultimo).
// MACA (sem olhos) e a do episodio: ela vira uma maca de verdade (MacaReal).
// MACA_COM_OLHOS fica no laboratorio (variante da maca magica que pisca).
export const MACA_COM_OLHOS: DesenhoDados = {
  tracos: [
    {
      // contorno: comeca na covinha de cima, desce pela esquerda, fecha no mesmo ponto
      d: "M 0 -92 C -40 -128 -140 -112 -138 -22 C -136 58 -82 120 -32 112 C -14 110 -7 103 0 103 C 7 103 14 110 32 112 C 82 120 136 58 138 -22 C 140 -112 40 -128 0 -92",
      preencher: true,
    },
    { d: "M -2 -94 C 0 -118 5 -138 14 -156" },
    {
      d: "M 8 -126 C 28 -160 68 -162 88 -142 C 66 -122 32 -116 8 -126",
      preencher: true,
    },
    // olhos: elipses pequenas, desenhadas como um traco fechado cada
    {
      d: "M -40 -30 C -50 -30 -52 -4 -40 -4 C -28 -4 -30 -30 -40 -30",
      preencher: true,
      parte: "olho",
    },
    {
      d: "M 40 -30 C 30 -30 28 -4 40 -4 C 52 -4 50 -30 40 -30",
      preencher: true,
      parte: "olho",
    },
  ],
  /** Onde a cor entra (centro do circulo que se expande) e pivo do estalo (base). */
  centroCor: { x: 0, y: 0 },
  pivoEstalo: { x: 0, y: 112 },
  raioCor: 220,
};

export const MACA: DesenhoDados = {
  ...MACA_COM_OLHOS,
  tracos: MACA_COM_OLHOS.tracos.filter((t) => t.parte !== "olho"),
};
