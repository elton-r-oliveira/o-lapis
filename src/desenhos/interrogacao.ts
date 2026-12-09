import type { DesenhoDados } from "../components/traco/Desenho";

// O "?" gigante da abertura do video de apresentacao. Desenho original.
// Coordenadas locais, ~300 x 600 px, centro do gancho perto de (0, -150).
// Ordem e sentido = como a mao desenharia: o contorno da letra num traco so
// (sai da ponta esquerda do gancho, sobe pela curva de fora, desce pela haste,
// volta pela curva de dentro e fecha na ponta), depois o ponto.
// Os dois sao fechados para receber o vermelho quando ganham vida.

/** Contorno da letra (sem o ponto). Tambem e a silhueta do "?" real. */
export const INTERROGACAO_CONTORNO =
  "M -150 -128 C -152 -262 -82 -322 2 -322 C 92 -322 162 -262 160 -172 C 158 -96 112 -58 66 -26 C 46 -12 40 6 40 34 L 40 108 C 40 138 -30 138 -30 108 L -30 26 C -30 -18 2 -46 42 -72 C 78 -96 90 -128 90 -168 C 90 -224 50 -254 2 -254 C -46 -254 -80 -222 -82 -166 C -84 -128 -150 -96 -150 -128";

/** O ponto (fecha no topo). */
export const INTERROGACAO_PONTO =
  "M 5 182 C -22 182 -40 202 -40 228 C -40 254 -22 274 5 274 C 32 274 50 254 50 228 C 50 202 32 182 5 182";

export const INTERROGACAO: DesenhoDados = {
  tracos: [
    { d: INTERROGACAO_CONTORNO, preencher: true },
    { d: INTERROGACAO_PONTO, preencher: true },
  ],
  centroCor: { x: 0, y: -40 },
  pivoEstalo: { x: 5, y: 274 },
  raioCor: 380,
};
