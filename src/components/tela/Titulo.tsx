import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Titulo pequeno fixo na tela (fora da camera), que some com fade.

export type TituloStoryboard = {
  texto: string;
  x: number;
  y: number;
  tamanhoPx: number;
  /** Fade de saida: comeca em `someEm` e dura `fadeSegundos` (segundos da cena). */
  someEm: number;
  fadeSegundos: number;
};

export const Titulo: React.FC<{ titulo: TituloStoryboard }> = ({ titulo: t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const opacidade = 1 - clamp01((s - t.someEm) / Math.max(1e-3, t.fadeSegundos));
  if (opacidade <= 0) return null;
  return (
    <text
      x={t.x}
      y={t.y}
      fontSize={t.tamanhoPx}
      fontFamily="Georgia, serif"
      fontWeight={700}
      fill={PALETA.grafiteEscuro}
      opacity={opacidade}
    >
      {t.texto}
    </text>
  );
};
