import React from "react";
import { PALETA } from "../../estilo/paleta";

// O lapis, com a ponta de grafite na origem. `comprimento` e o tamanho do
// corpo (px): o lapis encolhe a cada uso (continuidade entre cenas, vem do
// storyboard). `anguloGraus` inclina o lapis (0 = em pe, ponta para baixo).
// `semPonta` = a ponta quebrou (ep. 3): a madeira acaba lascada, sem grafite.

export const LAPIS = {
  largura: 26,
  grafite: 16,
  madeira: 34,
  /**
   * Comprimento minimo do corpo (o lapis nunca some de todo). Pequeno para o
   * toquinho de 3 (ep. 5) ler mais curto que o toco de 25 e o de 1 (ep. 7)
   * mais curto que o de 3; nos eps. 1 a 6 o lapis nunca passa de 3 para baixo.
   */
  corpoMinimo: 1,

  ponteira: 18,
  contorno: 4,
} as const;

export const PontaLapis: React.FC<{
  x: number;
  y: number;
  anguloGraus: number;
  comprimento: number;
  escala?: number;
  semPonta?: boolean;
}> = ({ x, y, anguloGraus, comprimento, escala = 1, semPonta = false }) => {
  const w = LAPIS.largura / 2;
  const g = LAPIS.grafite;
  const m = LAPIS.madeira;
  const corpo = Math.max(LAPIS.corpoMinimo, comprimento);
  const topo = -(g + m + corpo);
  const contorno = {
    stroke: PALETA.grafiteEscuro,
    strokeWidth: LAPIS.contorno,
    strokeLinejoin: "round" as const,
  };
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${anguloGraus}) scale(${escala})`}
    >
      {/* corpo */}
      <rect
        x={-w}
        y={topo}
        width={w * 2}
        height={corpo + 1}
        fill={PALETA.grafiteClaro}
        {...contorno}
      />
      <line
        x1={0}
        y1={topo + 4}
        x2={0}
        y2={-(g + m) - 2}
        stroke={PALETA.grafite}
        strokeWidth={3}
      />
      {/* ponteira no fim */}
      <rect
        x={-w}
        y={topo - LAPIS.ponteira}
        width={w * 2}
        height={LAPIS.ponteira}
        rx={6}
        fill={PALETA.grafite}
        {...contorno}
      />
      {semPonta ? (
        // madeira quebrada: um toco curto, borda lascada, sem grafite a mostra
        <path
          d={`M ${-w} ${-(g + m)} L ${w} ${-(g + m)} L ${w * 0.72} ${-(g + m) + 11} L ${w * 0.3} ${-(g + m) + 5} L ${w * 0.02} ${-(g + m) + 13} L ${-w * 0.34} ${-(g + m) + 6} L ${-w * 0.7} ${-(g + m) + 12} Z`}
          fill={PALETA.papelSombra}
          {...contorno}
        />
      ) : (
        <>
          {/* madeira apontada */}
          <path
            d={`M ${-w} ${-(g + m)} L ${w} ${-(g + m)} L ${w * 0.38} ${-g} L ${-w * 0.38} ${-g} Z`}
            fill={PALETA.papelSombra}
            {...contorno}
          />
          {/* grafite */}
          <path
            d={`M ${-w * 0.38} ${-g} L ${w * 0.38} ${-g} L 0 0 Z`}
            fill={PALETA.grafiteEscuro}
            {...contorno}
          />
        </>
      )}
    </g>
  );
};
