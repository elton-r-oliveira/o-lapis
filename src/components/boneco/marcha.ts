import { suave } from "../../animacao/tempo";
import type { Caminhada } from "./Boneco";

// Marcha: um ciclo UNICO de andar e correr, de lado, controlado pela velocidade.
// A posicao continua vindo das caminhadas (deX -> paraX entre inicio e fim);
// a velocidade instantanea escolhe o jeito do passo: devagar = caminhada
// (`andar`), rapido = corrida (`correr`), e tudo no meio e interpolado. Assim o
// boneco acelera da caminhada ate a corrida sem troca de pose.
// - cadencia: sai da propria velocidade (passos/s = velocidade / passo);
// - passada, altura do pe, balanco dos bracos, inclinacao, quique, dobra do
//   cotovelo, aceno da cabeca, achatar na pisada e cabelo para tras crescem
//   com a velocidade;
// - numa emenda (`emenda: true`) a velocidade continua de onde a caminhada
//   anterior parou e sobe ate a nova em `rampaSegundos` (acelera de verdade).

/** Jeito do passo numa velocidade de referencia (px do boneco por segundo). */
export type PassoMarcha = {
  /** Velocidade de referencia (px do boneco/s, ja sem a escala). */
  velocidade: number;
  /** Comprimento do passo (px do boneco). */
  passoPx: number;
  levantarPx: number;
  /** Balanco de cada braco (graus), em oposicao a sua perna. */
  bracosGraus: number;
  /** Inclinacao do tronco para a frente (graus). */
  troncoGraus: number;
  quiquePx: number;
  quadrilPx: number;
  /** Cotovelo dobrado para a frente (graus). */
  dobraCotoveloGraus: number;
  /** Aceno da cabeca a cada passo (graus). */
  cabecaBalancoGraus: number;
  /** Achatar a cada pisada (fracao da altura). */
  achatar: number;
  /** Cabelo para tras (graus), com o atraso do cabelo. */
  cabeloGraus: number;
};

export type ConfigMarcha = {
  andar: PassoMarcha;
  correr: PassoMarcha;
  /** Rosto e pupilas para o lado do movimento (0..1), com esta mola ao comecar e ao parar. */
  virar: number;
  olharX: number;
  molaRosto: "rapida" | "elastica" | "pesada" | "solta";
};

const CAMPOS: (keyof PassoMarcha)[] = [
  "velocidade",
  "passoPx",
  "levantarPx",
  "bracosGraus",
  "troncoGraus",
  "quiquePx",
  "quadrilPx",
  "dobraCotoveloGraus",
  "cabecaBalancoGraus",
  "achatar",
  "cabeloGraus",
];

/** Jeito do passo na velocidade v (px do boneco/s). */
export const passoNaVelocidade = (m: ConfigMarcha, v: number): PassoMarcha => {
  const u = Math.max(
    0,
    Math.min(1, (v - m.andar.velocidade) / Math.max(1e-3, m.correr.velocidade - m.andar.velocidade)),
  );
  const r = {} as PassoMarcha;
  for (const k of CAMPOS) r[k] = m.andar[k] + (m.correr[k] - m.andar[k]) * u;
  return r;
};

/** Pe na fase do passo: apoio (vai de +S/2 a -S/2) e balanco (volta pelo ar). */
export const peMarcha = (p: PassoMarcha, fase: number) => {
  const S = p.passoPx;
  const q = fase - Math.floor(fase);
  if (q < 0.5) return { x: S / 2 - (q / 0.5) * S, y: 0 };
  const u = (q - 0.5) / 0.5;
  return { x: -S / 2 + suave(u) * S, y: Math.sin(Math.PI * u) * p.levantarPx };
};

type Trecho = {
  c: Caminhada;
  /** Velocidade relativa no inicio (emenda) e sem rampa de saida (emenda depois). */
  r0: number;
  semSaida: boolean;
  /** Velocidade de cruzeiro (px do palco/s) e integral do envelope. */
  K: number;
  I: number;
};

const env = (tr: Omit<Trecho, "K" | "I">, t: number) => {
  const { c } = tr;
  if (c.emenda ? t < c.inicio : t <= c.inicio) return 0;
  if (t >= c.fim) return 0;
  const r = Math.max(1e-3, Math.min(c.rampaSegundos, (c.fim - c.inicio) / 2));
  const entra = tr.r0 + (1 - tr.r0) * suave((t - c.inicio) / r);
  const sai = tr.semSaida ? 1 : suave((c.fim - t) / r);
  return Math.min(1, entra, sai);
};

const N = 80;
const integral = (tr: Omit<Trecho, "K" | "I">, ate: number) => {
  const { c } = tr;
  if (ate <= c.inicio) return 0;
  const b = Math.min(ate, c.fim);
  const h = (b - c.inicio) / N;
  let s = 0;
  for (let i = 0; i < N; i++) s += env(tr, c.inicio + (i + 0.5) * h) * h;
  return s;
};

// Cache por lista de caminhadas (o storyboard nao muda durante o render).
const CACHE = new WeakMap<Caminhada[], Trecho[]>();

/** Trechos com velocidade de cruzeiro; numa emenda a velocidade e continua. */
export const trechosMarcha = (lista: Caminhada[]): Trecho[] => {
  const ja = CACHE.get(lista);
  if (ja) return ja;
  const r: Trecho[] = [];
  lista.forEach((c) => {
    const semSaida = lista.some((d) => d.emenda && Math.abs(d.inicio - c.fim) < 1e-6);
    const D = Math.abs(c.paraX - c.deX);
    const ant = c.emenda ? r.find((p) => Math.abs(p.c.fim - c.inicio) < 1e-6) : undefined;
    let r0 = 0;
    if (ant) {
      // velocidade que vinha (o anterior termina sem rampa: K * 1); I(r0) = a + b r0
      const vAnt = ant.K;
      const a = integral({ c, r0: 0, semSaida }, c.fim);
      const b = integral({ c, r0: 1, semSaida }, c.fim) - a;
      r0 = Math.max(0, Math.min(1, (vAnt * a) / Math.max(1e-6, D - vAnt * b)));
    }
    const I = integral({ c, r0, semSaida }, c.fim);
    r.push({ c, r0, semSaida, I, K: D / Math.max(1e-6, I) });
  });
  CACHE.set(lista, r);
  return r;
};

export type EstadoMarcha = {
  /** Deslocamento no palco (px). */
  dx: number;
  /** Velocidade (px do palco/s, sem sinal). */
  v: number;
  /** Sentido do movimento atual ou do ultimo (+1 direita, -1 esquerda). */
  sentido: number;
  /** Fase dos passos (ciclos = 2 passos), continua durante toda a cena. */
  fase: number;
  /** Trecho valendo (ou null parado). */
  ativo: Caminhada | null;
};

const velocidadeEm = (trs: Trecho[], t: number) => {
  let v = 0;
  for (const tr of trs) {
    const e = env(tr, t);
    if (e > 0) v = tr.K * e;
  }
  return v;
};

/** Estado da marcha no instante t (segundos da cena). */
export const estadoMarcha = (
  b: { caminhadas?: Caminhada[]; escala: number; marcha?: ConfigMarcha },
  t: number,
  /** false = so posicao e velocidade (a fase custa uma integral). */
  comFase = true,
): EstadoMarcha => {
  const lista = b.caminhadas ?? [];
  const trs = trechosMarcha(lista);
  let dx = 0;
  let sentido = lista.length ? Math.sign(lista[0].paraX - lista[0].deX) || 1 : 1;
  let ativo: Caminhada | null = null;
  let v = 0;
  for (const tr of trs) {
    const { c } = tr;
    if (t >= c.inicio) {
      dx = c.deX + (c.paraX - c.deX) * Math.min(1, integral(tr, t) / Math.max(1e-6, tr.I));
      sentido = Math.sign(c.paraX - c.deX) || sentido;
    }
    const e = env(tr, t);
    if (e > 0) {
      ativo = c;
      v = tr.K * e;
    }
  }
  // fase: integral de passos/s (a cadencia muda com a velocidade)
  let fase = 0;
  if (comFase && b.marcha && trs.length) {
    const t0 = Math.min(...lista.map((c) => c.inicio));
    const tf = Math.min(t, Math.max(...lista.map((c) => c.fim)));
    const h = 1 / 60;
    for (let s = t0; s < tf; s += h) {
      const passo = Math.min(h, tf - s);
      const vv = velocidadeEm(trs, s + passo / 2);
      if (vv <= 0) continue;
      const p = passoNaVelocidade(b.marcha, vv / b.escala);
      fase += (vv * passo) / (2 * b.escala * p.passoPx);
    }
  }
  return { dx, v, sentido, fase, ativo };
};
