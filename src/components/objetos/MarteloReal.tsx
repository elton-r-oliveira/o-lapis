import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import {
  FORMAS_MARTELO,
  FormaMartelo,
  MARTELO_CABECA,
  MARTELO_CABO,
  MARTELO_EMPUNHADURA,
  MARTELO_PONTOS,
} from "../../desenhos/martelo";
import { PALETA } from "../../estilo/paleta";
import type { Pt } from "../traco/geometria";
import { DesenhoStoryboard, noPalco } from "../traco/Desenho";

// O marretao que o desenho virou (ep. 4, cena 5): objeto REAL (regra da maca).
// Madeira em 3 tons chapados (realMadeiraEscura = sombra, realMadeira = base,
// realMadeiraClara = luz), um reflexo pequeno em branco, aneis de metal em
// grafite. Sem contorno de lapis e sem fervura. Mesma silhueta do desenho
// (src/desenhos/martelo.ts).
// Sai da parede: no instante `em` o desenho some (use `desenho.someEm` igual) e o
// martelo real destaca do papel (cresce um pouco, vindo para a camera, com a
// sombra dele aparecendo na parede), voa num arco ate a pose de destino (as maos)
// e chega com um achatamento elastico ao longo do cabo.

/** Pose do martelo no palco: pivo na PEGADA (mao de baixo). 0 grau = cabeca para cima. */
export type PoseMartelo = { x: number; y: number; anguloGraus: number; escala: number };

export type MarteloStoryboard = {
  /** Instante em que sai da parede (o desenho some nesse instante: `desenho.someEm` igual). */
  em: number;
  /** Destacar do papel (s): cresce ate `destacarEscala` e a sombra aparece na parede. */
  destacarSegundos: number;
  destacarEscala: number;
  /** Voo da parede ate o destino (s, depois de destacar). */
  vooSegundos: number;
  /** Altura extra do arco do voo (px do palco, para cima). */
  arcoPx: number;
  /** Giro extra no voo (graus, alem de ir de 0 ao angulo do destino; ex.: -360 = uma volta). */
  giroExtraGraus: number;
  /** Onde ele chega (pegada no palco). Escala padrao: a do desenho. */
  destino: { x: number; y: number; anguloGraus: number; escala?: number };
  /** Achatamento na chegada (ao longo do cabo). */
  pouso: { limite: number; frequencia: number; amortecimento: number };
  /** Sombra na parede ao destacar: deslocamento maximo (px do palco). */
  sombraPx: Pt;
};

const ID = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "_");

/** Faixa de metal entre a curva do anel e a mesma curva deslocada em x (`larg`). */
const faixa = (x: number, larg: number) => {
  const s = Math.sign(x);
  const a = x - (s * larg) / 2;
  const b = x + (s * larg) / 2;
  const curva = (cx: number, ida: boolean) => {
    const k = (cx / 110) * 11;
    return ida
      ? `${cx} -296 C ${cx + k} -240 ${cx + k} -160 ${cx} -100`
      : `${cx} -100 C ${cx + k} -160 ${cx + k} -240 ${cx} -296`;
  };
  return `M ${curva(a, true)} L ${curva(b, false)} Z`;
};
const LARG_ANEL = 26;
const XS_ANEIS = [-110, 110];
const CABO_FECHADO = `${MARTELO_CABO} Z`;
const CABECA_FECHADA = `${MARTELO_CABECA} Z`;

/**
 * O martelo real com o PIVO na pegada (mao de baixo) em (0, 0), coords do desenho
 * (a escala e o giro ficam com quem chama). Cabeca para cima (y negativo).
 * Use `pontoNoMartelo` para achar a mao de cima e a cabeca no palco.
 */
export const MarteloForma: React.FC<{ id: string; forma?: FormaMartelo }> = ({
  id,
  forma = "reto",
}) => {
  if (forma === "torto") return <MarteloTortoForma id={id} />;
  return <MarteloRetoForma id={id} />;
};

/**
 * O martelo TORTO real (ep. 5): a mesma silhueta do desenho torto
 * (MARTELO_TORTO_*), em madeira chapada: cabeca desigual, aneis tortos, cabo
 * curvo. Pivo na pegada, como o reto.
 */
const MarteloTortoForma: React.FC<{ id: string }> = ({ id }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const base = `${ID(id)}-torto-${uid}`;
  const F = FORMAS_MARTELO.torto;
  const cabeca = `${F.cabeca} Z`;
  const cabo = `${F.cabo} Z`;
  const { pegada } = F.pontos;
  return (
    <g transform={`translate(${-pegada.x} ${-pegada.y})`}>
      <defs>
        <clipPath id={`${base}-cabeca`}>
          <path d={cabeca} />
        </clipPath>
        <clipPath id={`${base}-cabo`}>
          <path d={cabo} />
        </clipPath>
      </defs>
      {/* cabo: sombra (o proprio cabo deslocado), base e luz */}
      <path d={cabo} fill={PALETA.realMadeiraEscura} />
      <g clipPath={`url(#${base}-cabo)`}>
        <path d={cabo} fill={PALETA.realMadeira} transform="translate(-12 0)" />
        <path
          d="M -16 -100 C -18 -20 -2 50 6 128"
          fill="none"
          stroke={PALETA.realMadeiraClara}
          strokeWidth={9}
          strokeLinecap="round"
        />
        {F.empunhadura.map((d, k) => (
          <path
            key={k}
            d={d}
            stroke={PALETA.realMadeiraEscura}
            strokeWidth={11}
            strokeLinecap="round"
          />
        ))}
      </g>
      {/* cabeca: sombra embaixo, base deslocada para cima, faixa de luz, veio */}
      <path d={cabeca} fill={PALETA.realMadeiraEscura} />
      <g clipPath={`url(#${base}-cabeca)`}>
        <path
          d={cabeca}
          fill={PALETA.realMadeira}
          transform="translate(-6 -16) scale(0.96 0.97)"
        />
        <path
          d="M -158 -282 C -70 -300 40 -278 140 -250"
          fill="none"
          stroke={PALETA.realMadeiraClara}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d="M -80 -196 C -44 -208 -6 -186 34 -200"
          fill="none"
          stroke={PALETA.realMadeiraEscura}
          strokeWidth={6}
          strokeLinecap="round"
        />
        {/* aneis de metal (tortos como no desenho) */}
        {F.aneis.map((d, k) => (
          <g key={k}>
            <path d={d} fill="none" stroke={PALETA.grafite} strokeWidth={26} />
            <path
              d={d}
              fill="none"
              stroke={PALETA.grafiteClaro}
              strokeWidth={5}
              strokeLinecap="round"
              transform={`translate(${k === 0 ? 6 : -6} -6)`}
            />
          </g>
        ))}
      </g>
      <ellipse
        cx={-80}
        cy={-270}
        rx={18}
        ry={6}
        transform="rotate(-8 -80 -270)"
        fill={PALETA.branco}
      />
    </g>
  );
};

const MarteloRetoForma: React.FC<{ id: string }> = ({ id }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const base = `${ID(id)}-${uid}`;
  const clipCabeca = `martelo-cabeca-${base}`;
  const clipCabo = `martelo-cabo-${base}`;
  const { pegada } = MARTELO_PONTOS;
  return (
    <g transform={`translate(${-pegada.x} ${-pegada.y})`}>
      <defs>
        <clipPath id={clipCabeca}>
          <path d={CABECA_FECHADA} />
        </clipPath>
        <clipPath id={clipCabo}>
          <path d={CABO_FECHADO} />
        </clipPath>
      </defs>
      {/* cabo: base, sombra a direita, luz a esquerda, voltas da empunhadura */}
      <path d={CABO_FECHADO} fill={PALETA.realMadeira} />
      <g clipPath={`url(#${clipCabo})`}>
        <rect x={9} y={-120} width={30} height={360} fill={PALETA.realMadeiraEscura} />
        <rect x={-30} y={-120} width={16} height={360} fill={PALETA.realMadeiraClara} />
        {MARTELO_EMPUNHADURA.map((d, k) => (
          <path
            key={k}
            d={d}
            stroke={PALETA.realMadeiraEscura}
            strokeWidth={11}
            strokeLinecap="round"
          />
        ))}
        <ellipse cx={-17} cy={-40} rx={3} ry={20} fill={PALETA.branco} />
      </g>
      {/* cabeca: sombra embaixo, base deslocada para cima, faixa de luz e reflexo */}
      <path d={CABECA_FECHADA} fill={PALETA.realMadeiraEscura} />
      <g clipPath={`url(#${clipCabeca})`}>
        <path
          d={CABECA_FECHADA}
          fill={PALETA.realMadeira}
          transform="translate(-6 -16) scale(0.96 0.97)"
        />
        <path
          d="M -150 -268 C -60 -288 60 -288 150 -268 L 150 -246 C 60 -266 -60 -266 -150 -246 Z"
          fill={PALETA.realMadeiraClara}
        />
        {/* veios da madeira (tom chapado escuro) */}
        <path
          d="M -86 -200 C -50 -210 -10 -190 30 -202"
          fill="none"
          stroke={PALETA.realMadeiraEscura}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d="M -40 -160 C -10 -168 30 -152 66 -162"
          fill="none"
          stroke={PALETA.realMadeiraEscura}
          strokeWidth={5}
          strokeLinecap="round"
        />
        {/* aneis de metal: grafite, sombra embaixo e um filete de luz */}
        {XS_ANEIS.map((x, k) => (
          <g key={x}>
            <clipPath id={`${clipCabeca}-anel-${k}`}>
              <path d={faixa(x, LARG_ANEL)} />
            </clipPath>
            <path d={faixa(x, LARG_ANEL)} fill={PALETA.grafite} />
            <g clipPath={`url(#${clipCabeca}-anel-${k})`}>
              {/* sombra do anel: a mesma faixa embaixo, como na madeira */}
              <rect x={x - LARG_ANEL} y={-134} width={LARG_ANEL * 2} height={50} fill={PALETA.grafiteEscuro} />
            </g>
            <path
              d={`M ${x - Math.sign(x) * 4} -284 C ${x - Math.sign(x) * 4 + Math.sign(x) * 10} -240 ${x - Math.sign(x) * 4 + Math.sign(x) * 10} -200 ${x - Math.sign(x) * 2} -176`}
              fill="none"
              stroke={PALETA.grafiteClaro}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      {/* reflexo pequeno */}
      <ellipse
        cx={-74}
        cy={-266}
        rx={18}
        ry={6}
        transform="rotate(-6 -74 -266)"
        fill={PALETA.branco}
      />
    </g>
  );
};

/**
 * Um ponto do martelo (coords do desenho, ex.: MARTELO_PONTOS.maoDeCima) levado
 * para o palco, dada a pose (pivo na pegada).
 */
export const pontoNoMartelo = (pose: PoseMartelo, p: Pt): Pt => {
  const dx = (p.x - MARTELO_PONTOS.pegada.x) * pose.escala;
  const dy = (p.y - MARTELO_PONTOS.pegada.y) * pose.escala;
  const r = (pose.anguloGraus * Math.PI) / 180;
  return {
    x: pose.x + dx * Math.cos(r) - dy * Math.sin(r),
    y: pose.y + dx * Math.sin(r) + dy * Math.cos(r),
  };
};

/** A pose em que o martelo esta no desenho da parede (pegada no palco). */
export const poseNoDesenho = (
  b: DesenhoStoryboard,
  forma: FormaMartelo = "reto",
): PoseMartelo => {
  const p = noPalco(b, FORMAS_MARTELO[forma].pontos.pegada);
  return { x: p.x, y: p.y, anguloGraus: 0, escala: b.escala };
};

/** Pose do martelo no instante t (voo da parede ao destino), ou null antes de `em`. */
export const poseMarteloReal = (
  r: MarteloStoryboard,
  b: DesenhoStoryboard,
  t: number,
  destino?: PoseMartelo,
  forma: FormaMartelo = "reto",
): (PoseMartelo & { sx: number; sy: number; destaque: number }) | null => {
  if (t < r.em) return null;
  const de = poseNoDesenho(b, forma);
  const para: PoseMartelo = destino ?? {
    ...r.destino,
    escala: r.destino.escala ?? b.escala,
  };
  const tVoo = r.em + r.destacarSegundos;
  const tChega = tVoo + r.vooSegundos;
  // destacar: cresce (vem para a camera) com um estalo
  const ud = clamp01((t - r.em) / Math.max(1e-3, r.destacarSegundos));
  const destaque = suave(ud);
  const crescer = lerp(1, r.destacarEscala, destaque);
  // voo: arco (parabola) e giro ate o angulo do destino
  const uv = suave(clamp01((t - tVoo) / Math.max(1e-3, r.vooSegundos)));
  const arco = -r.arcoPx * 4 * uv * (1 - uv);
  const escalaVoo = lerp(de.escala * crescer, para.escala, uv);
  const ang = lerp(de.anguloGraus, para.anguloGraus + r.giroExtraGraus, uv);
  // deformacao: estalo ao destacar + estica no voo + achata na chegada
  const estalo = pulsoElastico(t - r.em, 0.12, 3, 7);
  const voando = t >= tVoo && t < tChega ? 0.1 * Math.sin(Math.PI * uv) : 0;
  const pouso = pulsoElastico(t - tChega, -r.pouso.limite, r.pouso.frequencia, r.pouso.amortecimento);
  const [sx, sy] = escalaDeformacao(estalo + voando + pouso);
  return {
    x: lerp(de.x, para.x, uv),
    y: lerp(de.y, para.y, uv) + arco,
    anguloGraus: ang,
    escala: escalaVoo,
    sx,
    sy,
    destaque: t >= tVoo ? 1 - uv : destaque,
  };
};

export const MarteloReal: React.FC<{
  martelo: MarteloStoryboard;
  /** O desenho de onde ele sai (posicao e escala iniciais). */
  desenho: DesenhoStoryboard;
  /** Destino que se mexe (ex.: as maos do Teo no instante t); substitui `martelo.destino`. */
  destinoNoTempo?: (t: number) => PoseMartelo;
  /** Deixa de desenhar neste instante (a cena passa a desenhar a MarteloForma nas maos). */
  ate?: number;
  /** A forma (a mesma do desenho de onde ele sai). */
  forma?: FormaMartelo;
}> = ({ martelo: r, desenho: b, destinoNoTempo, ate, forma = "reto" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (ate !== undefined && t >= ate) return null;
  const pose = poseMarteloReal(r, b, t, destinoNoTempo?.(t), forma);
  if (!pose) return null;
  // sombra chapada na parede: mesma silhueta, deslocada; some quando ele se afasta
  const de = poseNoDesenho(b, forma);
  const F = FORMAS_MARTELO[forma];
  const sombraU = pose.destaque;
  return (
    <g>
      {sombraU > 0.01 ? (
        <g
          transform={`translate(${de.x + r.sombraPx.x * sombraU} ${de.y + r.sombraPx.y * sombraU}) scale(${de.escala})`}
          opacity={sombraU}
        >
          <g transform={`translate(${-F.pontos.pegada.x} ${-F.pontos.pegada.y})`}>
            <path d={`${F.cabo} Z`} fill={PALETA.papelSombra} />
            <path d={`${F.cabeca} Z`} fill={PALETA.papelSombra} />
          </g>
        </g>
      ) : null}
      <g
        transform={`translate(${pose.x} ${pose.y}) rotate(${pose.anguloGraus}) scale(${pose.escala * pose.sx} ${pose.escala * pose.sy})`}
      >
        <MarteloForma id={b.semente} forma={forma} />
      </g>
    </g>
  );
};
