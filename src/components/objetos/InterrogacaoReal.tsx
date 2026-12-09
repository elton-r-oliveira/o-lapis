import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { INTERROGACAO_CONTORNO, INTERROGACAO_PONTO } from "../../desenhos/interrogacao";

// O "?" de verdade (abertura do video de apresentacao): o desenho fervendo
// sai do papel (`em`, junto com o `someEm` do desenho) e vira um objeto real,
// vermelho de verdade (tokens real*, 3 tons chapados e um reflexo branco, sem
// contorno de lapis e sem fervura). Levanta do plano do papel, cai da folha
// com gravidade ate o pe da pagina, gira um pouco e pousa com um achatamento
// elastico (o "TUM!" e a camera ficam com o storyboard). Fica deitado la.
// Mesma silhueta do desenho (desenhos/interrogacao.ts). Pivo na base do ponto.

export type InterrogacaoRealStoryboard = {
  em: number;
  /** Mesmo lugar e escala do desenho. */
  x: number;
  y: number;
  escala: number;
  /** Descola do papel: cresce um pouco e sobe, com a sombra aparecendo. */
  levanta: { segundos: number; escala: number; subirPx: number; sombraPx: number };
  /** Cai da folha ate `chaoY` (onde a base do ponto pousa), girando. */
  queda: { em: number; segundos: number; chaoY: number; deslocX: number; giroGraus: number };
  pouso: { intensidade: number; frequencia: number; amortecimento: number };
  /** Sombra chapada no chao (elipse `papelSombra`). */
  sombraChao: { rx: number; ry: number };
};

/** Base do ponto (pivo) nas coordenadas do desenho. */
const BASE = { x: 5, y: 274 };

const Forma: React.FC<{ id: string }> = ({ id }) => {
  const idClipC = `interrogacao-c-${id}`;
  const idClipP = `interrogacao-p-${id}`;
  return (
    <g>
      <defs>
        <clipPath id={idClipC}>
          <path d={INTERROGACAO_CONTORNO} />
        </clipPath>
        <clipPath id={idClipP}>
          <path d={INTERROGACAO_PONTO} />
        </clipPath>
      </defs>
      {/* sombra (base escura) + tom do meio deslocado para cima/esquerda + luz */}
      <path d={INTERROGACAO_CONTORNO} fill={PALETA.realVermelhoEscuro} />
      <g clipPath={`url(#${idClipC})`}>
        <path d={INTERROGACAO_CONTORNO} fill={PALETA.realVermelho} transform="translate(-12 -12)" />
        <path
          d="M -128 -150 C -124 -238 -66 -290 4 -292"
          fill="none"
          stroke={PALETA.realVermelhoClaro}
          strokeWidth={20}
          strokeLinecap="round"
        />
        <path d="M -8 -10 L -8 96" fill="none" stroke={PALETA.realVermelhoClaro} strokeWidth={14} strokeLinecap="round" />
      </g>
      <path d={INTERROGACAO_PONTO} fill={PALETA.realVermelhoEscuro} />
      <g clipPath={`url(#${idClipP})`}>
        <path d={INTERROGACAO_PONTO} fill={PALETA.realVermelho} transform="translate(-8 -8)" />
        <ellipse cx={-12} cy={206} rx={14} ry={10} fill={PALETA.realVermelhoClaro} />
      </g>
      {/* reflexo pequeno */}
      <ellipse cx={-70} cy={-262} rx={16} ry={9} fill={PALETA.branco} transform="rotate(-38 -70 -262)" />
      <ellipse cx={-16} cy={200} rx={7} ry={5} fill={PALETA.branco} />
    </g>
  );
};

export const InterrogacaoReal: React.FC<{ real: InterrogacaoRealStoryboard }> = ({ real: r }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const t = frame / fps;
  if (t < r.em) return null;
  const e = r.escala;
  // base do ponto no papel (antes de sair)
  const base0 = { x: r.x + BASE.x * e, y: r.y + BASE.y * e };
  const uLev = suave(clamp01((t - r.em) / Math.max(1e-3, r.levanta.segundos)));
  const q = r.queda;
  const uQ = clamp01((t - q.em) / Math.max(1e-3, q.segundos));
  const cai = uQ * uQ; // gravidade
  const yLev = base0.y - r.levanta.subirPx * uLev;
  const baseY = lerp(yLev, q.chaoY, cai);
  const baseX = base0.x + q.deslocX * suave(uQ);
  const giro = q.giroGraus * suave(uQ);
  const esc = e * lerp(1, r.levanta.escala, uLev);
  const pousou = t >= q.em + q.segundos;
  const [sx, sy] = pousou
    ? escalaDeformacao(-pulsoElastico(t - (q.em + q.segundos), r.pouso.intensidade, r.pouso.frequencia, r.pouso.amortecimento))
    : [1, 1];
  // sombra: no papel (descolando) e depois no chao (cresce ao chegar)
  const sombraPapel = r.levanta.sombraPx * uLev * (1 - cai);
  const pertoChao = cai;
  return (
    <g>
      {pertoChao > 0 ? (
        <ellipse
          cx={baseX}
          cy={q.chaoY}
          rx={r.sombraChao.rx * lerp(0.3, 1, pertoChao)}
          ry={r.sombraChao.ry * lerp(0.3, 1, pertoChao)}
          fill={PALETA.papelSombra}
        />
      ) : null}
      {sombraPapel > 0.5 ? (
        <g
          transform={`translate(${baseX + sombraPapel} ${baseY + sombraPapel}) rotate(${giro}) scale(${esc}) translate(${-BASE.x} ${-BASE.y})`}
        >
          <path d={INTERROGACAO_CONTORNO} fill={PALETA.papelSombra} />
          <path d={INTERROGACAO_PONTO} fill={PALETA.papelSombra} />
        </g>
      ) : null}
      <g
        transform={`translate(${baseX} ${baseY}) rotate(${giro}) scale(${esc * sx} ${esc * sy}) translate(${-BASE.x} ${-BASE.y})`}
      >
        <Forma id={uid} />
      </g>
    </g>
  );
};
