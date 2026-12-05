import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01, lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import {
  SKATE_BASE_Y,
  SKATE_RODAS,
  SKATE_SHAPE,
  truck,
} from "../../desenhos/skate";
import { DesenhoStoryboard } from "../traco/Desenho";

// O skate que o desenho virou: objeto REAL, sem traco de lapis (regra da maca).
// Volume chapado: shape em tres tons de vermelho real (base escura, luz
// deslocada para cima, filete claro e brilho branco), trucks e rodas em
// grafite escuro, sombra chapada no chao.
// Sai da parede: no instante `em` o desenho deixa so o contorno (contornoFica)
// e o skate cai da altura do desenho ate o chao, quica UMA vez e assenta com um
// achatamento elastico. Depois de `monta.em` ele anda junto com quem esta em
// cima (a cena informa o x dessa pessoa) e as rodas giram pela distancia.
// Mesmo sistema de coordenadas do desenho (src/desenhos/skate.ts).

type MontaSkate = { em: number; desceEm?: number };

export type SkateStoryboard = {
  /** O desenho de onde ele sai (posicao e escala iniciais). */
  desenho: DesenhoStoryboard;
  real: {
    /** Sai da parede (use o mesmo instante em `desenho.someEm`). */
    em: number;
    /** Queda ate o chao (s). */
    quedaSegundos: number;
    /** O quique: altura (px do desenho) e duracao (s). */
    quique: { alturaPx: number; segundos: number };
    /**
     * Giro do desenho na parede (graus): o skate real comeca assim e cai girando
     * ate chegar reto no chao (-90 = desenho em pe, SKATE_EM_PE).
     */
    giroGraus: number;
    pouso: { limite: number; frequencia: number; amortecimento: number };
    /** Onde assenta: x do centro e y do chao (base das rodas), px do palco. */
    chao: { x: number; y: number };
  };
  /**
   * Alguem sobe e anda nele a partir de `em`; em `desceEm` ele para onde
   * estiver. Lista = sobe e desce varias vezes (as distancias se somam).
   */
  monta?: MontaSkate | MontaSkate[];
};

/** Skate real com a base das rodas em (0, 0), coords do desenho. `giroRodas` em graus. */
export const SkateForma: React.FC<{ giroRodas: number }> = ({ giroRodas }) => (
  <g transform={`translate(0 ${-SKATE_BASE_Y})`}>
    {/* trucks atras do shape */}
    {SKATE_RODAS.map((r, k) => (
      <path key={`t${k}`} d={`${truck(r.x)} Z`} fill={PALETA.grafite} />
    ))}
    {/* shape: base escura + luz deslocada para cima + filete claro + brilho */}
    <path d={SKATE_SHAPE} fill={PALETA.realVermelhoEscuro} />
    <path
      d={SKATE_SHAPE}
      fill={PALETA.realVermelho}
      transform="translate(0 -5) scale(0.97 0.8)"
    />
    <path
      d="M -200 -8 L 200 -8"
      stroke={PALETA.realVermelhoClaro}
      strokeWidth={5}
      strokeLinecap="round"
    />
    <ellipse cx={-120} cy={-7} rx={22} ry={3} fill={PALETA.branco} />
    {/* rodas: grafite escuro com um miolo e uma marca que gira */}
    {SKATE_RODAS.map((r, k) => (
      <g
        key={`r${k}`}
        transform={`translate(${r.x} ${r.y}) rotate(${giroRodas})`}
      >
        <circle r={r.r} fill={PALETA.grafiteEscuro} />
        <circle r={r.r * 0.38} fill={PALETA.grafite} />
        <rect
          x={-3}
          y={-r.r + 4}
          width={6}
          height={r.r * 0.45}
          fill={PALETA.grafite}
        />
      </g>
    ))}
  </g>
);

export const SkateReal: React.FC<{
  skate: SkateStoryboard;
  /** x (palco) de quem anda no skate, no instante t (segundos da cena). */
  xDeQuemMonta?: (t: number) => number;
}> = ({ skate: S, xDeQuemMonta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const R = S.real;
  if (t < R.em) return null;
  const d = S.desenho;
  const esc = d.escala;
  // inicio: onde o desenho estava. A base das rodas (0, SKATE_BASE_Y no desenho)
  // girada como o desenho (giroGraus: -90 = desenho em pe na parede)
  const th = (R.giroGraus * Math.PI) / 180;
  const x0 = d.x - SKATE_BASE_Y * esc * Math.sin(th);
  const y0 = d.y + SKATE_BASE_Y * esc * Math.cos(th) * (d.plano ?? 1);
  const tq = R.em + R.quedaSegundos;
  const tPouso2 = tq + R.quique.segundos;

  let x = R.chao.x;
  let y = R.chao.y;
  let giro = 0;
  if (t < tq) {
    // queda acelerada da parede ao chao, girando de volta para reto
    const u = clamp01((t - R.em) / R.quedaSegundos);
    x = lerp(x0, R.chao.x, u);
    y = lerp(y0, R.chao.y, u * u);
    giro = R.giroGraus * (1 - u);
  } else if (t < tPouso2) {
    // um quique
    const u = (t - tq) / R.quique.segundos;
    y = R.chao.y - Math.sin(Math.PI * u) * R.quique.alturaPx * esc;
  }
  // andando com quem esta em cima
  const montas = S.monta ? (Array.isArray(S.monta) ? S.monta : [S.monta]) : [];
  let andou = 0;
  if (xDeQuemMonta) {
    for (const m of montas) {
      if (t < m.em) continue;
      const tAte = m.desceEm !== undefined ? Math.min(t, m.desceEm) : t;
      andou += xDeQuemMonta(tAte) - xDeQuemMonta(m.em);
    }
    if (montas.some((m) => t >= m.em)) x = R.chao.x + andou;
  }
  // rodas: giram pela distancia (e um pouco na queda)
  const raioRoda = SKATE_RODAS[0].r * esc;
  const giroRodas = ((andou + (x - x0)) / raioRoda) * (180 / Math.PI);
  // achatamento nos dois pousos (assenta)
  const def =
    (t >= tq
      ? pulsoElastico(
          t - tq,
          -R.pouso.limite,
          R.pouso.frequencia,
          R.pouso.amortecimento,
        )
      : 0) +
    (t >= tPouso2
      ? pulsoElastico(
          t - tPouso2,
          -R.pouso.limite * 0.5,
          R.pouso.frequencia,
          R.pouso.amortecimento,
        )
      : 0);
  const [sx, sy] = escalaDeformacao(def);
  // sombra chapada no chao: menor quanto mais alto
  const alto = clamp01((R.chao.y - y) / Math.max(1, R.chao.y - y0));
  return (
    <g>
      <ellipse
        cx={x}
        cy={R.chao.y + 4}
        rx={300 * esc * (1 - 0.5 * alto)}
        ry={14 * esc * (1 - 0.5 * alto)}
        fill={PALETA.papelSombra}
      />
      <g
        transform={`translate(${x} ${y}) rotate(${giro}) scale(${esc * sx} ${esc * sy})`}
      >
        <SkateForma giroRodas={giroRodas} />
      </g>
    </g>
  );
};
