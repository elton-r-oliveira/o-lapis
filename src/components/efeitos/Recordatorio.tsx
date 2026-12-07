import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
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
  /** Estalo no fim da entrada: escala horizontal pose a pose (12 poses/s), depois 1. */
  estalo: number[];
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
  const chars = Array.from(r.texto);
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
      <text
        x={0}
        y={r.fontePx * 0.36}
        fontFamily={FONTE_HQ.familia}
        fontWeight={FONTE_HQ.peso}
        fontSize={r.fontePx}
        textAnchor="middle"
        fill={PALETA.grafiteEscuro}
      >
        {/* as letras ainda nao escritas ocupam o lugar (o texto nao anda) */}
        {chars.map((c, i) => (
          <tspan key={i} fillOpacity={i < mostradas ? 1 : 0}>
            {c}
          </tspan>
        ))}
      </text>
    </g>
  );
};
