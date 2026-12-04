import React, { useContext } from "react";
import { noise2D } from "@remotion/noise";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { InicioCenaSegundos } from "../../tempoCena";

// Camera 2D: um <g> com pan, zoom e rotacao minima sobre o palco (SVG 1080x1920).
// Regra da serie (HISTORIA.md): a camera nunca fica parada, mas o movimento e
// SUTIL e LENTO. Alem da passagem de `de` para `para`, ha sempre uma deriva de
// ruido bem pequena, para a camera "respirar" mesmo sem enquadramento novo.
// Nenhum valor de tempo ou amplitude fixo aqui: tudo vem do storyboard.

export type Enquadramento = {
  /** Ponto do palco (px) que fica no centro do quadro. */
  x: number;
  y: number;
  /** 1 = palco inteiro. */
  zoom: number;
  rotacaoGraus?: number;
};

export type CameraStoryboard = {
  de: Enquadramento;
  /** Padrao: igual a `de` (so a deriva mexe a camera). */
  para?: Enquadramento;
  /** Janela da passagem de `de` para `para`, em segundos da cena (padrao: a cena toda). */
  inicioSegundos?: number;
  /**
   * Curva da passagem de `de` para `para`. "suave" (padrao): sai e chega devagar.
   * "linear": velocidade constante (para acompanhar uma caminhada).
   */
  curva?: CurvaCamera;
  fimSegundos?: number;
  /** Deriva continua de ruido: deslocamento maximo (px), giro maximo e periodo aproximado. */
  deriva: Deriva;
  /**
   * Cortes dentro da cena: a partir de `em` (segundos da cena) vale este plano,
   * com sua propria passagem de `de` para `para` ate o proximo plano (ou o fim).
   * Antes do primeiro plano vale o enquadramento de cima (de/para).
   */
  planos?: PlanoCamera[];
  /**
   * Semente da deriva. Cenas seguidas com a MESMA semente tem deriva continua
   * atraves do corte (a deriva usa o tempo do episodio). Padrao: id da cena.
   */
  semente?: string;
};

export type Deriva = { amplitudePx: number; grausMax: number; cicloSegundos: number };
export type CurvaCamera = "suave" | "linear";

export type PlanoCamera = {
  em: number;
  de: Enquadramento;
  para?: Enquadramento;
  /** Deriva propria do plano (ex.: menor num close). Padrao: a da camera. */
  deriva?: Deriva;
  /** Curva da passagem do plano (padrao "suave"). */
  curva?: CurvaCamera;
};

export const LARGURA_PALCO = 1080;
export const ALTURA_PALCO = 1920;

export const Camera2D: React.FC<{
  camera: CameraStoryboard;
  /** Semente da deriva (use o id da cena). */
  semente: string;
  /** Duracao da cena (s). Padrao: a da Sequence (que pode incluir a sobra de uma transicao). */
  duracaoSegundos?: number;
  children: React.ReactNode;
}> = ({ camera, semente, duracaoSegundos, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  // plano ativo (corte seco no `em` de cada plano)
  const planos = camera.planos ?? [];
  const iPlano = planos.reduce((acc, p, i) => (t >= p.em ? i : acc), -1);
  const plano = iPlano >= 0 ? planos[iPlano] : null;
  const fimCena = duracaoSegundos ?? durationInFrames / fps;
  const de = plano ? plano.de : camera.de;
  const para = plano ? (plano.para ?? plano.de) : (camera.para ?? camera.de);
  const ini = plano ? plano.em : (camera.inicioSegundos ?? 0);
  const fim = plano
    ? (planos[iPlano + 1]?.em ?? fimCena)
    : (camera.fimSegundos ?? (planos[0]?.em ?? fimCena));
  const curva = (plano ? plano.curva : camera.curva) ?? "suave";
  const opcoes = {
    easing: curva === "linear" ? Easing.linear : Easing.inOut(Easing.sin),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const passo = (a: number, b: number) =>
    fim > ini ? interpolate(t, [ini, fim], [a, b], opcoes) : b;

  const { amplitudePx, grausMax, cicloSegundos } = plano?.deriva ?? camera.deriva;
  // deriva no tempo do EPISODIO: continua atraves dos cortes
  const tAbs = useContext(InicioCenaSegundos) + t;
  const u = cicloSegundos > 0 ? tAbs / cicloSegundos : 0;
  const sem = camera.semente ?? semente;
  const dx = noise2D(`${sem}-x`, u, 0) * amplitudePx;
  const dy = noise2D(`${sem}-y`, u, 0) * amplitudePx;
  const dr = noise2D(`${sem}-r`, u, 0) * grausMax;

  const x = passo(de.x, para.x) + dx;
  const y = passo(de.y, para.y) + dy;
  const zoom = passo(de.zoom, para.zoom);
  const rot = passo(de.rotacaoGraus ?? 0, para.rotacaoGraus ?? 0) + dr;

  return (
    <g
      transform={`translate(${LARGURA_PALCO / 2} ${ALTURA_PALCO / 2}) rotate(${rot}) scale(${zoom}) translate(${-x} ${-y})`}
    >
      {children}
    </g>
  );
};
