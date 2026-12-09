import React from "react";
import { PALETA } from "../../estilo/paleta";
import { Porta, PortaStoryboard } from "./Porta";
import { Poste, PosteStoryboard } from "./Poste";
import { Rua, RuaStoryboard } from "./Rua";

// A rua do Teo A NOITE (ep. 7): a mesma rua de papel e grafite do ep. 2 (a
// parede, a calcada, a porta de casa) e o poste, com um veu escuro por cima
// (`grafiteEscuro`, `escuro` de opacidade) e a luz do poste acesa: a
// luminaria clara, o cone e a poca de luz na calcada (`papel` transparente).
// Mundo comum: nada treme, nada de `magico`. Parado (so a porta tem relogio).

export type RuaNoiteStoryboard = {
  rua: RuaStoryboard;
  porta: PortaStoryboard;
  poste: PosteStoryboard;
  /** Opacidade do veu da noite (0 = dia). */
  escuro: number;
  /** A luz do poste: raio da poca no chao (px), forca da poca e do cone (opacidade). */
  luz: { raioPx: number; forca: number; cone: number };
};

const BRACO_POSTE = 130;

const RuaNoiteBase: React.FC<{ noite: RuaNoiteStoryboard; id: string }> = ({
  noite: n,
  id,
}) => {
  const p = n.poste;
  const lamp = { x: p.x + p.lado * BRACO_POSTE, y: p.topoY - 30 + 16 };
  const chao = n.rua.meioFioY;
  const meia = n.luz.raioPx;
  const gid = `${id}-luz`;
  return (
    <g>
      <Rua rua={n.rua} />
      <Porta porta={n.porta} />
      <Poste poste={p} />
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor={PALETA.papel} stopOpacity={n.luz.forca} />
          <stop offset="100%" stopColor={PALETA.papel} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* o veu da noite */}
      <rect
        x={n.rua.esquerda - 2000}
        y={-4000}
        width={n.rua.direita - n.rua.esquerda + 4000}
        height={9000}
        fill={PALETA.grafiteEscuro}
        opacity={n.escuro}
      />
      {/* o cone de luz, da luminaria ate a calcada */}
      <path
        d={`M ${lamp.x - 40} ${lamp.y} L ${lamp.x + 40} ${lamp.y} L ${lamp.x + meia} ${chao} L ${lamp.x - meia} ${chao} Z`}
        fill={PALETA.papel}
        opacity={n.luz.cone}
      />
      {/* a poca de luz na parede e na calcada */}
      <ellipse
        cx={lamp.x}
        cy={chao - meia * 0.25}
        rx={meia * 1.3}
        ry={meia * 0.9}
        fill={`url(#${gid})`}
      />
      {/* a luminaria acesa */}
      <ellipse
        cx={lamp.x}
        cy={lamp.y}
        rx={46}
        ry={12}
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeWidth={3}
      />
    </g>
  );
};

/** A rua a noite (parada: so redesenha se os dados mudarem). */
export const RuaNoite = React.memo(RuaNoiteBase);
