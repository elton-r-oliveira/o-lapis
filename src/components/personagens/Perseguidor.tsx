import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Perseguidor (HISTORIA.md): figura de sobretudo e chapeu, SEM ROSTO, imovel.
// Silhueta em grafite (cabeca lisa, sem nenhum traco de rosto). A unica acao
// e virar a cabeca: sem rosto, a virada se le pela copa do chapeu, pela aba
// e pela gola, que passam para um lado. Origem no chao, entre os pes.

export type PerseguidorStoryboard = {
  x: number;
  y: number;
  escala: number;
  /** So aparece a partir deste instante (segundos da cena). */
  desde?: number;
  /**
   * Viradas de cabeca, em ordem: a partir de `em` (segundos da cena) a cabeca
   * vai para `para` (-1 esquerda da tela, 0 de frente, +1 direita) em `segundos`.
   */
  viradas?: { em: number; para: number; segundos: number }[];
};

const CASACO = "M -62 -330 L 62 -330 L 80 -100 L -80 -100 Z";

export const Perseguidor: React.FC<{ perseguidor: PerseguidorStoryboard }> = ({
  perseguidor: p,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (p.desde !== undefined && t < p.desde) return null;
  let v = 0;
  for (const g of p.viradas ?? []) {
    if (t < g.em) break;
    v += (g.para - v) * suave((t - g.em) / Math.max(1e-3, g.segundos));
  }
  const av = Math.abs(v);
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.escala})`}>
      {/* pernas */}
      <rect
        x={-34}
        y={-112}
        width={24}
        height={112}
        fill={PALETA.grafiteEscuro}
      />
      <rect
        x={10}
        y={-112}
        width={24}
        height={112}
        fill={PALETA.grafiteEscuro}
      />
      {/* sobretudo */}
      <path d={CASACO} fill={PALETA.grafiteEscuro} />
      {/* abertura do casaco: linha mais clara, desloca um pouco ao virar */}
      <line
        x1={4 * v}
        y1={-300}
        x2={6 * v}
        y2={-104}
        stroke={PALETA.grafite}
        strokeWidth={5}
      />
      {/* pescoco/cabeca lisa, sem rosto (fica mais estreita de perfil) */}
      <ellipse
        cx={6 * v}
        cy={-382}
        rx={44 - 12 * av}
        ry={48}
        fill={PALETA.grafite}
      />
      {/* gola levantada: o lado para onde vira sobe */}
      <path
        d={`M -64 -330 L ${-40 + 6 * v} ${-372 - (v < 0 ? 14 * av : 0)} L -18 -330 Z`}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M 64 -330 L ${40 + 6 * v} ${-372 - (v > 0 ? 14 * av : 0)} L 18 -330 Z`}
        fill={PALETA.grafiteEscuro}
      />
      {/* chapeu: aba e copa deslizam para o lado da virada */}
      <ellipse
        cx={16 * v}
        cy={-418}
        rx={76 - 10 * av}
        ry={13}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M ${-42 + 32 * v} -418 L ${-36 + 32 * v} -480 Q ${0 + 32 * v} -492 ${36 + 32 * v} -480 L ${42 + 32 * v} -418 Z`}
        fill={PALETA.grafiteEscuro}
      />
      {/* fita do chapeu */}
      <rect
        x={-41 + 32 * v}
        y={-434}
        width={82}
        height={10}
        fill={PALETA.grafite}
      />
    </g>
  );
};
