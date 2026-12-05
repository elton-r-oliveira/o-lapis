// Paleta da serie. UNICO lugar do projeto com valores de cor.
// Componentes e storyboard usam sempre o NOME do token (ver HISTORIA.md).
//
// Camadas:
//  - mundo: papel creme + grafite cinza;
//  - personagens: cabeca branca com contorno de grafite;
//  - magico: o instante da magia (o desenho fervendo), na cor viva da serie (vermelho);
//  - real: o objeto de verdade que o desenho vira (so objetos criados pelo lapis),
//    por fora (casca, folha) e por dentro (polpa, miolo, sementes).
// A cor viva da serie e o VERMELHO da maca real: magico usa os mesmos valores.
const VERMELHO = "#d63a3a";
const VERMELHO_ESCURO = "#9e2430";
export const PALETA = {
  // mundo
  papel: "#f3ecd9",
  papelSombra: "#e4d9bf",
  grafiteClaro: "#9a978f",
  grafite: "#55534f",
  grafiteEscuro: "#2c2b29",
  // personagens
  branco: "#ffffff",
  // magico: cor viva da serie (igual ao vermelho real)
  magico: VERMELHO,
  magicoEscuro: VERMELHO_ESCURO,
  // real: objetos que o lapis tornou reais (macã). Tons chapados de volume.
  realVermelho: VERMELHO,
  realVermelhoEscuro: VERMELHO_ESCURO,
  realVermelhoClaro: "#f0786a",
  realFolha: "#5e9a48",
  // real POR DENTRO (mordida): polpa creme, mais amarelada que o papel para nao
  // ler como "papel"; sombra da polpa (profundidade), miolo e sementes.
  realPolpa: "#f8e3a0",
  realPolpaSombra: "#dcbb6a",
  realMiolo: "#ead08a",
  realSemente: "#5b3720",
  // real AMARELO (casca de banana, ep. 2): base escura, tom do meio, luz e a
  // parte de dentro da casca (mais clara); a ponta do cabinho usa realSemente.
  realAmarelo: "#f2c440",
  realAmareloEscuro: "#d19a1c",
  realAmareloClaro: "#f9e07a",
  realAmareloDentro: "#fbefc0",
  // real MADEIRA (a porta, ep. 3): tom do meio, sombra e luz chapadas
  realMadeira: "#b5763f",
  realMadeiraEscura: "#7f4b25",
  realMadeiraClara: "#d9a46a",
  // mundo do RASCUNHO (ep. 3): o outro lado da folha, cinza bem claro e frio
  // (nao e o creme do mundo comum); a cabeca branca do Teo continua legivel
  rascunhoFundo: "#e3e7ec",
} as const;

export type CorPaleta = keyof typeof PALETA;

export const cor = (nome: CorPaleta): string => PALETA[nome];
