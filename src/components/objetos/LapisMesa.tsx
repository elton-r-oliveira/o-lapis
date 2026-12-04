import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { lerp, suave } from "../../animacao/tempo";
import { PontaLapis } from "../traco/PontaLapis";

// O lapis deitado na mesa. Pode ENCOLHER ao vivo (regra da serie: cada uso
// custa lapis): o corpo vai de `comprimento` a `encolher.para`, com um
// pequeno achatamento elastico no fim. Ponta na origem (x, y).

export type LapisMesaStoryboard = {
  x: number;
  y: number;
  /** -90 = deitado, ponta para a direita da tela (ver PontaLapis). */
  anguloGraus: number;
  escala: number;
  comprimento: number;
  encolher?: {
    em: number;
    segundos: number;
    para: number;
    /** Achatamento no fim (0-1) e mola. */
    achatar: number;
    frequencia: number;
    amortecimento: number;
  };
};

export const LapisMesa: React.FC<{ lapis: LapisMesaStoryboard }> = ({
  lapis: l,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let comprimento = l.comprimento;
  let def: [number, number] = [1, 1];
  const e = l.encolher;
  if (e && t >= e.em) {
    const u = suave((t - e.em) / Math.max(1e-3, e.segundos));
    comprimento = lerp(l.comprimento, e.para, u);
    // achata no sentido do comprimento (eixo do lapis) e volta, como um "tic"
    def = escalaDeformacao(
      pulsoElastico(
        t - e.em - e.segundos * 0.5,
        -e.achatar,
        e.frequencia,
        e.amortecimento,
      ),
    );
  }
  return (
    <g
      transform={`translate(${l.x} ${l.y}) rotate(${l.anguloGraus}) scale(${def[0]} ${def[1]})`}
    >
      <PontaLapis
        x={0}
        y={0}
        anguloGraus={0}
        comprimento={comprimento}
        escala={l.escala}
      />
    </g>
  );
};
