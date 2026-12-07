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
   * "desacelera": ja sai andando e chega devagar (continuar um movimento que
   * vem do corte, ex.: a camera atravessando a parede).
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
  /** Acompanhar o personagem (pan lateral junto com ele); ver SeguirCamera. */
  seguir?: SeguirCamera;
  /**
   * Semente da deriva. Cenas seguidas com a MESMA semente tem deriva continua
   * atraves do corte (a deriva usa o tempo do episodio). Padrao: id da cena.
   */
  semente?: string;
};

export type Deriva = { amplitudePx: number; grausMax: number; cicloSegundos: number };

/**
 * Camera acompanhando o personagem (a cena informa onde ele esta: `alvo`).
 * O x do enquadramento passa a vir dele: o personagem fica a `fracaoAtras` da
 * largura do quadro contada da borda de TRAS (o lado de onde ele vem), com o
 * resto livre na frente do rosto. Quem vem atras dele (perseguidores) puxa o
 * enquadramento para caber, com `margemAtrasPx` de folga, ate `maxFracaoAtras`
 * (mais longe que isso fica fora do quadro). O movimento e a media do alvo nos
 * ultimos `suavizarSegundos` (pan macio, sem tranco quando ele vira). y e zoom
 * continuam vindo de de/para.
 */
export type SeguirCamera = {
  fracaoAtras: number;
  maxFracaoAtras: number;
  margemAtrasPx: number;
  suavizarSegundos: number;
  /**
   * Zoom pela velocidade do alvo (substitui o zoom de de/para): devagar =
   * `zoomLento`, rapido = `zoomRapido` (mais aberto), interpolado pela
   * velocidade media nos ultimos `suavizarSegundos` (afasta aos poucos).
   */
  zoomVelocidade?: {
    velocidadeLenta: number;
    velocidadeRapida: number;
    zoomLento: number;
    zoomRapido: number;
    suavizarSegundos: number;
  };
};

/** Onde esta o personagem seguido no instante t (segundos da cena). */
export type AlvoCamera = (t: number) => {
  x: number;
  /** Sentido do movimento (ou do ultimo): +1 direita, -1 esquerda. */
  sentido: number;
  /** Distancias (px do palco) de quem vem atras, ate a borda de tras de cada um. */
  atras: number[];
  /** Velocidade (px do palco/s), para zoom e efeitos de velocidade. */
  v?: number;
};
export type CurvaCamera = "suave" | "linear" | "desacelera";

export type PlanoCamera = {
  em: number;
  de: Enquadramento;
  para?: Enquadramento;
  /** Deriva propria do plano (ex.: menor num close). Padrao: a da camera. */
  deriva?: Deriva;
  /** Curva da passagem do plano (padrao "suave"). */
  curva?: CurvaCamera;
  /** Acompanhar o personagem neste plano (padrao: nao). */
  seguir?: SeguirCamera;
};

export const LARGURA_PALCO = 1080;
export const ALTURA_PALCO = 1920;

type PropsCamera2D = {
  camera: CameraStoryboard;
  /** Semente da deriva (use o id da cena). */
  semente: string;
  /** Duracao da cena (s). Padrao: a da Sequence (que pode incluir a sobra de uma transicao). */
  duracaoSegundos?: number;
  /** Personagem acompanhado nos planos com `seguir`. */
  alvo?: AlvoCamera;
};

export const Camera2D: React.FC<PropsCamera2D & { children: React.ReactNode }> = ({
  children,
  ...props
}) => <g transform={useTransformCamera2D(props)}>{children}</g>;

/**
 * O `transform` SVG da Camera2D neste quadro (o mesmo do <g> dela). Serve para
 * por na mesma camera algo que precisa ficar fora dela (ex.: o recorte de um
 * filtro de tela que vai por cima, sem a deriva).
 */
export const useTransformCamera2D = ({
  camera,
  semente,
  duracaoSegundos,
  alvo,
}: PropsCamera2D): string => {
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
    easing:
      curva === "linear"
        ? Easing.linear
        : curva === "desacelera"
          ? Easing.out(Easing.quad)
          : Easing.inOut(Easing.sin),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;
  const passoEm = (tt: number, a: number, b: number) =>
    fim > ini ? interpolate(tt, [ini, fim], [a, b], opcoes) : b;
  const passo = (a: number, b: number) => passoEm(t, a, b);

  const { amplitudePx, grausMax, cicloSegundos } = plano?.deriva ?? camera.deriva;
  // deriva no tempo do EPISODIO: continua atraves dos cortes
  const tAbs = useContext(InicioCenaSegundos) + t;
  const u = cicloSegundos > 0 ? tAbs / cicloSegundos : 0;
  const sem = camera.semente ?? semente;
  const dx = noise2D(`${sem}-x`, u, 0) * amplitudePx;
  const dy = noise2D(`${sem}-y`, u, 0) * amplitudePx;
  const dr = noise2D(`${sem}-r`, u, 0) * grausMax;

  const seguir = plano ? plano.seguir : camera.seguir;
  // zoom no instante tt: de/para, ou pela velocidade do alvo (seguir.zoomVelocidade)
  const zv = seguir?.zoomVelocidade;
  const zoomEm = (tt: number) => {
    if (!zv || !alvo) return passoEm(tt, de.zoom, para.zoom);
    const M = 12;
    let v = 0;
    for (let i = 0; i < M; i++) v += alvo(tt - (zv.suavizarSegundos * (i + 0.5)) / M).v ?? 0;
    v /= M;
    const u = Math.max(
      0,
      Math.min(1, (v - zv.velocidadeLenta) / Math.max(1e-3, zv.velocidadeRapida - zv.velocidadeLenta)),
    );
    // suave nas pontas: o zoom sai e chega devagar
    const s = u * u * (3 - 2 * u);
    return zv.zoomLento + (zv.zoomRapido - zv.zoomLento) * s;
  };
  let xBase = passo(de.x, para.x);
  if (seguir && alvo) {
    // x que poe o alvo na fracao certa do quadro, no instante tt
    const desejado = (tt: number) => {
      const a = alvo(tt);
      const W = LARGURA_PALCO / zoomEm(tt);
      const f0 = seguir.fracaoAtras;
      const fMax = Math.max(f0, seguir.maxFracaoAtras);
      let f = f0;
      for (const d of a.atras) {
        if (d <= 0) continue;
        const precisa = Math.min(fMax, (d + seguir.margemAtrasPx) / W);
        // quem esta longe demais para caber entra aos poucos (sem pulo)
        const peso = Math.max(0, Math.min(1, (fMax * W - seguir.margemAtrasPx - d) / (0.25 * W) + 1));
        f = Math.max(f, f0 + (precisa - f0) * peso);
      }
      return a.x + (0.5 - f) * W * a.sentido;
    };
    const N = 16;
    const janela = Math.max(0, Math.min(seguir.suavizarSegundos, t - ini));
    let soma = 0;
    for (let i = 0; i < N; i++) soma += desejado(t - (janela * (i + 0.5)) / N);
    xBase = soma / N;
  }
  const x = xBase + dx;
  const y = passo(de.y, para.y) + dy;
  const zoom = zoomEm(t);
  const rot = passo(de.rotacaoGraus ?? 0, para.rotacaoGraus ?? 0) + dr;

  return `translate(${LARGURA_PALCO / 2} ${ALTURA_PALCO / 2}) rotate(${rot}) scale(${zoom}) translate(${-x} ${-y})`;
};
