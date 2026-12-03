import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { InicioCenaSegundos } from "../../tempoCena";
import {
  BRACO_ABERTURA,
  BRACO_LEVANTADO,
  MascoteCoelho,
  MascoteCoelhoProps,
} from "./MascoteCoelho";

// Mascote com animacoes de espera (idle: respiracao, balanco, aceno) e gestos
// (palmas, pulinho, inclinarCorpo, maosNosOlhos, inclinarCabeca).
// Excecao da regra 6: idle e lento e continuo. Nenhum tempo, amplitude ou
// contagem fixos aqui; tudo vem de `animacao`, lida do storyboard. As poses
// (onde a mao fica) sao constantes de POSE em MascoteCoelho. O frame e relativo
// ao inicio da cena (dentro de <Series.Sequence>). Olhos nunca piscam e o
// sorriso fica fixo: nenhum gesto mexe na expressao.
// `pose` ("empe" | "sentado") e repassada a MascoteCoelho. Sentado: pulinho e
// ignorado; balanco e inclinarCorpo giram so o tronco com pivo no assento;
// respiracao, aceno, palmas, maosNosOlhos e inclinarCabeca funcionam igual.

export type GestoMascote =
  /** As duas maos se encontram na frente do peito `vezes` vezes. Pulso: sai e volta a pose neutra. */
  | { tipo: "palmas"; inicioSegundos: number; duracaoSegundos: number; vezes: number }
  /** O mascote inteiro sobe `altura` (unidades do mascote, altura total ~4.1) e volta. Ignorado com pose "sentado". */
  | { tipo: "pulinho"; inicioSegundos: number; duracaoSegundos: number; altura: number }
  /** Inclina pro lado e volta, pivo nos pes (sentado: so o tronco, pivo no assento). Angulo positivo = anti-horario (para a esquerda da tela). */
  | { tipo: "inclinarCorpo"; inicioSegundos: number; duracaoSegundos: number; anguloGraus: number }
  /**
   * As maos sobem e cobrem os olhos em [inicio, inicio+subida], ficam ate
   * `fimSegundos` (null = ate o fim da cena) e descem em `descidaSegundos`.
   * subida = 0 e inicio = 0: a cena ja comeca com as maos nos olhos.
   */
  | {
      tipo: "maosNosOlhos";
      inicioSegundos: number;
      subidaSegundos: number;
      fimSegundos: number | null;
      descidaSegundos: number;
    }
  /** Leva a inclinacao da cabeca do valor atual (prop base) ate `valor` (0-1) e mantem. */
  | { tipo: "inclinarCabeca"; inicioSegundos: number; duracaoSegundos: number; valor: number };

export type AnimacaoMascote = {
  /** amplitude em unidades do mascote (altura total ~4.1). */
  respiracao: { amplitude: number; cicloSegundos: number };
  /** rotacao em Z com pivo nos pes (sentado: so o tronco, pivo no assento). */
  balanco: { anguloGraus: number; cicloSegundos: number };
  aceno?: {
    /** janela do aceno, relativa ao inicio da cena */
    inicioSegundos: number;
    fimSegundos: number;
    /** quantas vezes o braco balanca */
    balancos: number;
    /** tempo para levantar e tambem para descer o braco */
    subidaSegundos: number;
    /** amplitude do balanco do braco levantado */
    amplitudeGraus: number;
  };
  /**
   * Gestos, em qualquer ordem. Regra de sobreposicao:
   *  - pulinho e inclinarCorpo SOMAM (entre si, com a respiracao e o balanco);
   *  - bracos em camadas fixas: aceno < palmas < maosNosOlhos (a camada de
   *    cima vence quando o peso dela chega a 1, com transicao suave);
   *  - dois gestos do MESMO tipo ativos ao mesmo tempo: o ultimo da lista vence
   *    (inclinarCabeca parte do valor deixado pelo anterior).
   */
  gestos?: GestoMascote[];
};

const GRAUS = Math.PI / 180;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// Suavizacao com velocidade zero nas pontas.
const suave = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
// Onda 0 -> 1 -> 0 por ciclo, comecando em repouso.
const ciclo = (t: number, cicloSegundos: number) =>
  cicloSegundos > 0 ? (1 - Math.cos((2 * Math.PI * t) / cicloSegundos)) / 2 : 0;
// Fracao 0-1 de uma janela [inicio, inicio+duracao]; null fora dela.
const fracao = (t: number, inicio: number, duracao: number): number | null => {
  if (duracao <= 0 || t < inicio || t > inicio + duracao) return null;
  return (t - inicio) / duracao;
};

/**
 * Angulo do braco direito (rad) no tempo t (s, relativo a cena).
 * Fases:
 *  1. antes de inicio: braco parado (BRACO_ABERTURA);
 *  2. [inicio, inicio + subida]: levanta ate BRACO_LEVANTADO (suave);
 *  3. [inicio + subida, fim]: `balancos` oscilacoes completas de
 *     +-amplitudeGraus em torno do braco levantado (tempo suavizado nas
 *     pontas para emendar sem tranco com a subida e a descida);
 *  4. [fim, fim + subida]: desce suave ate BRACO_ABERTURA;
 *  5. depois: braco parado.
 */
export const anguloAceno = (
  t: number,
  aceno: NonNullable<AnimacaoMascote["aceno"]>,
): number => {
  const {
    inicioSegundos,
    fimSegundos,
    balancos,
    subidaSegundos,
    amplitudeGraus,
  } = aceno;
  const subida = Math.max(1e-6, subidaSegundos);
  const elevacao =
    t < fimSegundos
      ? suave((t - inicioSegundos) / subida)
      : 1 - suave((t - fimSegundos) / subida);

  const inicioBalanco = inicioSegundos + subida;
  const duracaoBalanco = fimSegundos - inicioBalanco;
  let oscilacao = 0;
  if (duracaoBalanco > 0 && t > inicioBalanco && t < fimSegundos) {
    const u = suave((t - inicioBalanco) / duracaoBalanco);
    oscilacao = Math.sin(2 * Math.PI * balancos * u);
  }

  return (
    BRACO_ABERTURA +
    elevacao * (BRACO_LEVANTADO - BRACO_ABERTURA) +
    oscilacao * amplitudeGraus * GRAUS
  );
};

/**
 * Palmas em u (0-1 da janela). A janela e dividida em `vezes + 1` ciclos
 * iguais: meio ciclo para levar as maos ate a frente do peito (abertas),
 * `vezes` ciclos abre -> fecha -> abre, meio ciclo para voltar. O contato e
 * seco (|cos|): as maos batem no meio de cada ciclo.
 */
export const poseDePalmas = (
  u: number,
  vezes: number,
): { peso: number; abertura: number } => {
  const n = Math.max(1, Math.round(vezes));
  const c = 1 / (n + 1);
  if (u < c / 2) return { peso: suave(u / (c / 2)), abertura: 1 };
  if (u > 1 - c / 2) return { peso: 1 - suave((u - (1 - c / 2)) / (c / 2)), abertura: 1 };
  const v = (u - c / 2) / c; // ciclos desde que as maos chegaram
  return { peso: 1, abertura: Math.abs(Math.cos(Math.PI * v)) };
};

/** Peso 0-1 das maos nos olhos no tempo t (fim null = ate o fim da cena). */
export const pesoMaosNosOlhos = (
  t: number,
  g: Extract<GestoMascote, { tipo: "maosNosOlhos" }>,
): number => {
  const subida = (x: number) =>
    g.subidaSegundos > 0
      ? suave((x - g.inicioSegundos) / g.subidaSegundos)
      : x >= g.inicioSegundos
        ? 1
        : 0;
  const fim = g.fimSegundos ?? Infinity;
  if (t < fim) return subida(t);
  // Desce a partir de onde estava no fim (se o fim cair durante a subida).
  const noFim = subida(fim);
  const descida =
    g.descidaSegundos > 0 ? suave((t - fim) / g.descidaSegundos) : 1;
  return noFim * (1 - descida);
};

export const MascoteAnimado: React.FC<
  MascoteCoelhoProps & {
    animacao: AnimacaoMascote;
    /**
     * Rosto sombrio, 0 a 1 (padrao 0). Repassado sem mudanca a MascoteCoelho:
     * quem anima o valor e a cena (do storyboard), nao este componente.
     */
    sombrio?: number;
  }
> = ({ animacao, inclinacaoCabeca = 0, sombrio = 0, ...props }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Ciclos de espera usam o tempo do video inteiro: continuam sem emenda nos cortes.
  const tIdle = t + React.useContext(InicioCenaSegundos);
  const { respiracao, balanco, aceno, gestos = [] } = animacao;

  const deslocamentoY =
    respiracao.amplitude * ciclo(tIdle, respiracao.cicloSegundos);
  let anguloBalanco =
    balanco.cicloSegundos > 0
      ? balanco.anguloGraus *
        GRAUS *
        Math.sin((2 * Math.PI * tIdle) / balanco.cicloSegundos)
      : 0;

  let alturaPulo = 0;
  let pesoPalmas = 0;
  let aberturaPalmas = 0;
  let pesoOlhos = 0;
  let inclinacao = inclinacaoCabeca;

  for (const g of gestos) {
    switch (g.tipo) {
      case "palmas": {
        const u = fracao(t, g.inicioSegundos, g.duracaoSegundos);
        if (u !== null) {
          const pose = poseDePalmas(u, g.vezes);
          pesoPalmas = pose.peso;
          aberturaPalmas = pose.abertura;
        }
        break;
      }
      case "pulinho": {
        // Parabola de pulo: sai do chao com velocidade, pico no meio, cai seco.
        const u = fracao(t, g.inicioSegundos, g.duracaoSegundos);
        if (u !== null) alturaPulo += g.altura * 4 * u * (1 - u);
        break;
      }
      case "inclinarCorpo": {
        // Vai e volta suave: sin^2, pico no meio da janela.
        const u = fracao(t, g.inicioSegundos, g.duracaoSegundos);
        if (u !== null) {
          anguloBalanco += g.anguloGraus * GRAUS * Math.sin(Math.PI * u) ** 2;
        }
        break;
      }
      case "maosNosOlhos": {
        const w = pesoMaosNosOlhos(t, g);
        if (w > 0) pesoOlhos = w;
        break;
      }
      case "inclinarCabeca": {
        if (t >= g.inicioSegundos) {
          const u =
            g.duracaoSegundos > 0
              ? suave((t - g.inicioSegundos) / g.duracaoSegundos)
              : 1;
          inclinacao += (g.valor - inclinacao) * u;
        }
        break;
      }
    }
  }

  return (
    <MascoteCoelho
      {...props}
      sombrio={sombrio}
      inclinacaoCabeca={inclinacao}
      deslocamentoY={deslocamentoY}
      alturaPulo={alturaPulo}
      anguloBalanco={anguloBalanco}
      anguloBracoDireito={aceno ? anguloAceno(t, aceno) : BRACO_ABERTURA}
      anguloBracoEsquerdo={BRACO_ABERTURA}
      pesoPalmas={pesoPalmas}
      aberturaPalmas={aberturaPalmas}
      pesoMaosNosOlhos={pesoOlhos}
    />
  );
};
