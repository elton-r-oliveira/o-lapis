import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Pedestre passando na rua: silhueta chapada em `grafiteClaro`, sem rosto, so
// para dar vida a rua. NAO e o boneco do Teo nem o perseguidor: cabelo preso em
// coque, casaco reto ate o joelho e sacola na mao; nada de chapeu ou sobretudo.
// Desenhado olhando para a direita. Com escala ~2.65 tem a altura do Teo (1.2).

export type PedestreStoryboard = {
  semente: string;
  inicio: number;
  fim: number;
  /** x do palco no inicio e no fim (o sentido sai daqui); y = chao. */
  deX: number;
  paraX: number;
  y: number;
  escala: number;
  /** Passos por segundo (um passo = uma perna a frente). */
  passosPorSegundo: number;
};

const PERNA = 70;
const CASACO = "M -26 -210 C -30 -150 -38 -100 -40 -70 L 40 -70 C 38 -100 30 -150 26 -210 C 14 -222 -14 -222 -26 -210 Z";

export const Pedestre: React.FC<{ pedestre: PedestreStoryboard }> = ({ pedestre: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < p.inicio || t > p.fim) return null;
  const u = clamp01((t - p.inicio) / Math.max(0.01, p.fim - p.inicio));
  const x = lerp(p.deX, p.paraX, u);
  const sentido = Math.sign(p.paraX - p.deX) || 1;
  const a = Math.PI * (t - p.inicio) * p.passosPorSegundo;
  const abre = Math.sin(a) * 18;
  const quique = Math.abs(Math.cos(a)) * 4;
  const perna = (dx: number) => `M 0 ${-PERNA} L ${dx.toFixed(1)} 0`;
  return (
    <g transform={`translate(${x} ${p.y}) scale(${p.escala * sentido} ${p.escala})`}>
      <path d={`${perna(abre)} ${perna(-abre)}`} stroke={PALETA.grafiteClaro} strokeWidth={14} strokeLinecap="round" fill="none" />
      <g transform={`translate(0 ${-quique})`}>
        <path d={CASACO} fill={PALETA.grafiteClaro} />
        {/* braco com a sacola, balancando ao contrario das pernas */}
        <g transform={`rotate(${-abre * 0.5} 0 -196)`}>
          <path d="M 0 -196 L 4 -120" stroke={PALETA.grafiteClaro} strokeWidth={12} strokeLinecap="round" />
          {/* sacola um tom mais escura, para ler por cima do casaco */}
          <path d="M -12 -122 L 20 -122 L 16 -84 L -8 -84 Z" fill={PALETA.grafite} />
        </g>
        {/* cabeca e coque */}
        <circle cx={0} cy={-252} r={30} fill={PALETA.grafiteClaro} />
        <circle cx={-24} cy={-276} r={14} fill={PALETA.grafiteClaro} />
      </g>
    </g>
  );
};
