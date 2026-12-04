import { measureSpring, spring } from "remotion";
import { clamp, suave } from "./tempo";

// Canais animados por mola, com antecipacao e acompanhamento.
// Tudo e funcao pura de (frame, fps, chaves): deterministico e sem estado.

/** Presets de "peso" do movimento (caracteristica do personagem, nao do tempo da cena). */
export const MOLAS = {
  /** Rapida, quase sem quique: olhos, troca de pose curta. */
  rapida: { damping: 20, stiffness: 260, mass: 0.5 },
  /** Com overshoot visivel: gestos expressivos, acompanhamento. */
  elastica: { damping: 9, stiffness: 170, mass: 0.7 },
  /** Lenta e pesada: corpo inteiro, quedas. */
  pesada: { damping: 18, stiffness: 90, mass: 1.3 },
  /** Pouco amortecimento, balanca varias vezes: movimento secundario (cabelo). */
  solta: { damping: 5, stiffness: 140, mass: 0.5 },
} as const;
export type NomeMola = keyof typeof MOLAS;

/**
 * Uma mudanca de alvo de um canal.
 * `em`: segundos (da cena) em que a mola SAI do lugar. `antecipacao`: fracao do
 * deslocamento usada como recuo no sentido contrario, durante `antecipacaoSegundos`
 * ANTES de `em` (0 = sem antecipacao).
 */
export type ChaveMola = {
  em: number;
  valor: number;
  mola?: NomeMola;
  antecipacao?: number;
  antecipacaoSegundos?: number;
};

const molaFrames = (frames: number, fps: number, nome: NomeMola) =>
  frames <= 0 ? 0 : spring({ frame: frames, fps, config: MOLAS[nome] });

/**
 * Valor do canal no frame. Cada chave SOMA `delta * mola(frame - inicio)`,
 * entao uma chave nova interrompe a anterior sem salto (o canal "puxa" para o
 * novo alvo de onde estiver). A antecipacao e um recuo que cresce suave antes
 * de `em` e se desfaz junto com a mola.
 */
export const canalMola = (
  frame: number,
  fps: number,
  inicial: number,
  chaves: ChaveMola[],
  molaPadrao: NomeMola = "rapida",
): number => {
  let valor = inicial;
  let anterior = inicial;
  for (const c of chaves) {
    const delta = c.valor - anterior;
    anterior = c.valor;
    const nome = c.mola ?? molaPadrao;
    const f0 = c.em * fps;
    const m = molaFrames(frame - f0, fps, nome);
    valor += delta * m;
    const ant = c.antecipacao ?? 0;
    const antFrames = (c.antecipacaoSegundos ?? 0) * fps;
    if (ant > 0 && antFrames > 0) {
      const fase = frame < f0 ? suave((frame - (f0 - antFrames)) / antFrames) : 1 - m;
      valor -= delta * ant * clamp(fase, 0, 1);
    }
  }
  return valor;
};

/**
 * Segundos que a mola leva para assentar. Use para que um movimento TERMINE
 * antes de uma palavra: em = instanteDaPalavra - duracaoMola(...).
 */
export const duracaoMola = (fps: number, nome: NomeMola, limiar = 0.01): number =>
  measureSpring({ fps, config: MOLAS[nome], threshold: limiar }) / fps;

/** Velocidade (unidades por frame) de qualquer canal que seja funcao do frame. */
export const velocidade = (f: (frame: number) => number, frame: number) => f(frame) - f(frame - 1);

/** Aceleracao (unidades por frame^2). */
export const aceleracao = (f: (frame: number) => number, frame: number) =>
  f(frame) - 2 * f(frame - 1) + f(frame - 2);
