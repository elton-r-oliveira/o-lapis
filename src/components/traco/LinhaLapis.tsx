import React, { useMemo } from "react";
import { amostrar, fita, larguras, Pressao, tremer } from "./geometria";
import { TracoFita } from "./Traco";

// Linha de grafite PARADA (mundo comum): mesma cara de lapis do Desenho
// (espessura variavel, irregularidade de mao), mas inteira e sem fervura.
// Use para cenarios e objetos do mundo. O mundo de grafite nunca treme.

export type EstiloLinha = {
  pressao: Pressao;
  irregularidade: { amplitude: number; ondaPx: number };
};

const PASSO = 3;

export const LinhaLapis: React.FC<{
  d: string;
  semente: string;
  estilo: EstiloLinha;
  cor: string;
}> = ({ d, semente, estilo, cor }) => {
  const f = useMemo(() => {
    const a = amostrar(d, PASSO);
    const pts = tremer(
      a,
      semente,
      estilo.irregularidade.amplitude,
      estilo.irregularidade.ondaPx,
    );
    return fita(pts, larguras(a, estilo.pressao, semente), 1);
  }, [d, semente, estilo]);
  return <TracoFita fita={f} cor={cor} />;
};

/** Caminho de um retangulo (para contornos a lapis). */
export const dRetangulo = (x: number, y: number, w: number, h: number) =>
  `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
