import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Passarinho (mundo de grafite, chapado). Pousado: corpo e cabeca, bicando o
// ar de vez em quando. Em `voaEm` sai voando: pulo de impulso, asas batendo
// e trajetoria que sobe acelerando ate `para`. Desenhado olhando para a direita.

export type PassaroStoryboard = {
  semente: string;
  /** Onde esta pousado (palco; pes). */
  x: number;
  y: number;
  escala: number;
  /** Bicadas pousado: intervalo (s). */
  bicarCadaSegundos: number;
  voaEm: number;
  voarSegundos: number;
  /** Destino do voo, relativo ao pouso (px do palco). */
  para: { x: number; y: number };
  /** Batidas de asa por segundo. */
  batidasPorSegundo: number;
};

const CORPO = "M -16 -12 C -16 -26 4 -30 14 -20 C 18 -14 14 -4 0 -2 C -10 -2 -16 -6 -16 -12 Z";
const CAUDA = "M -14 -12 L -30 -18 L -28 -8 Z";
const BICO = "M 20 -26 L 28 -23 L 20 -21 Z";

export const Passaro: React.FC<{ passaro: PassaroStoryboard }> = ({ passaro: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const voo = clamp01((t - p.voaEm) / Math.max(0.01, p.voarSegundos));
  if (voo >= 1) return null;
  const voando = t >= p.voaEm;
  // subida acelerada (sai devagar e ganha velocidade)
  const x = p.x + p.para.x * voo * voo;
  const y = p.y + p.para.y * lerp(voo, voo * voo, 0.4);
  // pousado: bicada curta (cabeca desce) a cada intervalo
  const fb = p.bicarCadaSegundos > 0 ? (t / p.bicarCadaSegundos) % 1 : 0.5;
  const bica = !voando && fb < 0.12 ? Math.sin((fb / 0.12) * Math.PI) * 6 : 0;
  const asa = Math.sin(2 * Math.PI * p.batidasPorSegundo * (t - p.voaEm));
  return (
    <g transform={`translate(${x} ${y}) scale(${p.escala})`}>
      {voando ? (
        // duas asas em "V" batendo
        <path
          d={`M -2 -16 L -18 ${-16 - 22 * asa} M 2 -16 L 14 ${-16 - 26 * asa}`}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path d="M 0 -2 L -2 4 M 6 -2 L 6 4" stroke={PALETA.grafiteEscuro} strokeWidth={3} strokeLinecap="round" />
      )}
      <path d={CAUDA} fill={PALETA.grafiteEscuro} />
      <path d={CORPO} fill={PALETA.grafiteEscuro} />
      <g transform={`translate(0 ${bica})`}>
        <circle cx={12} cy={-26} r={9} fill={PALETA.grafiteEscuro} />
        <path d={BICO} fill={PALETA.grafiteEscuro} />
        <circle cx={14} cy={-28} r={2} fill={PALETA.papel} />
      </g>
    </g>
  );
};
