import React from "react";
import { AbsoluteFill } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { ALTURA_PALCO, LARGURA_PALCO } from "../camera/Camera2D";

// Raiz SVG de toda cena: palco 1080x1920 com papel creme ao fundo.
// O papel e maior que o quadro para a camera poder mexer sem mostrar borda.
export const Palco: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: PALETA.papel }}>
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${LARGURA_PALCO} ${ALTURA_PALCO}`}
      style={{ overflow: "hidden" }}
    >
      {children}
    </svg>
  </AbsoluteFill>
);

/** Retangulo de papel para colocar DENTRO da camera (cobre folga de zoom/pan). */
export const Papel: React.FC = () => (
  <rect
    x={-LARGURA_PALCO}
    y={-ALTURA_PALCO}
    width={LARGURA_PALCO * 3}
    height={ALTURA_PALCO * 3}
    fill={PALETA.papel}
  />
);
