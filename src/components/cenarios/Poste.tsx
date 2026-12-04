import React from "react";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Poste de rua (mundo de grafite, parado): base, haste fina, braco curvo e a
// luminaria. Fica perto da parede, atras do Teo (nunca cobre o rosto dele).
// Exporta `topoPoste` para quem precisa pousar algo em cima (o passaro).

export type PosteStoryboard = {
  semente: string;
  /** Pe do poste (palco). */
  x: number;
  baseY: number;
  /** Altura do topo da haste (palco). */
  topoY: number;
  /** Para que lado o braco da luminaria aponta (+1 direita, -1 esquerda). */
  lado: 1 | -1;
  traco: EstiloLinha;
};

const LARGURA_HASTE = 26;
const BASE = { largura: 54, altura: 70 };
const BRACO = 130;
const LUMINARIA = { largura: 110, altura: 32 };

/** Ponto em cima da luminaria, onde algo pode pousar (palco). */
export const topoPoste = (p: PosteStoryboard) => ({
  x: p.x + p.lado * BRACO,
  y: p.topoY - 30 - 2,
});

export const Poste: React.FC<{ poste: PosteStoryboard }> = ({ poste: p }) => {
  const meia = LARGURA_HASTE / 2;
  const haste = dRetangulo(p.x - meia, p.topoY, LARGURA_HASTE, p.baseY - p.topoY);
  const base = dRetangulo(p.x - BASE.largura / 2, p.baseY - BASE.altura, BASE.largura, BASE.altura);
  // braco: sai do topo, sobe e curva para o lado
  const fimBraco = { x: p.x + p.lado * BRACO, y: p.topoY - 30 };
  const braco = `M ${p.x} ${p.topoY + 10} C ${p.x} ${p.topoY - 40} ${p.x + p.lado * 50} ${p.topoY - 30} ${fimBraco.x} ${fimBraco.y}`;
  const lum = dRetangulo(
    fimBraco.x - LUMINARIA.largura / 2,
    fimBraco.y,
    LUMINARIA.largura,
    LUMINARIA.altura,
  );
  const linha = (d: string, chave: string) => (
    <LinhaLapis d={d} semente={`${p.semente}-${chave}`} estilo={p.traco} cor={PALETA.grafite} />
  );
  return (
    <g>
      <path d={haste} fill={PALETA.grafiteClaro} />
      <path d={base} fill={PALETA.grafiteClaro} />
      <path d={lum} fill={PALETA.grafiteClaro} />
      {linha(braco, "braco")}
      {linha(haste, "haste")}
      {linha(base, "base")}
      {linha(lum, "luminaria")}
    </g>
  );
};
