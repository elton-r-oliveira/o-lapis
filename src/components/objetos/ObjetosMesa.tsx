import React from "react";
import { ChapeuSolto } from "../personagens/Perseguidor";
import { PontaLapis } from "../traco/PontaLapis";

// O que ficou do lapis e da borracha (ep. 7, em casa): o toquinho de 1, sem
// ponta, deitado na mesa, e o chapeu do seguranca ao lado: as unicas provas.
// Mundo comum, parado. Cada um aparece a partir do seu `em` (o Teo deixa ali).

export type ObjetosMesaStoryboard = {
  toco?: {
    em?: number;
    x: number;
    y: number;
    comprimento: number;
    escala: number;
    anguloGraus: number;
    semPonta: boolean;
  };
  chapeu?: { em?: number; x: number; y: number; escala: number; anguloGraus: number };
};

export const ObjetosMesa: React.FC<{ objetos: ObjetosMesaStoryboard; t: number }> = ({
  objetos: o,
  t,
}) => (
  <g>
    {o.chapeu && t >= (o.chapeu.em ?? -Infinity) ? (
      <g
        transform={`translate(${o.chapeu.x} ${o.chapeu.y}) rotate(${o.chapeu.anguloGraus}) scale(${o.chapeu.escala})`}
      >
        <ChapeuSolto />
      </g>
    ) : null}
    {o.toco && t >= (o.toco.em ?? -Infinity) ? (
      <PontaLapis
        x={o.toco.x}
        y={o.toco.y}
        anguloGraus={o.toco.anguloGraus}
        comprimento={o.toco.comprimento}
        escala={o.toco.escala}
        semPonta={o.toco.semPonta}
      />
    ) : null}
  </g>
);
