import React from "react";
import { PALETA } from "../../estilo/paleta";

// Mesa vista de frente, um pouco de cima: tampo (faixa em perspectiva) e
// frente fechada ate o chao, que esconde as pernas de quem esta sentado.
// Folha de papel deitada no tampo, no mesmo `plano` do desenho.

export type MesaStoryboard = {
  /** Borda de tras e da frente do tampo (y, palco) e extremos em x. */
  tampoTrasY: number;
  tampoFrenteY: number;
  esquerda: number;
  direita: number;
  /** Quanto a borda de tras e mais estreita que a da frente (px de cada lado). */
  recuoTras: number;
  /** Ate onde a frente desce (y, palco). */
  chaoY: number;
  /** Espessura da borda do tampo (px). */
  bordaPx: number;
};

export const Mesa: React.FC<{ mesa: MesaStoryboard }> = ({ mesa: m }) => (
  <g>
    {/* frente (sobrepoe a borda: sem fresta de antialias) */}
    <rect
      x={m.esquerda}
      y={m.tampoFrenteY + m.bordaPx - 1}
      width={m.direita - m.esquerda}
      height={m.chaoY - m.tampoFrenteY - m.bordaPx + 1}
      fill={PALETA.grafite}
    />
    {/* tampo */}
    <path
      d={`M ${m.esquerda + m.recuoTras} ${m.tampoTrasY} L ${m.direita - m.recuoTras} ${m.tampoTrasY} L ${m.direita} ${m.tampoFrenteY + m.bordaPx} L ${m.esquerda} ${m.tampoFrenteY + m.bordaPx} Z`}
      fill={PALETA.grafiteClaro}
    />
    {/* borda da frente do tampo */}
    <rect
      x={m.esquerda}
      y={m.tampoFrenteY}
      width={m.direita - m.esquerda}
      height={m.bordaPx}
      fill={PALETA.grafiteEscuro}
    />
  </g>
);

export type FolhaStoryboard = {
  cx: number;
  cy: number;
  largura: number;
  /** Profundidade real da folha (px antes do achatamento). */
  profundidade: number;
  plano: number;
  /** Giro da folha sobre o tampo (graus). */
  giroGraus: number;
};

/** Folha deitada na mesa (retangulo achatado pelo plano). */
export const Folha: React.FC<{ folha: FolhaStoryboard }> = ({ folha: f }) => (
  <g
    transform={`translate(${f.cx} ${f.cy}) scale(1 ${f.plano}) rotate(${f.giroGraus})`}
  >
    <rect
      x={-f.largura / 2}
      y={-f.profundidade / 2}
      width={f.largura}
      height={f.profundidade}
      fill={PALETA.papel}
    />
  </g>
);
