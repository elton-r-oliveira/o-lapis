import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { Caminhada, caminhadaAtiva, caminhadaNoTempo, peCaminhada } from "../boneco/Boneco";

// Perseguidor (HISTORIA.md): figura de sobretudo e chapeu, SEM ROSTO. Um unico
// modelo repetido. Silhueta em grafite (cabeca lisa, sem nenhum traco de rosto).
// Sem rosto, a virada da cabeca se le pela copa do chapeu, pela aba e pela
// gola, que passam para um lado. Origem no chao, entre os pes.
// Opcionais (ep. 2): anda (`caminhadas`, mesmo formato do Teo), carrega a
// maleta preta e pode perder o chapeu. Sem esses campos o desenho e o do ep. 1.

export type PerseguidorStoryboard = {
  /** Identidade (todos sao o mesmo modelo); usada em ids e ruido. */
  semente?: string;
  x: number;
  y: number;
  escala: number;
  /** So aparece a partir deste instante (segundos da cena). */
  desde?: number;
  /**
   * Viradas de cabeca, em ordem: a partir de `em` (segundos da cena) a cabeca
   * vai para `para` (-1 esquerda da tela, 0 de frente, +1 direita) em `segundos`.
   */
  viradas?: { em: number; para: number; segundos: number }[];
  /**
   * Andar: `deX`/`paraX` somados a `x`, passos pela distancia (`passoPx` em px
   * do perseguidor). `bracosGraus` = balanco do braco com a maleta,
   * `troncoGraus` = inclinacao para a frente, `quiquePx` = sobe a cada passo.
   */
  caminhadas?: Caminhada[];
  /** Presente = carrega a maleta preta (a mesma nos tres). */
  maleta?: { abreEm?: number; abrirSegundos?: number };
  /** false = sem chapeu (cabeca lisa). Padrao: com chapeu. */
  chapeu?: boolean;
};

const CASACO = "M -62 -330 L 62 -330 L 80 -100 L -80 -100 Z";
const QUADRIL_Y = -112;
const PERNA_X = 22;
// braco com a maleta: do ombro ate a mao, do lado esquerdo da tela
const OMBRO = { x: -64, y: -318 };
const MAO = { x: -94, y: -158 };
const MALETA = { largura: 96, altura: 66, alca: 18 };

export const Perseguidor: React.FC<{ perseguidor: PerseguidorStoryboard }> = ({
  perseguidor: p,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (p.desde !== undefined && t < p.desde) return null;
  let v = 0;
  for (const g of p.viradas ?? []) {
    if (t < g.em) break;
    v += (g.para - v) * suave((t - g.em) / Math.max(1e-3, g.segundos));
  }
  const av = Math.abs(v);
  const comChapeu = p.chapeu !== false;

  // ---- andar ----
  const anda = caminhadaNoTempo(p, t);
  const c = caminhadaAtiva(p.caminhadas, t);
  let pes: { x: number; y: number }[] | null = null;
  let sobe = 0;
  let inclina = 0;
  let balanco = 0;
  if (c && anda.peso > 0) {
    const k = c.emenda ? 1 : suave((t - c.inicio) / Math.max(1e-3, c.rampaSegundos));
    pes = [anda.fase, anda.fase + 0.5].map((f) => {
      const pe = peCaminhada(c, f);
      return { x: anda.sentido * pe.x * k, y: pe.y * k };
    });
    sobe = anda.peso * (0.5 - 0.5 * Math.cos(4 * Math.PI * anda.fase)) * c.quiquePx;
    inclina = anda.sentido * c.troncoGraus * anda.peso;
    balanco = Math.sin(2 * Math.PI * anda.fase) * c.bracosGraus * anda.peso;
  }

  const pernas = pes ? (
    pes.map((pe, i) => {
      const hx = i === 0 ? -PERNA_X : PERNA_X;
      return (
        <line
          key={i}
          x1={hx}
          y1={QUADRIL_Y - sobe}
          x2={hx + pe.x}
          y2={-pe.y}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={24}
        />
      );
    })
  ) : (
    <>
      <rect x={-34} y={-112} width={24} height={112} fill={PALETA.grafiteEscuro} />
      <rect x={10} y={-112} width={24} height={112} fill={PALETA.grafiteEscuro} />
    </>
  );

  const maleta = p.maleta ? (
    <g transform={`rotate(${balanco} ${OMBRO.x} ${OMBRO.y})`}>
      <line
        x1={OMBRO.x}
        y1={OMBRO.y}
        x2={MAO.x}
        y2={MAO.y}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={26}
        strokeLinecap="round"
      />
      {/* a maleta fica pendurada na mao (sempre na vertical) */}
      <g transform={`rotate(${-balanco} ${MAO.x} ${MAO.y})`}>
        <path
          d={`M ${MAO.x - 14} ${MAO.y + 6 + MALETA.alca} L ${MAO.x - 14} ${MAO.y + 4} L ${MAO.x + 14} ${MAO.y + 4} L ${MAO.x + 14} ${MAO.y + 6 + MALETA.alca}`}
          fill="none"
          stroke={PALETA.grafiteEscuro}
          strokeWidth={7}
        />
        <rect
          x={MAO.x - MALETA.largura / 2}
          y={MAO.y + 4 + MALETA.alca}
          width={MALETA.largura}
          height={MALETA.altura}
          rx={6}
          fill={PALETA.grafiteEscuro}
        />
        {/* fecho */}
        <rect
          x={MAO.x - 8}
          y={MAO.y + 12 + MALETA.alca}
          width={16}
          height={9}
          fill={PALETA.grafite}
        />
      </g>
    </g>
  ) : null;

  const corpo = (
    <>
      {/* sobretudo */}
      <path d={CASACO} fill={PALETA.grafiteEscuro} />
      {/* abertura do casaco: linha mais clara, desloca um pouco ao virar */}
      <line
        x1={4 * v}
        y1={-300}
        x2={6 * v}
        y2={-104}
        stroke={PALETA.grafite}
        strokeWidth={5}
      />
      {/* pescoco/cabeca lisa, sem rosto (fica mais estreita de perfil) */}
      <ellipse
        cx={6 * v}
        cy={-382}
        rx={44 - 12 * av}
        ry={48}
        fill={PALETA.grafite}
      />
      {/* gola levantada: o lado para onde vira sobe */}
      <path
        d={`M -64 -330 L ${-40 + 6 * v} ${-372 - (v < 0 ? 14 * av : 0)} L -18 -330 Z`}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M 64 -330 L ${40 + 6 * v} ${-372 - (v > 0 ? 14 * av : 0)} L 18 -330 Z`}
        fill={PALETA.grafiteEscuro}
      />
      {comChapeu ? (
        <>
          {/* chapeu: aba e copa deslizam para o lado da virada */}
          <ellipse
            cx={16 * v}
            cy={-418}
            rx={76 - 10 * av}
            ry={13}
            fill={PALETA.grafiteEscuro}
          />
          <path
            d={`M ${-42 + 32 * v} -418 L ${-36 + 32 * v} -480 Q ${0 + 32 * v} -492 ${36 + 32 * v} -480 L ${42 + 32 * v} -418 Z`}
            fill={PALETA.grafiteEscuro}
          />
          {/* fita do chapeu */}
          <rect
            x={-41 + 32 * v}
            y={-434}
            width={82}
            height={10}
            fill={PALETA.grafite}
          />
        </>
      ) : null}
      {maleta}
    </>
  );

  return (
    <g transform={`translate(${p.x + anda.dx} ${p.y}) scale(${p.escala})`}>
      {pernas}
      {sobe !== 0 || inclina !== 0 ? (
        <g transform={`translate(0 ${-sobe}) rotate(${inclina} 0 ${QUADRIL_Y})`}>{corpo}</g>
      ) : (
        corpo
      )}
    </g>
  );
};
