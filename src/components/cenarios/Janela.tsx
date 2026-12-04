import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";

// Janela na parede do quarto: moldura de grafite e, la fora, a rua vista de
// longe (parede de tijolos do outro lado e calcada). O que estiver em
// `children` (ex.: o perseguidor) fica recortado pela moldura.

export type JanelaStoryboard = {
  /** Centro da janela (palco) e tamanho do vao (px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  /** Altura da calcada la fora, a partir de baixo do vao (fracao 0-1). */
  calcada: number;
  semente: string;
};

const MOLDURA = 18;
const TRAVESSA = 10;

export const Janela: React.FC<{
  janela: JanelaStoryboard;
  children?: React.ReactNode;
}> = ({ janela: j, children }) => {
  const x0 = j.x - j.largura / 2;
  const y0 = j.y - j.altura / 2;
  const chaoY = y0 + j.altura * (1 - j.calcada);
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = `janela-${j.semente.replace(/[^a-zA-Z0-9_-]/g, "_")}-${uid}`;
  // tijolos do outro lado da rua (poucos, como na Rua)
  const tijolos: { x: number; y: number }[] = [];
  for (let k = 0; k < 6; k++) {
    tijolos.push({
      x: x0 + random(`${j.semente}-tx-${k}`) * (j.largura - 60),
      y: y0 + 20 + random(`${j.semente}-ty-${k}`) * (chaoY - y0 - 60),
    });
  }
  return (
    <g>
      <clipPath id={id}>
        <rect x={x0} y={y0} width={j.largura} height={j.altura} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect
          x={x0}
          y={y0}
          width={j.largura}
          height={j.altura}
          fill={PALETA.papelSombra}
        />
        {tijolos.map((t, k) => (
          <rect
            key={k}
            x={t.x}
            y={t.y}
            width={52}
            height={20}
            fill="none"
            stroke={PALETA.grafiteClaro}
            strokeWidth={3}
          />
        ))}
        {/* calcada do outro lado */}
        <rect
          x={x0}
          y={chaoY}
          width={j.largura}
          height={j.altura}
          fill={PALETA.grafiteClaro}
        />
        <line
          x1={x0}
          y1={chaoY}
          x2={x0 + j.largura}
          y2={chaoY}
          stroke={PALETA.grafite}
          strokeWidth={4}
        />
        {children}
      </g>
      {/* moldura e travessa alta (acima de quem estiver la fora) */}
      <rect
        x={x0}
        y={y0}
        width={j.largura}
        height={j.altura}
        fill="none"
        stroke={PALETA.grafite}
        strokeWidth={MOLDURA}
      />
      <line
        x1={x0}
        y1={y0 + j.altura * 0.22}
        x2={x0 + j.largura}
        y2={y0 + j.altura * 0.22}
        stroke={PALETA.grafite}
        strokeWidth={TRAVESSA}
      />
      {/* peitoril */}
      <rect
        x={x0 - 26}
        y={y0 + j.altura + MOLDURA / 2 - 2}
        width={j.largura + 52}
        height={16}
        fill={PALETA.grafite}
      />
    </g>
  );
};
