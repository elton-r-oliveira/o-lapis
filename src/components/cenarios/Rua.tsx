import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Rua vista de frente: parede (papel) com poucos grupos de tijolos a lapis,
// rodape, calcada (papelSombra) com juntas, meio-fio e um pedaco de asfalto.
// Poucos objetos, so grafite (HISTORIA.md, regra 6). Nada aqui se mexe.

export type RuaStoryboard = {
  semente: string;
  /** Faixas horizontais (y do palco). */
  paredeBaseY: number;
  meioFioY: number;
  meioFioAlturaPx: number;
  /** Largura desenhada (px do palco) e borda esquerda. */
  esquerda: number;
  direita: number;
  /** Grupos de tijolos: canto superior esquerdo de cada grupo. */
  tijolos: { x: number; y: number }[];
  tijolo: { larguraPx: number; alturaPx: number };
  /** Espaco entre as juntas da calcada (px). */
  juntaPx: number;
  /**
   * Perspectiva das juntas: abrem a partir deste x (padrao: meio da rua) e a
   * inclinacao e limitada a `inclinacaoMaxPx` (padrao: sem limite). Permite
   * alongar a rua sem mudar as juntas que ja estavam no quadro.
   */
  centroPerspectivaX?: number;
  inclinacaoMaxPx?: number;
  traco: EstiloLinha;
};

// Desenho de um grupo: 3 fileiras desencontradas (fileira, coluna).
const GRUPO: [number, number][] = [
  [0, 0],
  [0, 1],
  [1, -0.5],
  [1, 0.5],
  [1, 1.5],
  [2, 0],
];

export const Rua: React.FC<{
  rua: RuaStoryboard;
  /**
   * Paralaxe (sensacao de velocidade): desloca os grupos de tijolos da parede
   * por este tanto (px do palco), dando a volta dentro da largura da rua.
   * Ausente = parede parada (como sempre).
   */
  fundoDx?: number;
}> = ({ rua: r, fundoDx }) => {
  const w = r.direita - r.esquerda;
  const fundoAsfalto = r.meioFioY + r.meioFioAlturaPx;
  const linha = (d: string, chave: string, cor: string) => (
    <LinhaLapis
      key={chave}
      d={d}
      semente={`${r.semente}-${chave}`}
      estilo={r.traco}
      cor={cor}
    />
  );
  const juntas: React.ReactNode[] = [];
  for (
    let x = r.esquerda + r.juntaPx * 0.5, i = 0;
    x < r.direita;
    x += r.juntaPx, i++
  ) {
    // juntas levemente em perspectiva (abrem para baixo)
    const centro = r.centroPerspectivaX ?? r.esquerda + w / 2;
    const lim = r.inclinacaoMaxPx ?? Infinity;
    const inclina = Math.max(-lim, Math.min(lim, (x - centro) * 0.12));
    juntas.push(
      linha(
        `M ${x} ${r.paredeBaseY + 6} L ${x + inclina} ${r.meioFioY - 4}`,
        `junta-${i}`,
        PALETA.grafiteClaro,
      ),
    );
  }
  return (
    <g>
      {/* calcada, meio-fio e asfalto */}
      <rect
        x={r.esquerda}
        y={r.paredeBaseY}
        width={w}
        height={r.meioFioY - r.paredeBaseY}
        fill={PALETA.papelSombra}
      />
      <rect
        x={r.esquerda}
        y={r.meioFioY}
        width={w}
        height={r.meioFioAlturaPx}
        fill={PALETA.grafiteClaro}
      />
      {/* asfalto sobrepoe 2 px do meio-fio: sem fresta de antialias */}
      <rect x={r.esquerda} y={fundoAsfalto - 2}
        width={w}
        height={2000}
        fill={PALETA.grafite}
      />
      {juntas}
      {linha(
        `M ${r.esquerda} ${r.paredeBaseY} L ${r.direita} ${r.paredeBaseY}`,
        "rodape",
        PALETA.grafite,
      )}
      {linha(
        `M ${r.esquerda} ${r.meioFioY} L ${r.direita} ${r.meioFioY}`,
        "meiofio",
        PALETA.grafite,
      )}
      {/* tijolos: poucos grupos soltos na parede */}
      {r.tijolos.map((g, gi) => {
        const grupo = GRUPO.map(([fil, col], i) => {
          // alguns tijolos do grupo ficam de fora (desenho economico)
          if (random(`${r.semente}-tijolo-${gi}-${i}`) < 0.18) return null;
          const x = g.x + col * r.tijolo.larguraPx;
          const y = g.y + fil * r.tijolo.alturaPx;
          return linha(
            dRetangulo(x, y, r.tijolo.larguraPx - 8, r.tijolo.alturaPx - 8),
            `t-${gi}-${i}`,
            PALETA.grafiteClaro,
          );
        });
        if (fundoDx === undefined) return grupo;
        // o grupo anda inteiro (o traco nao muda) e da a volta na largura da rua
        const xn = r.esquerda + ((((g.x + fundoDx - r.esquerda) % w) + w) % w);
        return (
          <g key={`g-${gi}`} transform={`translate(${xn - g.x} 0)`}>
            {grupo}
          </g>
        );
      })}
    </g>
  );
};
