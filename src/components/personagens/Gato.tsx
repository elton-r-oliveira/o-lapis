import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Gato de rua visto de lado (mundo de grafite: chapado, sem rosto alem do olho).
// Atravessa a cena em trote: patas alternadas em diagonal, corpo quicando de
// leve e rabo balancando. Desenhado olhando para a direita; vira com o sentido.

export type GatoStoryboard = {
  semente: string;
  inicio: number;
  fim: number;
  /** x do palco no inicio e no fim (o sentido sai daqui); y = chao. */
  deX: number;
  paraX: number;
  y: number;
  escala: number;
  /** Passadas por segundo (ciclo completo das quatro patas). */
  passadasPorSegundo: number;
};

const ESPESSURA_PATA = 9;
// patas: x no corpo e defasagem (trote: diagonais juntas)
const PATAS = [
  { x: 34, fase: 0 },
  { x: 24, fase: 0.5 },
  { x: -30, fase: 0.5 },
  { x: -40, fase: 0 },
];

export const Gato: React.FC<{ gato: GatoStoryboard }> = ({ gato: g }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < g.inicio || t > g.fim) return null;
  const u = clamp01((t - g.inicio) / Math.max(0.01, g.fim - g.inicio));
  const x = lerp(g.deX, g.paraX, u);
  const sentido = Math.sign(g.paraX - g.deX) || 1;
  const fase = (t - g.inicio) * g.passadasPorSegundo;
  const quique = Math.abs(Math.sin(2 * Math.PI * fase)) * 3;
  const rabo = Math.sin(2 * Math.PI * fase * 0.5) * 10;
  const patas = PATAS.map((p) => {
    const a = 2 * Math.PI * (fase + p.fase);
    const pe = { x: p.x + Math.sin(a) * 12, y: -Math.max(0, Math.cos(a)) * 8 };
    return `M ${p.x} -44 L ${pe.x.toFixed(1)} ${pe.y.toFixed(1)}`;
  });
  return (
    <g transform={`translate(${x} ${g.y}) scale(${g.escala * sentido} ${g.escala})`}>
      {patas.map((d, k) => (
        <path key={k} d={d} stroke={PALETA.grafiteEscuro} strokeWidth={ESPESSURA_PATA} strokeLinecap="round" fill="none" />
      ))}
      <g transform={`translate(0 ${-quique})`}>
        {/* rabo erguido, balancando */}
        <path
          d="M -46 -54 C -76 -60 -84 -94 -70 -112"
          transform={`rotate(${rabo} -46 -54)`}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
        />
        {/* corpo, cabeca e orelhas */}
        <ellipse cx={0} cy={-52} rx={54} ry={20} fill={PALETA.grafiteEscuro} />
        <circle cx={54} cy={-70} r={20} fill={PALETA.grafiteEscuro} />
        <path d="M 38 -82 L 42 -104 L 54 -88 Z M 56 -89 L 68 -104 L 71 -80 Z" fill={PALETA.grafiteEscuro} />
        <circle cx={62} cy={-72} r={4} fill={PALETA.papel} />
      </g>
    </g>
  );
};
