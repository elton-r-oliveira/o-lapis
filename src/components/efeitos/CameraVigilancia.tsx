import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { TempoDeslocado } from "../../animacao/TempoDeslocado";
import { ImpactoStoryboard, tremidaImpacto } from "../../animacao/impacto";
import { FONTE_MONO } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";
import { ALTURA_PALCO, LARGURA_PALCO } from "../camera/Camera2D";

// Imagem de CAMERA DE VIGILANCIA (ep. 4, a perseguicao nos corredores). Por
// fora da cena: o conteudo anda em DEGRAUS (a camera grava poucos quadros por
// segundo: cada quadro gravado fica na tela varios quadros do video), por cima
// vao o escurecido, linhas de varredura, granulado, uma faixa clara rolando,
// a vinheta dos cantos, a borda arredondada da lente e os textos da camera
// (nome, REC piscando, data e hora andando). No inicio, uns quadros de chiado
// (a troca de sinal do corte). So tokens da paleta: sem vermelho (o vermelho e
// so da magia); o REC pisca em branco. Tudo funcao do quadro.

export type VigilanciaStoryboard = {
  semente: string;
  /** Nome da camera no canto de cima (ex.: "CAM 04"). */
  nome: string;
  /** Legenda pequena embaixo do nome (ex.: "CORREDOR B2"). */
  local?: string;
  /** Data no canto de baixo (texto pronto, ex.: "12-03-2026"). */
  data: string;
  /** Hora no INICIO da cena ("hh:mm:ss"); os segundos andam com o tempo da cena. */
  relogio: string;
  /** Quadros por segundo da gravacao: o conteudo anda em degraus (ex.: 10 ou 12). */
  quadrosPorSegundo: number;
  /** Quadros de chiado (troca de sinal) no inicio. 0 = corte limpo. */
  chiadoQuadros: number;
  /** Escurecido geral por cima (0 a 1). */
  escurecer: number;
  linhas: { espacoPx: number; alturaPx: number; opacidade: number };
  granulado: { pontos: number; opacidade: number };
  /** Vinheta dos cantos (opacidade maxima do escuro nas bordas). */
  vinheta: number;
  /** Faixa clara rolando para baixo (o "rolo" da imagem). */
  faixa?: { alturaPx: number; opacidade: number; cicloSegundos: number };
  /** Raio da borda arredondada (lente/monitor), px. 0 = sem. */
  cantosPx: number;
  /** Tamanho do texto (px). */
  textoPx: number;
  /** Piscadas da bolinha do REC por segundo (padrao 1: acesa meio segundo, apagada meio). */
  recPorSegundo?: number;
  /** Tranco horizontal da imagem logo depois do chiado: quantos quadros e ate quantos px (padrao 2 e 40). */
  tranco?: { quadros: number; px: number };
};

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** "hh:mm:ss" + segundos inteiros. */
export const horaMais = (relogio: string, segundos: number): string => {
  const [h, m, s] = relogio.split(":").map((v) => parseInt(v, 10) || 0);
  const total = (((h * 3600 + m * 60 + s + Math.floor(segundos)) % 86400) + 86400) % 86400;
  return `${doisDigitos(Math.floor(total / 3600))}:${doisDigitos(Math.floor((total % 3600) / 60))}:${doisDigitos(total % 60)}`;
};

/** Quadro do conteudo (em degraus) para um quadro do video. */
export const quadroGravado = (frame: number, fps: number, qps: number) => {
  if (qps <= 0 || qps >= fps) return frame;
  return Math.round(Math.floor((frame * qps) / fps) * (fps / qps));
};

const Texto: React.FC<{
  x: number;
  y: number;
  ancora?: "start" | "end";
  tamanho: number;
  children: React.ReactNode;
}> = ({ x, y, ancora = "start", tamanho, children }) => (
  <g fontFamily={FONTE_MONO.familia} fontWeight={FONTE_MONO.peso} fontSize={tamanho} textAnchor={ancora}>
    {/* sombra grafite deslocada e o texto em papel por cima */}
    <text x={x + tamanho * 0.06} y={y + tamanho * 0.06} fill={PALETA.grafiteEscuro}>
      {children}
    </text>
    <text x={x} y={y} fill={PALETA.papel}>
      {children}
    </text>
  </g>
);

/** Escala da imagem gravada na tela (a lente "estoura" um pouco as bordas). */
export const ESCALA_IMAGEM = 1.03;

/**
 * Quadro do conteudo (o que a camera grava) para um quadro do video: em
 * degraus e, no impacto, parado no quadro do golpe por `congelaSegundos`
 * (depois segue de onde o tempo real esta).
 */
export const quadroDoConteudoVigilancia = (
  frame: number,
  fps: number,
  v: VigilanciaStoryboard,
  impacto?: ImpactoStoryboard,
) => {
  if (impacto && impacto.congelaSegundos > 0) {
    const f0 = Math.round(impacto.em * fps);
    if (frame >= f0 && frame < f0 + Math.round(impacto.congelaSegundos * fps)) return f0;
  }
  return quadroGravado(frame, fps, v.quadrosPorSegundo);
};

export const CameraVigilancia: React.FC<{
  vigilancia: VigilanciaStoryboard;
  /** Impacto de HQ (a trombada): congela a imagem uns quadros e treme. */
  impacto?: ImpactoStoryboard;
  children: React.ReactNode;
}> = ({ vigilancia: v, impacto, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const gravado = quadroDoConteudoVigilancia(frame, fps, v, impacto);
  const tr0 = impacto ? tremidaImpacto(t, impacto) : { dx: 0, dy: 0, graus: 0, zoom: 1 };
  const W = LARGURA_PALCO;
  const H = ALTURA_PALCO;
  const id = `vig-${v.semente}`;
  const chiado = frame < v.chiadoQuadros;

  // granulado: muda a cada quadro GRAVADO
  const grao: React.ReactNode[] = [];
  for (let i = 0; i < v.granulado.pontos; i++) {
    const s = `${v.semente}-grao-${gravado}-${i}`;
    const x = random(`${s}-x`) * W;
    const y = random(`${s}-y`) * H;
    const w = 2 + random(`${s}-w`) * 5;
    grao.push(
      <rect
        key={i}
        x={x}
        y={y}
        width={w}
        height={2 + random(`${s}-h`) * 2}
        fill={random(`${s}-c`) < 0.5 ? PALETA.branco : PALETA.grafiteEscuro}
      />,
    );
  }

  // chiado: faixas horizontais de ruido cobrindo a tela
  const faixasChiado: React.ReactNode[] = [];
  if (chiado) {
    let y = 0;
    let i = 0;
    while (y < H) {
      const s = `${v.semente}-chiado-${frame}-${i}`;
      const h = 6 + random(`${s}-h`) * 40;
      const r = random(`${s}-c`);
      faixasChiado.push(
        <rect
          key={i}
          x={0}
          y={y}
          width={W}
          height={h}
          fill={r < 0.33 ? PALETA.grafiteEscuro : r < 0.66 ? PALETA.grafite : PALETA.grafiteClaro}
          opacity={0.85 + 0.15 * random(`${s}-o`)}
        />,
      );
      y += h;
      i++;
    }
  }
  // tranco horizontal da imagem nos quadros logo depois do chiado
  const tr = v.tranco ?? { quadros: 2, px: 40 };
  const tranco =
    frame < v.chiadoQuadros + tr.quadros ? (random(`${v.semente}-tranco-${frame}`) - 0.5) * tr.px : 0;

  const faixa = v.faixa;
  const yFaixa = faixa
    ? ((((gravado / fps) % faixa.cicloSegundos) + faixa.cicloSegundos) % faixa.cicloSegundos) / faixa.cicloSegundos * (H + faixa.alturaPx) - faixa.alturaPx
    : 0;
  const rec = Math.floor(t * 2 * (v.recPorSegundo ?? 1)) % 2 === 0;
  const m = 70; // margem dos textos
  const T = v.textoPx;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.grafiteEscuro }}>
      <AbsoluteFill
        style={{
          transform: `translate(${tranco + tr0.dx}px, ${tr0.dy}px) rotate(${tr0.graus}deg) scale(${ESCALA_IMAGEM * tr0.zoom})`,
        }}
      >
        <TempoDeslocado quadros={frame - gravado}>{children}</TempoDeslocado>
      </AbsoluteFill>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id={`${id}-linhas`} width={W} height={v.linhas.espacoPx} patternUnits="userSpaceOnUse">
            <rect x={0} y={0} width={W} height={v.linhas.alturaPx} fill={PALETA.grafiteEscuro} />
          </pattern>
          <radialGradient id={`${id}-vinheta`} cx="50%" cy="50%" r="75%">
            <stop offset="55%" stopColor={PALETA.grafiteEscuro} stopOpacity={0} />
            <stop offset="100%" stopColor={PALETA.grafiteEscuro} stopOpacity={v.vinheta} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={W} height={H} fill={PALETA.grafiteEscuro} opacity={v.escurecer} />
        {faixa ? (
          <rect x={0} y={yFaixa} width={W} height={faixa.alturaPx} fill={PALETA.papel} opacity={faixa.opacidade} />
        ) : null}
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-linhas)`} opacity={v.linhas.opacidade} />
        <g opacity={v.granulado.opacidade}>{grao}</g>
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-vinheta)`} />
        {faixasChiado}
        {/* borda arredondada da lente/monitor */}
        {v.cantosPx > 0 ? (
          <path
            d={`M 0 0 L ${W} 0 L ${W} ${H} L 0 ${H} Z M ${v.cantosPx} 6 L ${W - v.cantosPx} 6 Q ${W - 6} 6 ${W - 6} ${v.cantosPx} L ${W - 6} ${H - v.cantosPx} Q ${W - 6} ${H - 6} ${W - v.cantosPx} ${H - 6} L ${v.cantosPx} ${H - 6} Q 6 ${H - 6} 6 ${H - v.cantosPx} L 6 ${v.cantosPx} Q 6 6 ${v.cantosPx} 6 Z`}
            fill={PALETA.grafiteEscuro}
            fillRule="evenodd"
          />
        ) : null}
        {/* textos da camera */}
        <Texto x={m} y={m + T * 0.8} tamanho={T}>
          {v.nome}
        </Texto>
        {v.local ? (
          <Texto x={m} y={m + T * 1.6} tamanho={T * 0.6}>
            {v.local}
          </Texto>
        ) : null}
        {rec ? <circle cx={W - m - T * 1.72} cy={m + T * 0.52} r={T * 0.26} fill={PALETA.branco} /> : null}
        <Texto x={W - m} y={m + T * 0.8} ancora="end" tamanho={T}>
          REC
        </Texto>
        <Texto x={m} y={H - m} tamanho={T * 0.8}>
          {v.data}
        </Texto>
        <Texto x={W - m} y={H - m} ancora="end" tamanho={T * 0.8}>
          {horaMais(v.relogio, t)}
        </Texto>
      </svg>
    </AbsoluteFill>
  );
};
