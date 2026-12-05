import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01 } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import {
  BANANA_ABA_D,
  BANANA_ABA_E,
  BANANA_ABA_FRENTE,
  BANANA_CABINHO,
  BANANA_PESCOCO,
} from "../../desenhos/banana";
import { DesenhoStoryboard } from "../traco/Desenho";

// A casca de banana que o desenho virou: objeto REAL e AMARELO (aprovacao do
// diretor: nada de vermelho magico aqui). Volume chapado em tons de amarelo
// real (base escura, tom do meio deslocado, luz), parte de dentro das abas mais
// clara, ponta do cabinho marrom, sombra chapada no chao. Sem traco de lapis.
// No instante `em` o desenho some e ela aparece no mesmo lugar com um estalo:
// um pulinho curto e um achatamento elastico ao assentar.
// Mesmas coordenadas do desenho (src/desenhos/banana.ts), origem na base.

export type BananaRealStoryboard = {
  /** O desenho de onde ela sai (posicao e escala). Use `desenho.someEm` = `em`. */
  desenho: DesenhoStoryboard;
  real: {
    em: number;
    /** Pulinho ao ganhar vida: altura (px do desenho) e duracao (s). */
    pulo: { alturaPx: number; segundos: number };
    estalo: { limite: number; frequencia: number; amortecimento: number };
  };
  /**
   * Pisaram nela: escapa do pe e voa para a frente em arco (px do palco),
   * girando, e cai de novo no chao (`chaoDy` = mais perto da camera).
   */
  chutada?: {
    em: number;
    dx: number;
    alturaPx: number;
    segundos: number;
    voltas: number;
    chaoDy?: number;
  };
};

const fechar = (d: string) => `${d} Z`;

export const BananaForma: React.FC = () => (
  <g>
    {/* abas: base escura + luz deslocada; a de tras primeiro */}
    {[BANANA_ABA_E, BANANA_ABA_D].map((d, k) => (
      <g key={k}>
        <path d={fechar(d)} fill={PALETA.realAmareloEscuro} />
        <path
          d={fechar(d)}
          fill={PALETA.realAmareloDentro}
          transform="translate(0 -4) scale(0.92 0.8)"
        />
      </g>
    ))}
    {/* pescoco com o cabinho */}
    <path d={fechar(BANANA_CABINHO)} fill={PALETA.realSemente} />
    <path d={fechar(BANANA_PESCOCO)} fill={PALETA.realAmareloEscuro} />
    <path
      d={fechar(BANANA_PESCOCO)}
      fill={PALETA.realAmarelo}
      transform="translate(-3 -2) scale(0.86 1)"
    />
    <path
      d="M -12 -40 C -14 -76 -6 -104 4 -118"
      fill="none"
      stroke={PALETA.realAmareloClaro}
      strokeWidth={5}
      strokeLinecap="round"
    />
    {/* aba da frente por cima */}
    <path d={fechar(BANANA_ABA_FRENTE)} fill={PALETA.realAmareloEscuro} />
    <path
      d={fechar(BANANA_ABA_FRENTE)}
      fill={PALETA.realAmarelo}
      transform="translate(0 -3) scale(0.86 0.82)"
    />
    <ellipse cx={-6} cy={-10} rx={7} ry={3} fill={PALETA.branco} />
  </g>
);

export const BananaReal: React.FC<{ banana: BananaRealStoryboard }> = ({
  banana: B,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const R = B.real;
  if (t < R.em) return null;
  const d = B.desenho;
  const esc = d.escala;
  const u = clamp01((t - R.em) / Math.max(1e-3, R.pulo.segundos));
  const sobe = u < 1 ? Math.sin(Math.PI * u) * R.pulo.alturaPx * esc : 0;
  // estalo ao nascer e ao assentar
  const def =
    pulsoElastico(
      t - R.em,
      R.estalo.limite,
      R.estalo.frequencia,
      R.estalo.amortecimento,
    ) +
    (t >= R.em + R.pulo.segundos
      ? pulsoElastico(
          t - R.em - R.pulo.segundos,
          -R.estalo.limite,
          R.estalo.frequencia,
          R.estalo.amortecimento,
        )
      : 0);
  // chutada: arco ate o novo lugar no chao
  const C = B.chutada;
  let x = d.x;
  let chao = d.y;
  let voo = 0;
  let giro = 0;
  let defChute = 0;
  if (C && t >= C.em) {
    const v = clamp01((t - C.em) / Math.max(1e-3, C.segundos));
    x = d.x + C.dx * v;
    chao = d.y + (C.chaoDy ?? 0) * v;
    voo = Math.sin(Math.PI * v) * C.alturaPx;
    giro = 360 * C.voltas * v;
    defChute = pulsoElastico(
      t - C.em - C.segundos,
      -R.estalo.limite,
      R.estalo.frequencia,
      R.estalo.amortecimento,
    );
  }
  const [sx, sy] = escalaDeformacao(def + defChute);
  return (
    <g>
      <ellipse
        cx={x}
        cy={chao + 10 * esc}
        rx={120 * esc * (1 - Math.min(0.6, voo / 400))}
        ry={14 * esc}
        fill={PALETA.papelSombra}
      />
      <g
        transform={`translate(${x} ${chao - sobe - voo}) rotate(${giro} 0 ${-60 * esc}) scale(${esc * sx} ${esc * sy})`}
      >
        <BananaForma />
      </g>
    </g>
  );
};
