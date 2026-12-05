import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { PALETA } from "../../estilo/paleta";
import type { DesenhoDados, DesenhoStoryboard } from "../traco/Desenho";
import type { Pt } from "../traco/geometria";
import type { BecoStoryboard } from "./Beco";

// Porta riscada na PAREDE QUE FECHA O BECO (ep. 3, cena 3), vista em
// perspectiva como a parede: as bordas verticais ficam verticais e as
// horizontais fogem para o ponto de fuga do beco. A mesma geometria da:
//  - o desenho a lapis (batente, folha, painel de cima, painel de baixo, nessa
//    ordem; a folha e o que ganha cor na magia);
//  - a porta REAL vermelha que aparece no lugar (chapada, sem traco), com um
//    estalo de esticar/achatar a partir da soleira.
// Ainda sem macaneta (o roteiro pede que ela saia sem).

export type PortaParedeStoryboard = {
  /** x (palco) das bordas da porta NA PAREDE do fundo: esquerda = mais perto do canto. */
  xEsquerda: number;
  xDireita: number;
  /** Altura da porta medida no canto do beco (px; mais perto da camera fica maior). */
  alturaPx: number;
  /** O risco a lapis. `x`/`y` = 0 e `escala` = 1: o desenho ja vem em coords do palco. */
  desenho: DesenhoStoryboard;
  /** A porta real (vermelha) aparece em `em` (use o `someEm` do desenho). */
  real: {
    em: number;
    estalo: { limite: number; frequencia: number; amortecimento: number };
  };
};

type Geo = {
  /** Ponto da porta: s = 0..1 ao longo da largura (perspectiva correta), h = altura (px no canto). */
  P: (s: number, h: number) => Pt;
  H: number;
};

const geometria = (beco: BecoStoryboard, p: PortaParedeStoryboard): Geo => {
  const F = beco.fuga;
  const k = (x: number) => (x - F.x) / (beco.fundoX - F.x);
  const ka = k(p.xEsquerda);
  const kb = k(p.xDireita);
  const P = (s: number, h: number): Pt => {
    // profundidade linear em 1/k (perspectiva de um ponto)
    const kk = 1 / ((1 - s) / ka + s / kb);
    return {
      x: F.x + (beco.fundoX - F.x) * kk,
      y: F.y + (beco.paredeBaseY - h - F.y) * kk,
    };
  };
  return { P, H: p.alturaPx };
};

const FOLHA = { s0: 0.08, s1: 0.92, topo: 0.95 };
const PAINEIS = [
  { s0: 0.2, s1: 0.8, h0: 0.55, h1: 0.86 },
  { s0: 0.2, s1: 0.8, h0: 0.1, h1: 0.45 },
];

const quad = (g: Geo, s0: number, s1: number, h0: number, h1: number) => [
  g.P(s0, h0),
  g.P(s0, h1),
  g.P(s1, h1),
  g.P(s1, h0),
];
const dAberto = (pts: Pt[]) =>
  `M ${pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L ")}`;
const dFechado = (pts: Pt[]) =>
  `${dAberto(pts)} L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
const pontos = (pts: Pt[]) => pts.map((q) => `${q.x},${q.y}`).join(" ");

/** O desenho a lapis da porta (coords do palco). */
export const desenhoPortaParede = (
  beco: BecoStoryboard,
  p: PortaParedeStoryboard,
): DesenhoDados => {
  const g = geometria(beco, p);
  const H = g.H;
  const meio = g.P(0.5, H / 2);
  const cantos = [g.P(0, 0), g.P(1, H)];
  return {
    tracos: [
      // batente: sobe pela esquerda, cruza o topo, desce pela direita
      { d: dAberto(quad(g, 0, 1, 0, H)) },
      // folha (e o que ganha cor)
      {
        d: dAberto(quad(g, FOLHA.s0, FOLHA.s1, 0, H * FOLHA.topo)),
        preencher: true,
      },
      ...PAINEIS.map((q) => ({
        d: dFechado(quad(g, q.s0, q.s1, H * q.h0, H * q.h1)),
      })),
    ],
    centroCor: meio,
    pivoEstalo: g.P(0.5, 0),
    raioCor:
      Math.hypot(cantos[1].x - cantos[0].x, cantos[1].y - cantos[0].y) * 0.6,
  };
};

/** A porta real, vermelha, no lugar do desenho. */
export const PortaParedeReal: React.FC<{
  beco: BecoStoryboard;
  porta: PortaParedeStoryboard;
}> = ({ beco, porta: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < p.real.em) return null;
  const g = geometria(beco, p);
  const H = g.H;
  const e = p.real.estalo;
  const [sx, sy] = escalaDeformacao(
    pulsoElastico(t - p.real.em, e.limite, e.frequencia, e.amortecimento),
  );
  const piv = g.P(0.5, 0);
  return (
    <g
      transform={`translate(${piv.x} ${piv.y}) scale(${sx} ${sy}) translate(${-piv.x} ${-piv.y})`}
    >
      {/* batente */}
      <polygon
        points={pontos(quad(g, 0, 1, 0, H))}
        fill={PALETA.realVermelhoEscuro}
      />
      {/* folha */}
      <polygon
        points={pontos(quad(g, FOLHA.s0, FOLHA.s1, 0, H * FOLHA.topo))}
        fill={PALETA.realVermelho}
      />
      {/* luz na borda de cima da folha */}
      <polygon
        points={pontos(
          quad(g, FOLHA.s0, FOLHA.s1, H * (FOLHA.topo - 0.035), H * FOLHA.topo),
        )}
        fill={PALETA.realVermelhoClaro}
      />
      {/* paineis: rebaixo escuro com a almofada do meio em vermelho */}
      {PAINEIS.map((q, i) => {
        const ds = (q.s1 - q.s0) * 0.12;
        const dh = (q.h1 - q.h0) * 0.12;
        return (
          <g key={i}>
            <polygon
              points={pontos(quad(g, q.s0, q.s1, H * q.h0, H * q.h1))}
              fill={PALETA.realVermelhoEscuro}
            />
            <polygon
              points={pontos(
                quad(g, q.s0 + ds, q.s1 - ds, H * (q.h0 + dh), H * (q.h1 - dh)),
              )}
              fill={PALETA.realVermelho}
            />
            <polygon
              points={pontos(
                quad(
                  g,
                  q.s0 + ds,
                  q.s1 - ds,
                  H * (q.h1 - dh * 1.6),
                  H * (q.h1 - dh),
                ),
              )}
              fill={PALETA.realVermelhoClaro}
            />
          </g>
        );
      })}
    </g>
  );
};
