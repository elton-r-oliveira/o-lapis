import React from "react";
import { random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { FONTE_HQ } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";

// Recordatorio de HQ (ep. 5): a caixa retangular do narrador de quadrinho
// ("CONTINUA..."), branca com borda grossa de grafite e uma sombra chapada
// deslocada. Entra deslizando de um lado (com um pequeno estalo no fim) e o
// texto aparece letra por letra, como datilografado. Por cima da imagem.

export type RecordatorioStoryboard = {
  semente: string;
  em: number;
  /** Ausente = fica ate o fim da cena. */
  ate?: number;
  texto: string;
  /** Centro e tamanho da caixa parada (palco, px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  fontePx: number;
  anguloGraus?: number;
  /** De onde entra (-1 esquerda, +1 direita, 0 = so o estalo, sem deslizar) e em quanto tempo. */
  entraDe: -1 | 0 | 1;
  entradaSegundos: number;
  /** Texto letra por letra depois que a caixa assenta (segundos por letra; 0 = tudo de uma vez). */
  segundosPorLetra: number;
  bordaPx: number;
  sombraPx: number;
  /** Texto em varias linhas ("\n" no texto): distancia entre linhas (fracao da letra, padrao 1.05). */
  entrelinha?: number;
  /** Estalo no fim da entrada: escala horizontal pose a pose (12 poses/s), depois 1. */
  estalo: number[];
  /**
   * Ep. 7 ("FIM?"): um "?" que entra com pop de HQ em `interrogacaoEm`, logo
   * depois da palavra. `interrogacao`: posicao do "?" relativa ao centro da
   * caixa (px), tamanho relativo a `fontePx`, giro, mola do pop, tremidinho e
   * linhas de impacto curtas. Mesma fonte e cor do texto (texto, nao path).
   */
  interrogacaoEm?: number;
  interrogacao?: {
    dx: number;
    dy: number;
    escala: number;
    anguloGraus: number;
    mola: { damping: number; stiffness: number; mass: number };
    tremido: { px: number; segundos: number };
    linhas: { quantas: number; raioPx: number; comprimentoPx: number; segundos: number };
  };
};

/** O "?" com pop (mola com overshoot, tremidinho e linhas de impacto). */
const Interrogacao: React.FC<{ r: RecordatorioStoryboard; t: number; fps: number }> = ({ r, t, fps }) => {
  const q = r.interrogacao;
  if (!q || r.interrogacaoEm === undefined || t < r.interrogacaoEm) return null;
  const d = t - r.interrogacaoEm;
  const k = spring({ frame: Math.round(d * fps), fps, config: q.mola });
  const quadro = Math.floor(t * 15);
  const a = d < q.tremido.segundos ? q.tremido.px * (1 - d / q.tremido.segundos) : 0;
  const tx = (random(`${r.semente}-q-x-${quadro}`) - 0.5) * 2 * a;
  const ty = (random(`${r.semente}-q-y-${quadro}`) - 0.5) * 2 * a;
  const f = r.fontePx * q.escala;
  const L = q.linhas;
  const uL = d / Math.max(1e-3, L.segundos);
  return (
    <g transform={`translate(${q.dx + tx} ${q.dy + ty}) rotate(${q.anguloGraus})`}>
      {uL < 1
        ? Array.from({ length: L.quantas }, (_, i) => {
            const ang = (i / L.quantas) * Math.PI * 2 + 0.3;
            const r0 = L.raioPx * (0.8 + 0.5 * uL);
            const r1 = r0 + L.comprimentoPx * (1 - uL);
            const cy = -f * 0.3;
            return (
              <path
                key={i}
                d={`M ${(Math.cos(ang) * r0).toFixed(1)} ${(cy + Math.sin(ang) * r0).toFixed(1)} L ${(Math.cos(ang) * r1).toFixed(1)} ${(cy + Math.sin(ang) * r1).toFixed(1)}`}
                stroke={PALETA.grafiteEscuro}
                strokeWidth={8}
                strokeLinecap="round"
              />
            );
          })
        : null}
      <g transform={`scale(${k})`}>
        <text
          x={0}
          y={f * 0.36}
          fontFamily={FONTE_HQ.familia}
          fontWeight={FONTE_HQ.peso}
          fontSize={f}
          textAnchor="middle"
          fill={PALETA.grafiteEscuro}
        >
          ?
        </text>
      </g>
    </g>
  );
};

export const Recordatorio: React.FC<{ recordatorio: RecordatorioStoryboard }> = ({ recordatorio: r }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < r.em || (r.ate !== undefined && t >= r.ate)) return null;
  const d = t - r.em;
  const u = suave(Math.min(1, d / Math.max(1e-3, r.entradaSegundos)));
  const fora = 1400;
  const dx = r.entraDe * fora * (1 - u);
  // estalo no fim da entrada (estica na horizontal e volta)
  const pe = Math.floor((d - r.entradaSegundos) * 12);
  const k = d < r.entradaSegundos ? (r.entraDe === 0 ? 0.3 + 0.7 * u : 1) : (r.estalo[pe] ?? 1);
  const chars = Array.from(r.texto.replace(/\n/g, ""));
  // linhas (texto com "\n"); cada uma sabe onde comeca na contagem das letras
  let acum = 0;
  const linhas = r.texto.split("\n").map((l) => {
    const ln = { chars: Array.from(l), inicio: acum };
    acum += ln.chars.length;
    return ln;
  });
  const mostradas =
    d < r.entradaSegundos
      ? 0
      : r.segundosPorLetra > 0
        ? Math.min(chars.length, Math.floor((d - r.entradaSegundos) / r.segundosPorLetra) + 1)
        : chars.length;
  const W = r.largura;
  const H = r.altura;
  const giro = (random(`${r.semente}-giro`) - 0.5) * 2 + (r.anguloGraus ?? 0);
  return (
    <g transform={`translate(${r.x + dx} ${r.y}) rotate(${giro}) scale(${k} ${2 - k})`}>
      <rect x={-W / 2 + r.sombraPx} y={-H / 2 + r.sombraPx} width={W} height={H} fill={PALETA.grafiteEscuro} />
      <rect
        x={-W / 2}
        y={-H / 2}
        width={W}
        height={H}
        fill={PALETA.branco}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={r.bordaPx}
      />
      {/* uma linha por "\n" (ep. 6); as letras ainda nao escritas ocupam o lugar (o texto nao anda) */}
      {linhas.map((ln, j) => (
        <text
          key={j}
          x={0}
          y={r.fontePx * 0.36 + (j - (linhas.length - 1) / 2) * r.fontePx * (r.entrelinha ?? 1.05)}
          fontFamily={FONTE_HQ.familia}
          fontWeight={FONTE_HQ.peso}
          fontSize={r.fontePx}
          textAnchor="middle"
          fill={PALETA.grafiteEscuro}
        >
          {ln.chars.map((c, i) => (
            <tspan key={i} fillOpacity={ln.inicio + i < mostradas ? 1 : 0}>
              {c}
            </tspan>
          ))}
        </text>
      ))}
      <Interrogacao r={r} t={t} fps={fps} />
    </g>
  );
};

