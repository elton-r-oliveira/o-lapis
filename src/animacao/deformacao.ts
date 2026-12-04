import { clamp } from "./tempo";

// Esticar e achatar com volume preservado (sx * sy^... ~ constante).
// A deformacao vem do proprio movimento: estica na direcao da velocidade,
// achata quando o movimento freia de repente (impacto, aterrissagem).

export type ConfigDeformacao = {
  /** Quanto estica por unidade de velocidade (por frame). */
  fatorVelocidade: number;
  /** Quanto achata por unidade de desaceleracao (por frame^2). */
  fatorImpacto: number;
  /** Deformacao maxima (ex.: 0.25 = ate 25%). */
  limite: number;
};

/**
 * Escala [sx, sy] para um movimento vertical (pulo, susto). `v` e `a` em
 * unidades do canal por frame e por frame^2 (ver velocidade/aceleracao em mola.ts).
 * Pivo deve ficar nos pes (ou no ponto de contato).
 */
export const esticarAchatar = (v: number, a: number, cfg: ConfigDeformacao): [number, number] => {
  const freando = Math.sign(a) !== Math.sign(v) && v !== 0 ? Math.abs(a) : 0;
  const s = clamp(cfg.fatorVelocidade * Math.abs(v) - cfg.fatorImpacto * freando, -cfg.limite, cfg.limite);
  const sy = 1 + s;
  return [1 / Math.sqrt(sy), sy];
};

/**
 * Pulso elastico de deformacao (susto, estalo): estica primeiro e oscila
 * amortecido ate 0. `d` = segundos desde o inicio (negativo = 0).
 * Devolve a deformacao s (sy = 1 + s).
 */
export const pulsoElastico = (
  d: number,
  intensidade: number,
  frequencia: number,
  amortecimento: number,
): number =>
  d <= 0 ? 0 : intensidade * Math.exp(-amortecimento * d) * Math.sin(2 * Math.PI * frequencia * d);

/** Escala [sx, sy] com volume preservado para uma deformacao s. */
export const escalaDeformacao = (s: number): [number, number] => {
  const sy = Math.max(0.2, 1 + s);
  return [1 / Math.sqrt(sy), sy];
};

/** Achatamento direto (0 = nada, 1 = `limite`), para golpes pedidos pelo storyboard. */
export const achatar = (intensidade: number, limite: number): [number, number] => {
  const sy = 1 - clamp(intensidade, -1, 1) * limite;
  return [1 / Math.sqrt(sy), sy];
};
