import { lerp } from "../../../animacao/tempo";

// Estados das pecas do rosto como PARAMETROS numericos. Todos os estados de
// uma peca geram o mesmo path (mesma estrutura de comandos), entao a troca
// entre estados e so interpolacao de numeros: nunca ha corte seco.

type Params = Record<string, number>;

export const lerpParams = <P extends Params>(a: P, b: P, u: number): P => {
  const r: Params = {};
  for (const k of Object.keys(a)) r[k] = lerp(a[k], b[k], u);
  return r as P;
};

// ---------- olhos ----------
// Abertura do olho: duas cubicas de (-rx,0) a (rx,0). `cima`/`baixo` sao os
// controles verticais (negativo = para cima). Abertura colapsada vira linha.
export type ParamsOlho = { rx: number; cima: number; baixo: number; pupila: number };

export const OLHOS = {
  aberto: { rx: 17, cima: -29, baixo: 29, pupila: 9 },
  arregalado: { rx: 22, cima: -38, baixo: 38, pupila: 7 },
  semicerrado: { rx: 18, cima: -5, baixo: 26, pupila: 9 },
  fechado: { rx: 17, cima: 6, baixo: 9, pupila: 9 },
  feliz: { rx: 17, cima: -16, baixo: -10, pupila: 9 },
} satisfies Record<string, ParamsOlho>;
export type EstadoOlhos = keyof typeof OLHOS;

export const pathOlho = ({ rx, cima, baixo }: ParamsOlho) =>
  `M ${-rx} 0 C ${-rx} ${cima} ${rx} ${cima} ${rx} 0 C ${rx} ${baixo} ${-rx} ${baixo} ${-rx} 0 Z`;

/** Meia-altura aproximada da abertura (para limitar o passeio da pupila). */
export const alturaAbertura = (p: ParamsOlho) => Math.max(0, (p.baixo - p.cima) * 0.375);

// ---------- sobrancelhas ----------
// Por lado: altura `y` (relativa ao olho), `ang` (positivo = ponta de DENTRO
// desce: bravo), `curv` (arco para cima) e meia largura `comp`.
export type ParamsSobrancelha = { y: number; ang: number; curv: number; comp: number };
export type ParamsSobrancelhas = {
  eY: number; eAng: number; eCurv: number; eComp: number;
  dY: number; dAng: number; dCurv: number; dComp: number;
};

const par = (e: ParamsSobrancelha, d: ParamsSobrancelha = e): ParamsSobrancelhas => ({
  eY: e.y, eAng: e.ang, eCurv: e.curv, eComp: e.comp,
  dY: d.y, dAng: d.ang, dCurv: d.curv, dComp: d.comp,
});

export const SOBRANCELHAS = {
  neutras: par({ y: -44, ang: 0, curv: 5, comp: 17 }),
  levantadas: par({ y: -58, ang: -4, curv: 9, comp: 17 }),
  franzidas: par({ y: -36, ang: 20, curv: 1, comp: 18 }),
  preocupadas: par({ y: -46, ang: -20, curv: 3, comp: 17 }),
  cetica: par({ y: -40, ang: 8, curv: 3, comp: 17 }, { y: -60, ang: -6, curv: 9, comp: 17 }),
} satisfies Record<string, ParamsSobrancelhas>;
export type EstadoSobrancelhas = keyof typeof SOBRANCELHAS;

export const pathSobrancelha = (comp: number, curv: number) =>
  `M ${-comp} 0 Q 0 ${-curv * 2} ${comp} 0`;

// ---------- boca ----------
// Duas cubicas entre os cantos (+-larg, cantos). `cantos` negativo = sobe (sorriso).
// `torto`: o canto direito da tela sobe (negativo) e o esquerdo desce o mesmo
// tanto (boca de lado). `dentes` (0..1): faixa branca de dentes cerrados dentro
// da boca (com a linha da mordida); 0 = sem dentes. Todos os estados tem todos
// os campos (a troca e so interpolacao de numeros).
export type ParamsBoca = {
  larg: number;
  cantos: number;
  cima: number;
  baixo: number;
  torto: number;
  dentes: number;
};

export const BOCAS = {
  fechada: { larg: 16, cantos: 0, cima: 1, baixo: 2, torto: 0, dentes: 0 },
  sorriso: { larg: 24, cantos: -7, cima: 5, baixo: 10, torto: 0, dentes: 0 },
  aberta: { larg: 11, cantos: 0, cima: -15, baixo: 17, torto: 0, dentes: 0 },
  // apertada: linha fina com os cantos um pouco para baixo (duvida, concentracao)
  tensa: { larg: 19, cantos: 5, cima: 0.5, baixo: 4, torto: 0, dentes: 0 },
  triste: { larg: 18, cantos: 7, cima: -3, baixo: -1, torto: 0, dentes: 0 },
  // mastigando: boca pequena, entreaberta (alterna com fechada/sorriso no storyboard)
  mastiga: { larg: 13, cantos: 1, cima: -3, baixo: 8, torto: 0, dentes: 0 },
  // assobiando: biquinho pequeno e redondo
  assobio: { larg: 6, cantos: 0, cima: -7, baixo: 8, torto: 0, dentes: 0 },
  // ofegante: aberta e tensa, cantos para baixo (cansado, correndo)
  ofegante: { larg: 18, cantos: 6, cima: -4, baixo: 14, torto: 0, dentes: 0 },
  // sorriso amarelo (sem graca): larga e baixa, de lado, dentes cerrados a mostra
  sorrisoAmarelo: { larg: 28, cantos: -3, cima: -11, baixo: 13, torto: 6, dentes: 1 },
  // sorrisao: feliz de verdade, boca grande aberta em meia-lua
  sorrisao: { larg: 34, cantos: -12, cima: -6, baixo: 34, torto: 0, dentes: 0 },
  // sorriso de lado (ep. 5): confiante, so o canto direito da tela sobe
  sorrisoDeLado: { larg: 20, cantos: -2, cima: 3, baixo: 7, torto: -8, dentes: 0 },
} satisfies Record<string, ParamsBoca>;
export type EstadoBoca = keyof typeof BOCAS;

export const pathBoca = ({ larg: l, cantos: c, cima, baixo, torto }: ParamsBoca) => {
  const e = c + torto; // canto esquerdo da tela
  const d = c - torto; // canto direito da tela
  return `M ${-l} ${e} C ${-l * 0.45} ${cima} ${l * 0.45} ${cima} ${l} ${d} C ${l * 0.45} ${baixo} ${-l * 0.45} ${baixo} ${-l} ${e} Z`;
};

/** Faixa dos dentes (coords da boca): linha da mordida no meio da abertura. */
export const dentesBoca = ({ cantos: c, cima, baixo, dentes }: ParamsBoca) => {
  const meio = 0.25 * c + 0.375 * (cima + baixo);
  const meiaAltura = 0.375 * (baixo - cima) * dentes;
  return { meio, meiaAltura };
};

export type ParamsRosto = {
  olhos: ParamsOlho;
  sobrancelhas: ParamsSobrancelhas;
  boca: ParamsBoca;
  /** Olhar (-1..1). */
  olharX: number;
  olharY: number;
  /** Virar o rosto (-1..1): desloca as pecas dentro da cabeca. */
  virar: number;
  /** Piscadela: fecha SO um olho (-1 = esquerdo da tela, 1 = direito), fech 0..1. */
  piscadela?: { lado: -1 | 1; fech: number };
};

export const rostoDeEstados = (
  olhos: EstadoOlhos,
  sobrancelhas: EstadoSobrancelhas,
  boca: EstadoBoca,
): Omit<ParamsRosto, "olharX" | "olharY" | "virar"> => ({
  olhos: OLHOS[olhos],
  sobrancelhas: SOBRANCELHAS[sobrancelhas],
  boca: BOCAS[boca],
});
