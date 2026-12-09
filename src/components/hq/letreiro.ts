// Letreiro de HQ a mao, em TRACOS (paths), nunca <text>: assim o texto nao
// ganha franja de cor no render (a mesma solucao da etiqueta "NAO USAR" e dos
// algarismos do ContadorHQ). Caixa alta, um traco por path, na ordem e no
// sentido em que a mao escreveria.
// Cada glifo vive numa caixa de 16 de altura (topo em y 0, base em y 16);
// `avanco` = largura ocupada (letra + espaco). Acentos ficam acima de y 0.

export type Glifo = { tracos: string[]; avanco: number };

export const ALTURA_GLIFO = 16;

export const GLIFOS: Record<string, Glifo> = {
  A: { tracos: ["M 0.5 16 L 5 0 L 9.5 16", "M 2.2 10.2 L 7.8 10.2"], avanco: 12 },
  B: {
    tracos: [
      "M 1 0 L 1 16",
      "M 1 0 L 5.2 0 C 9.4 0 9.4 7.4 5.2 7.4 L 1 7.4",
      "M 1 7.4 L 5.8 7.4 C 10.6 7.4 10.6 16 5.8 16 L 1 16",
    ],
    avanco: 12,
  },
  C: { tracos: ["M 9.3 3 C 7.6 -0.9 0.6 -0.7 0.6 8 C 0.6 16.7 7.6 16.9 9.3 13"], avanco: 11.5 },
  D: { tracos: ["M 1 0 L 1 16", "M 1 0 L 4.4 0 C 11 0 11 16 4.4 16 L 1 16"], avanco: 12 },
  E: { tracos: ["M 1 0 L 1 16", "M 1 0 L 8.8 0", "M 1 7.8 L 7.4 7.8", "M 1 16 L 8.8 16"], avanco: 11 },
  F: { tracos: ["M 1 0 L 1 16", "M 1 0 L 8.8 0", "M 1 7.8 L 7.4 7.8"], avanco: 10.5 },
  G: { tracos: ["M 9.3 3 C 7.6 -0.9 0.6 -0.7 0.6 8 C 0.6 16.7 9.6 17.2 9.6 9.6 L 5.6 9.6"], avanco: 12 },
  H: { tracos: ["M 1 0 L 1 16", "M 9 0 L 9 16", "M 1 8 L 9 8"], avanco: 12 },
  I: { tracos: ["M 1.6 0 L 1.6 16"], avanco: 5 },
  J: { tracos: ["M 8 0 L 8 11.4 C 8 17.2 0.8 17.2 0.8 12"], avanco: 11 },
  K: { tracos: ["M 1 0 L 1 16", "M 9 0 L 1 9.6", "M 3.8 6.6 L 9.4 16"], avanco: 11.5 },
  L: { tracos: ["M 1 0 L 1 16 L 8.6 16"], avanco: 10 },
  M: { tracos: ["M 0.8 16 L 0.8 0 L 6 10 L 11.2 0 L 11.2 16"], avanco: 14 },
  N: { tracos: ["M 1 16 L 1 0 L 9 16 L 9 0"], avanco: 12 },
  O: { tracos: ["M 5.2 0 C -0.5 0 -0.5 16 5.2 16 C 10.9 16 10.9 0 5.2 0"], avanco: 12.5 },
  P: { tracos: ["M 1 16 L 1 0 L 5.4 0 C 10 0 10 8.6 5.4 8.6 L 1 8.6"], avanco: 11 },
  Q: { tracos: ["M 5.2 0 C -0.5 0 -0.5 16 5.2 16 C 10.9 16 10.9 0 5.2 0", "M 6.4 11.4 L 10.4 16.6"], avanco: 12.5 },
  R: { tracos: ["M 1 16 L 1 0 L 5.4 0 C 10 0 10 8.6 5.4 8.6 L 1 8.6", "M 5 8.6 L 9.4 16"], avanco: 11.5 },
  S: { tracos: ["M 9 2.6 C 7.6 -0.7 1 -0.9 1 3.8 C 1 8.4 9.4 7 9.4 12 C 9.4 17.1 2 16.9 0.6 13.2"], avanco: 11.5 },
  T: { tracos: ["M 0.4 0 L 9.6 0", "M 5 0 L 5 16"], avanco: 11 },
  U: { tracos: ["M 1 0 L 1 11 C 1 17.4 9 17.4 9 11 L 9 0"], avanco: 12 },
  V: { tracos: ["M 0.4 0 L 5 16 L 9.6 0"], avanco: 11.5 },
  W: { tracos: ["M 0.3 0 L 3.3 16 L 7 4.2 L 10.7 16 L 13.7 0"], avanco: 16 },
  X: { tracos: ["M 0.8 0 L 9.2 16", "M 9.2 0 L 0.8 16"], avanco: 11.5 },
  Y: { tracos: ["M 0.5 0 L 5 8 L 9.5 0", "M 5 8 L 5 16"], avanco: 11.5 },
  Z: { tracos: ["M 1 0 L 9 0 L 1 16 L 9.4 16"], avanco: 11.5 },
  "0": { tracos: ["M 5 0 C -0.5 0 -0.5 16 5 16 C 10.5 16 10.5 0 5 0"], avanco: 12 },
  "1": { tracos: ["M 1.5 3.5 L 5 0 L 5 16"], avanco: 9 },
  "2": { tracos: ["M 1 4 C 1 -1.2 9.2 -1.2 9.2 4 C 9.2 8 1 11.5 0.8 16 L 9.6 16"], avanco: 12 },
  "3": {
    tracos: ["M 1 2 C 3 -1 9 -0.5 8.6 3.8 C 8.2 7 5 7.6 3.8 7.6 C 9 7.6 10.2 11 9.2 13.6 C 7.6 17 2 16.6 0.6 14"],
    avanco: 12,
  },
  "4": { tracos: ["M 7.2 16 L 7.2 0 L 0.5 11 L 10 11"], avanco: 12 },
  "5": { tracos: ["M 9 0 L 2 0 L 1.4 7 C 4 5.4 9.6 6 9.6 11 C 9.6 16 3 17 0.8 14"], avanco: 12 },
  "6": { tracos: ["M 8.6 1 C 4 -1 0.8 3 0.8 10 C 0.8 15.4 9.2 17 9.2 11 C 9.2 6 2 6 1 10"], avanco: 12 },
  "7": { tracos: ["M 0.5 0 L 9.6 0 L 4 16"], avanco: 12 },
  "8": {
    tracos: ["M 5 7.5 C -0.4 6 0.8 0 5 0 C 9.2 0 10.4 6 5 7.5 C -0.4 9 -0.2 16 5 16 C 10.2 16 10.4 9 5 7.5"],
    avanco: 12,
  },
  "9": { tracos: ["M 9 6 C 8 10 1 10 1 5 C 1 -1 9 -1 9 5 L 8 16"], avanco: 12 },
  ".": { tracos: ["M 1.6 15.4 L 1.6 15.6"], avanco: 4.5 },
  ",": { tracos: ["M 2 14.4 L 0.9 18"], avanco: 4.5 },
  "!": { tracos: ["M 1.8 0 L 1.8 10.6", "M 1.8 15.4 L 1.8 15.6"], avanco: 5.5 },
  "?": { tracos: ["M 0.8 3.6 C 0.8 -1.1 9 -1.1 9 3.6 C 9 7.2 5 7.4 5 11", "M 5 15.4 L 5 15.6"], avanco: 11 },
  ":": { tracos: ["M 1.6 5.6 L 1.6 5.8", "M 1.6 15.4 L 1.6 15.6"], avanco: 4.5 },
  "·": { tracos: ["M 2.5 8.2 L 2.5 8.4"], avanco: 6 },
  "-": { tracos: ["M 1 8.6 L 7 8.6"], avanco: 9 },
  "%": {
    tracos: [
      "M 9 0.5 L 1 15.5",
      "M 2.6 1 C 0.4 1 0.4 5.4 2.6 5.4 C 4.8 5.4 4.8 1 2.6 1",
      "M 7.6 10.6 C 5.4 10.6 5.4 15 7.6 15 C 9.8 15 9.8 10.6 7.6 10.6",
    ],
    avanco: 12,
  },
  '"': { tracos: ["M 1.4 0 L 1.4 4.6", "M 4.6 0 L 4.6 4.6"], avanco: 7 },
  " ": { tracos: [], avanco: 6 },
};

// Acentos (marcas combinantes depois do NFD), centrados na letra anterior.
// Coordenadas com o centro da letra em x 5.
export const ACENTOS: Record<string, string[]> = {
  "́": ["M 3.8 -2 L 6.6 -5"], // agudo
  "̀": ["M 6.2 -2 L 3.4 -5"], // grave
  "̃": ["M 1.8 -2.6 Q 3.4 -4.8 5 -3.3 Q 6.6 -1.8 8.2 -4"], // til
  "̂": ["M 2.4 -2.2 L 5 -5 L 7.6 -2.2"], // circunflexo
  "̧": ["M 5.2 16 L 5.2 17.8 C 8 17.8 8 20.6 4.2 20.2"], // cedilha
};

/** Glifo de um caractere ja em caixa alta (desconhecido = espaco). */
export const glifo = (c: string): Glifo => GLIFOS[c] ?? GLIFOS[" "];

/** Separa o texto em letras-base com os acentos de cada uma (caixa alta). */
export const letrasDe = (linha: string): { base: string; acentos: string[] }[] => {
  const out: { base: string; acentos: string[] }[] = [];
  for (const c of Array.from(linha.toUpperCase().normalize("NFD"))) {
    if (ACENTOS[c] && out.length > 0) out[out.length - 1].acentos.push(c);
    else out.push({ base: c, acentos: [] });
  }
  return out;
};

/** Largura de uma linha em unidades do glifo (sem o espaco depois da ultima letra). */
export const larguraLinha = (linha: string): number => {
  const ls = letrasDe(linha);
  const soma = ls.reduce((s, l) => s + glifo(l.base).avanco, 0);
  return Math.max(0, soma - 2);
};
