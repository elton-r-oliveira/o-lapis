// Paleta fixa do Canal 327 (CLAUDE.md, regra 1). Nenhuma outra cor.
// Tons de azul-marinho: fundo (mais escuro) < corpo < laterais/realce.
export const PALETA = {
  azulMarinhoFundo: "#050c1f",
  azulMarinho: "#1a3170",
  azulMarinhoClaro: "#26438f",
  preto: "#000000",
  amarelo: "#ffd400",
  // Variacoes do amarelo (ainda "amarelo" na regra 1), usadas como destaque:
  amareloEscuro: "#d9a800", // rosto do mascote com sombrio = 1
  amareloClaro: "#fff1a8", // dentes do sorriso sombrio
  amareloApagado: "#7a6200", // fio de luz do abajur no reflexo da TV desligada
} as const;

// Cores suaves (pasteis chapados) do programa infantil.
// EXCECAO a regra 1: so podem ser usadas DENTRO da tela da TV
// (conteudo passado como children do TVTubo). Nunca na sala/personagens.
export const PALETA_PROGRAMA = {
  fundo: "#8e86d4", // lilas do ceu do cenario
  chao: "#b4c4ee", // azul-claro do chao
  arcoRosa: "#f2a3b8",
  arcoPessego: "#f7c48f",
  arcoAmarelo: "#f5e38a",
  arcoMenta: "#a6dcb9",
  arcoAzul: "#9cc6ef",
  estrela: "#f8dc78",
  casa: "#f4e6cc", // creme
  telhado: "#e58ea0",
  janela: "#fff0a6",
  bolaA: "#ef8f9f",
  bolaB: "#fbf3e4",
  balao: "#fbf3e4", // creme claro do balao de fala (mesmo tom de bolaB)
} as const;
