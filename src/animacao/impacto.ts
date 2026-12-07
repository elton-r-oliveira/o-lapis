import { random } from "remotion";

// Impacto de HQ (ep. 4, o "BAM!"): congelar a imagem por uns quadros e uma
// tremida curta de camera. Puro e deterministico (random com semente), "nos dois":
// a tremida troca de posicao a cada `passoSegundos` e fica parada entre trocas.

export type ImpactoStoryboard = {
  /** Instante do golpe (segundos da cena). */
  em: number;
  /** Quanto tempo a imagem fica congelada (s). 0 = nao congela. */
  congelaSegundos: number;
  /** Tremida: duracao (s), amplitude inicial (px), giro maximo (graus), troca a cada (s). */
  tremida: {
    segundos: number;
    amplitudePx: number;
    grausMax: number;
    passoSegundos: number;
    /** Zoom de soco no golpe (ex.: 0.06 = 6% a mais, decai). */
    soco: number;
  };
  semente: string;
};

/**
 * Tempo da cena com o congelamento: ate `em` corre normal; entre `em` e
 * `em + congelaSegundos` fica parado em `em`; depois continua de onde parou
 * (atrasado `congelaSegundos`). Passe o tempo devolvido para o que deve congelar
 * (personagem, cacos); o BAM e a tremida usam o tempo real.
 */
export const tempoCongelado = (t: number, em: number, congelaSegundos: number): number => {
  if (t < em || congelaSegundos <= 0) return t;
  if (t < em + congelaSegundos) return em;
  return t - congelaSegundos;
};

/** Deslocamento (px), giro (graus) e zoom da camera no instante t (tempo real). */
export const tremidaImpacto = (
  t: number,
  imp: ImpactoStoryboard,
): { dx: number; dy: number; graus: number; zoom: number } => {
  const T = imp.tremida;
  const d = t - imp.em;
  if (d < 0 || d > T.segundos || T.segundos <= 0) return { dx: 0, dy: 0, graus: 0, zoom: 1 };
  const passo = Math.floor(d / Math.max(1e-3, T.passoSegundos));
  // decai do golpe ate zero (o ultimo passo ja quase parado)
  const fator = Math.pow(1 - d / T.segundos, 1.6);
  const sorteio = (eixo: string) => random(`${imp.semente}-${eixo}-${passo}`) * 2 - 1;
  // o primeiro passo empurra para baixo (o peso do golpe), os outros alternam
  const sinal = passo % 2 === 0 ? 1 : -1;
  return {
    dx: sorteio("x") * T.amplitudePx * fator,
    dy: (passo === 0 ? 1 : sinal * (0.4 + 0.6 * Math.abs(sorteio("y")))) * T.amplitudePx * fator,
    graus: sorteio("r") * T.grausMax * fator,
    zoom: 1 + T.soco * fator,
  };
};

/** Transform SVG pronto da tremida, em volta do centro (cx, cy) do palco. */
export const transformTremida = (t: number, imp: ImpactoStoryboard, cx: number, cy: number): string => {
  const { dx, dy, graus, zoom } = tremidaImpacto(t, imp);
  return `translate(${cx + dx} ${cy + dy}) rotate(${graus}) scale(${zoom}) translate(${-cx} ${-cy})`;
};
