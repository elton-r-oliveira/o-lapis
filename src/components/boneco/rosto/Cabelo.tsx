import React from "react";
import { PALETA } from "../../../estilo/paleta";
import { PROPORCOES } from "../proporcoes";

// Cabelo: peca separada da cabeca, grafite escuro chapado, com o mesmo
// contorno da cabeca. Tres pontas curtas e espetadas de tamanhos diferentes.
// Origem no centro da cabeca. O movimento (rotacao e esticar das pontas em
// torno da linha do cabelo) chega pronto em `estado` (ver Boneco.tsx).

export type EstadoCabelo = {
  /** Rotacao (graus) em torno do pivo na linha do cabelo. */
  graus: number;
  /** Escala vertical das pontas (1 = repouso). */
  esticar: number;
  /** Virar do rosto (-1..1): o cabelo desloca um pouco junto. */
  virar: number;
};

export const CABELO_REPOUSO: EstadoCabelo = { graus: 0, esticar: 1, virar: 0 };

const C = PROPORCOES.cabelo;
const R = PROPORCOES.cabecaRaio;
const yBase = -Math.sqrt(C.linhaRaio ** 2 - C.baseX ** 2);

const D = [
  `M ${-C.baseX} ${yBase}`,
  `L ${C.pontas[0].x} ${C.pontas[0].y}`,
  `L ${C.vales[0].x} ${C.vales[0].y}`,
  `L ${C.pontas[1].x} ${C.pontas[1].y}`,
  `L ${C.vales[1].x} ${C.vales[1].y}`,
  `L ${C.pontas[2].x} ${C.pontas[2].y}`,
  `L ${C.baseX} ${yBase}`,
  // volta pela linha do cabelo (arco por cima, dentro da cabeca)
  `A ${C.linhaRaio} ${C.linhaRaio} 0 0 0 ${-C.baseX} ${yBase}`,
  "Z",
].join(" ");

/** Pivo: centro da linha do cabelo, no topo do arco. */
const PIVO_Y = -C.linhaRaio;

export const Cabelo: React.FC<{ estado: EstadoCabelo }> = ({ estado }) => (
  <g
    transform={`translate(${estado.virar * R * C.virar} ${PIVO_Y}) rotate(${estado.graus}) scale(1 ${estado.esticar}) translate(0 ${-PIVO_Y})`}
  >
    <path
      d={D}
      fill={PALETA.grafiteEscuro}
      stroke={PALETA.grafite}
      strokeWidth={PROPORCOES.espessura.contornoCabeca}
      strokeLinejoin="round"
    />
  </g>
);
