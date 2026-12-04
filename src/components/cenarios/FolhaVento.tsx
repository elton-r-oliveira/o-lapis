import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Folha seca levada pelo vento (mundo de grafite: papel com contorno a lapis,
// sem cor viva). Desce de `de` ate `para` balancando de um lado para o outro e
// girando; depois de pousar fica parada no chao. O traco nao ferve.

export type FolhaVentoStoryboard = {
  semente: string;
  inicio: number;
  fim: number;
  de: { x: number; y: number };
  para: { x: number; y: number };
  /** Balanco lateral (px) e quantos vai-e-vens durante a queda. */
  balancoPx: number;
  balancos: number;
  /** Giro maximo (graus) no balanco. */
  giroGraus: number;
  escala: number;
  traco: EstiloLinha;
};

const FOLHA = "M -30 0 C -18 -16 14 -18 30 0 C 14 16 -18 16 -30 0 Z";
const NERVURA = "M -26 0 L 24 0";

export const FolhaVento: React.FC<{ folha: FolhaVentoStoryboard }> = ({ folha: f }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < f.inicio) return null;
  const u = clamp01((t - f.inicio) / Math.max(0.01, f.fim - f.inicio));
  // desce acelerando pouco; o balanco some ao pousar
  const ang = 2 * Math.PI * f.balancos * u;
  const amorteceChao = 1 - suave((u - 0.8) / 0.2);
  const x = lerp(f.de.x, f.para.x, u) + Math.sin(ang) * f.balancoPx * amorteceChao;
  const y = lerp(f.de.y, f.para.y, u * u * 0.4 + u * 0.6);
  // gira acompanhando o balanco; no chao fica deitada (achatada em perspectiva)
  const giro = Math.cos(ang) * f.giroGraus * amorteceChao;
  const deitar = lerp(1, 0.45, suave((u - 0.85) / 0.15));
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${f.escala} ${f.escala * deitar})`}>
      <path d={FOLHA} fill={PALETA.papelSombra} />
      <LinhaLapis d={FOLHA} semente={`${f.semente}-contorno`} estilo={f.traco} cor={PALETA.grafite} />
      <LinhaLapis d={NERVURA} semente={`${f.semente}-nervura`} estilo={f.traco} cor={PALETA.grafiteClaro} />
    </g>
  );
};
