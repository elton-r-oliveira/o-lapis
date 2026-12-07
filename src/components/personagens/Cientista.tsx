import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { balancoRuido } from "../../animacao/ruido";
import { ciclo, clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import {
  Caminhada,
  caminhadaAtiva,
  caminhadaNoTempo,
  peCaminhada,
} from "../boneco/Boneco";
import { bracoFK, pathMembro, Ponto } from "../boneco/membros";

// Cientista (ep. 4): o MESMO tipo de figura dos perseguidores (mesma altura,
// pernas, cabeca lisa sem rosto, origem no chao entre os pes), com JALECO
// branco de contorno grafite (abre na frente, comprido ate o joelho) e OCULOS
// (dois aros redondos em grafiteEscuro). Sem rosto e sem chapeu: a virada da
// cabeca se le pelos oculos e pela abertura do jaleco, que passam para um lado.
// Tudo o que muda no tempo vem do storyboard (segundos da cena).

/** Estado do braco que segura (0..1 entre baixo e alto) em chaves suaves. */
export type ChaveBraco = { em: number; alto: boolean; segundos: number };

export type CientistaStoryboard = {
  /** Identidade: ids, ruido do idle. */
  semente?: string;
  x: number;
  y: number;
  escala: number;
  /** Espelha a figura (a mao que segura passa para a esquerda da tela). */
  espelhar?: boolean;
  /** So aparece a partir deste instante (segundos da cena). */
  desde?: number;
  /** Viradas de cabeca (mesmo formato do Perseguidor): -1 esquerda da tela, 0 frente, +1 direita. */
  viradas?: { em: number; para: number; segundos: number }[];
  /** Andar (mesmo formato do Teo e do Perseguidor). */
  caminhadas?: Caminhada[];
  /**
   * Idle lento: respiracao (sobe o tronco em px) e balanco de ruido (graus,
   * pivo no quadril). Ausente ou amplitudes 0 = imovel.
   */
  idle?: {
    respiracao: { amplitudePx: number; cicloSegundos: number };
    balanco: { graus: number; cicloSegundos: number };
  };
  /**
   * Congela: a partir de `em` fica TOTALMENTE imovel (o idle para onde estava,
   * sem salto). As viradas continuam valendo (use uma virada ate `em` para
   * deixa-lo olhando para um lado).
   */
  congela?: { em: number };
  /**
   * O que tem na mao (direita da tela; esquerda se `espelhar`). `bracoAlto`:
   * braco erguido (prancheta no alto, frasco na altura dos olhos) desde o
   * inicio; `ergue`: trocas no tempo (cada chave vai ao novo estado em `segundos`).
   */
  segura?: {
    objeto: "frasco" | "prancheta";
    bracoAlto?: boolean;
    ergue?: ChaveBraco[];
  };
  /**
   * Despejando o frasco (precisa de `segura.objeto = "frasco"`): a partir de `em`
   * o braco vai para a frente e o frasco inclina `graus` em `inclinarSegundos`;
   * o fio de liquido sai da boca do frasco e cai ate `fioAteY` (px da figura,
   * relativo aos pes; ex.: -150 = tampo de uma bancada), levando
   * `fioQuedaSegundos` para chegar. A partir de `transbordaEm` a poca cresce em
   * `poca` (px da figura; y ausente = chao) ate `larguraPx` em `crescerSegundos`.
   */
  frascoDespejando?: {
    em: number;
    inclinarSegundos: number;
    graus: number;
    fioAteY: number;
    fioQuedaSegundos: number;
    transbordaEm?: number;
    poca?: { x: number; y?: number; larguraPx: number; crescerSegundos: number };
  };
  /**
   * Pulinho de susto: sobe `alturaPx` (px da figura) e cai em `segundos`; os
   * bracos abrem `bracosGraus`; estica na saida e achata na chegada (`deformacao`).
   */
  susto?: {
    em: number;
    alturaPx: number;
    segundos: number;
    bracosGraus: number;
    deformacao: { limite: number; frequencia: number; amortecimento: number };
  };
  /** true = na faixa da frente: a cena desenha por cima do Teo. */
  naFrente?: boolean;
  /**
   * Visto de costas (camera atras dele), mesmo formato do Boneco: intervalos em
   * segundos da cena (fim exclusivo). Sem oculos, nuca de cabelo, jaleco por
   * tras (costura central, meio-cinto, abertura de baixo e gola). O que ele
   * segura fica na frente do corpo (escondido); com o braco alto aparece ao lado
   * da cabeca e, despejando, o frasco e o fio aparecem ao lado do corpo. A mao
   * que segura continua na direita da tela (use `espelhar` para trocar). As
   * viradas so deslizam e inclinam de leve a cabeca.
   */
  deCostas?: { de: number; ate: number }[];
};

// ---- geometria (px da figura, mesma do Perseguidor) ----
const QUADRIL_Y = -112;
const PERNA_X = 22;
const OMBRO_Y = -318;
const OMBRO_X = 58;
const BRACO = 88;
const ANTEBRACO = 84;
const CABECA = { y: -382, rx: 44, ry: 48 };
const BARRA_Y = -58;
const ABRE_Y = -178;
const JALECO = `M -60 -330 Q -66 -330 -67 -320 L -80 ${BARRA_Y} L 80 ${BARRA_Y} L 67 -320 Q 66 -330 60 -330 Z`;
const CONTORNO = 6;

// Angulos (graus a partir de "pendurado", + = para a direita da tela) do braco que segura.
const BRACO_SEGURA = {
  prancheta: { baixo: [22, 112], alto: [158, 16] },
  frasco: { baixo: [22, 104], alto: [118, 52] },
  despejo: [72, 8],
} as const;
const BRACO_SOLTO = [8, -6];
// De costas: baixo = antebraco para a frente (escondido atras do corpo); alto =
// mao ao lado da cabeca; despejo = braco aberto para o lado.
const BRACO_SEGURA_COSTAS = {
  prancheta: { baixo: [6, -60], alto: [130, 40] },
  frasco: { baixo: [6, -60], alto: [112, 58] },
  despejo: [66, 14],
} as const;

/** Valor 0..1 de chaves suaves (cada chave parte de onde estava). */
const chavesSuaves = (
  inicial: number,
  chaves: { em: number; valor: number; segundos: number }[],
  t: number,
) => {
  let v = inicial;
  for (const c of chaves) {
    if (t < c.em) break;
    v += (c.valor - v) * suave((t - c.em) / Math.max(1e-3, c.segundos));
  }
  return v;
};

const girar = (p: Ponto, graus: number, c: Ponto): Ponto => {
  const r = (graus * Math.PI) / 180;
  const x = p.x - c.x;
  const y = p.y - c.y;
  return {
    x: c.x + x * Math.cos(r) - y * Math.sin(r),
    y: c.y + x * Math.sin(r) + y * Math.cos(r),
  };
};

/** Manga branca com contorno grafite (ombro, cotovelo, mao). */
const Manga: React.FC<{ ombro: Ponto; cotovelo: Ponto; mao: Ponto }> = ({
  ombro,
  cotovelo,
  mao,
}) => {
  const d = pathMembro(ombro, cotovelo, mao);
  return (
    <>
      <path
        d={d}
        fill="none"
        stroke={PALETA.grafite}
        strokeWidth={30 + CONTORNO}
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        stroke={PALETA.branco}
        strokeWidth={30 - CONTORNO}
        strokeLinecap="round"
      />
    </>
  );
};

const Mao: React.FC<{ p: Ponto }> = ({ p }) => (
  <circle cx={p.x} cy={p.y} r={15} fill={PALETA.grafite} />
);

// ---- objetos na mao (origem na mao, em pe no mundo) ----

const Prancheta: React.FC = () => (
  <g>
    {/* a mao segura a borda de baixo */}
    <rect x={-44} y={-112} width={88} height={118} rx={8} fill={PALETA.grafite} />
    <rect x={-35} y={-98} width={70} height={94} fill={PALETA.branco} />
    {[-76, -60, -44, -28].map((y, k) => (
      <line
        key={y}
        x1={-26}
        y1={y}
        x2={k % 2 ? 14 : 24}
        y2={y}
        stroke={PALETA.grafiteClaro}
        strokeWidth={5}
        strokeLinecap="round"
      />
    ))}
    <rect x={-18} y={-120} width={36} height={18} rx={4} fill={PALETA.grafiteEscuro} />
  </g>
);

// A prancheta vista por tras: so o verso liso e a ponta do prendedor.
const PranchetaCostas: React.FC = () => (
  <g>
    <rect x={-18} y={-120} width={36} height={18} rx={4} fill={PALETA.grafiteEscuro} />
    <rect x={-44} y={-112} width={88} height={118} rx={8} fill={PALETA.grafite} />
  </g>
);

// Frasco (erlenmeyer), origem na pegada do gargalo; boca em (0, -FRASCO_BOCA).
const FRASCO_BOCA = 30;
const FRASCO =
  "M -9 -30 L 9 -30 L 9 2 L 36 64 Q 38 72 30 72 L -30 72 Q -38 72 -36 64 L -9 2 Z";
// pontos do contorno para achar o nivel do liquido (o mais baixo no mundo)
const FRASCO_PONTOS: Ponto[] = [
  { x: -9, y: -30 },
  { x: 9, y: -30 },
  { x: 9, y: 2 },
  { x: 34, y: 70 },
  { x: -34, y: 70 },
  { x: -9, y: 2 },
];

const Frasco: React.FC<{ graus: number; idClip: string; nivelPx: number }> = ({
  graus,
  idClip,
  nivelPx,
}) => {
  // o liquido fica sempre na parte mais baixa (no mundo), com a superficie reta
  const r = (graus * Math.PI) / 180;
  const baixo = Math.max(
    ...FRASCO_PONTOS.map((p) => p.x * Math.sin(r) + p.y * Math.cos(r)),
  );
  return (
    <g transform={`rotate(${graus})`}>
      <clipPath id={idClip}>
        <path d={FRASCO} />
      </clipPath>
      <path d={FRASCO} fill={PALETA.papel} />
      <g clipPath={`url(#${idClip})`}>
        <g transform={`rotate(${-graus})`}>
          <rect
            x={-120}
            y={baixo - nivelPx}
            width={240}
            height={nivelPx + 40}
            fill={PALETA.grafiteClaro}
          />
        </g>
      </g>
      <path
        d={FRASCO}
        fill="none"
        stroke={PALETA.grafiteEscuro}
        strokeWidth={CONTORNO}
        strokeLinejoin="round"
      />
      {/* aro da boca */}
      <rect x={-13} y={-36} width={26} height={9} rx={3} fill={PALETA.grafiteEscuro} />
    </g>
  );
};

export const Cientista: React.FC<{ cientista: CientistaStoryboard }> = ({
  cientista: c,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = React.useId();
  const t = frame / fps;
  if (c.desde !== undefined && t < c.desde) return null;
  const costas = (c.deCostas ?? []).some((j) => t >= j.de && t < j.ate);
  const id = `cientista-${c.semente ?? "c"}-${uid}`.replace(/[^a-zA-Z0-9_-]/g, "_");

  // ---- cabeca: viradas ----
  let v = 0;
  for (const g of c.viradas ?? []) {
    if (t < g.em) break;
    v += (g.para - v) * suave((t - g.em) / Math.max(1e-3, g.segundos));
  }
  const av = Math.abs(v);

  // ---- idle (congelado: para onde estava) ----
  const tIdle = c.congela ? Math.min(t, c.congela.em) : t;
  const resp = c.idle
    ? c.idle.respiracao.amplitudePx *
      ciclo(tIdle, c.idle.respiracao.cicloSegundos)
    : 0;
  const balIdle = c.idle
    ? balancoRuido(
        tIdle,
        `${c.semente ?? "cientista"}-idle`,
        c.idle.balanco.graus,
        c.idle.balanco.cicloSegundos,
      )
    : 0;

  // ---- andar (como o Perseguidor) ----
  const anda = caminhadaNoTempo(c, t);
  const ca = caminhadaAtiva(c.caminhadas, t);
  let pes: Ponto[] | null = null;
  let sobe = 0;
  let inclina = 0;
  let balanco = 0;
  if (ca && anda.peso > 0) {
    const k = ca.emenda
      ? 1
      : suave((t - ca.inicio) / Math.max(1e-3, ca.rampaSegundos));
    pes = [anda.fase, anda.fase + 0.5].map((f) => {
      const pe = peCaminhada(ca, f);
      return { x: anda.sentido * pe.x * k, y: pe.y * k };
    });
    sobe =
      anda.peso * (0.5 - 0.5 * Math.cos(4 * Math.PI * anda.fase)) * ca.quiquePx;
    inclina = anda.sentido * ca.troncoGraus * anda.peso;
    balanco = Math.sin(2 * Math.PI * anda.fase) * ca.bracosGraus * anda.peso;
  }

  // ---- susto: pulinho com esticar/achatar ----
  let pulo = 0;
  let bracosSusto = 0;
  let deform = 0;
  if (c.susto && t >= c.susto.em) {
    const s = c.susto;
    const u = clamp01((t - s.em) / Math.max(1e-3, s.segundos));
    pulo = s.alturaPx * Math.sin(Math.PI * u);
    bracosSusto = s.bracosGraus * Math.sin(Math.PI * u);
    const d = s.deformacao;
    deform =
      pulsoElastico(t - s.em, d.limite, d.frequencia, d.amortecimento) +
      pulsoElastico(t - s.em - s.segundos, -d.limite, d.frequencia, d.amortecimento);
  }
  const [dsx, dsy] = escalaDeformacao(deform);

  // ---- braco que segura (direita da tela no desenho) ----
  const seg = c.segura;
  const alto = seg
    ? chavesSuaves(
        seg.bracoAlto ? 1 : 0,
        (seg.ergue ?? []).map((k) => ({ em: k.em, valor: k.alto ? 1 : 0, segundos: k.segundos })),
        t,
      )
    : 0;
  const desp = c.frascoDespejando;
  const despejo =
    seg?.objeto === "frasco" && desp && t >= desp.em
      ? suave((t - desp.em) / Math.max(1e-3, desp.inclinarSegundos))
      : 0;
  let angD: number[] = [BRACO_SOLTO[0], BRACO_SOLTO[1]];
  if (seg) {
    const tabela = costas ? BRACO_SEGURA_COSTAS : BRACO_SEGURA;
    const tab = tabela[seg.objeto];
    angD = [0, 1].map((i) => lerp(tab.baixo[i], tab.alto[i], alto));
    angD = [0, 1].map((i) => lerp(angD[i], tabela.despejo[i], despejo));
  } else {
    angD = [angD[0] - balanco, angD[1]];
  }
  angD[0] += bracosSusto;
  const angE = [-BRACO_SOLTO[0] + balanco - bracosSusto, -BRACO_SOLTO[1]];

  const ombroE = { x: -OMBRO_X, y: OMBRO_Y };
  const ombroD = { x: OMBRO_X, y: OMBRO_Y };
  const bE = bracoFK(ombroE, angE[0], angE[1], BRACO, ANTEBRACO);
  const bD = bracoFK(ombroD, angD[0], angD[1], BRACO, ANTEBRACO);

  // ---- frasco / prancheta na mao ----
  const grausFrasco = desp ? desp.graus * despejo : 0;
  const giroCorpo = inclina + balIdle;
  const pivo = { x: 0, y: QUADRIL_Y };
  let objeto: React.ReactNode = null;
  if (seg?.objeto === "prancheta")
    objeto = (
      <g transform={`translate(${bD.mao.x} ${bD.mao.y + 8}) rotate(${-giroCorpo})`}>
        {costas ? <PranchetaCostas /> : <Prancheta />}
      </g>
    );
  if (seg?.objeto === "frasco")
    objeto = (
      <g transform={`translate(${bD.mao.x} ${bD.mao.y}) rotate(${-giroCorpo})`}>
        <Frasco graus={grausFrasco} idClip={`${id}-frasco`} nivelPx={34} />
      </g>
    );

  // ---- fio de liquido e poca (fora do giro do corpo: caem na vertical) ----
  let fio: React.ReactNode = null;
  let poca: React.ReactNode = null;
  if (seg?.objeto === "frasco" && desp && despejo > 0.5) {
    // boca do frasco no referencial da figura
    const r = (grausFrasco * Math.PI) / 180;
    const bocaCorpo = {
      x: bD.mao.x + FRASCO_BOCA * Math.sin(r),
      y: bD.mao.y - FRASCO_BOCA * Math.cos(r),
    };
    const boca = girar(bocaCorpo, giroCorpo, pivo);
    boca.y -= sobe + pulo + resp;
    // o fio comeca quando o frasco passa da metade da inclinacao
    const tInicio = desp.em + desp.inclinarSegundos * 0.5;
    const queda = suave((t - tInicio) / Math.max(1e-3, desp.fioQuedaSegundos));
    const yFim = lerp(boca.y, desp.fioAteY, queda);
    // sai da boca com um arco curto para fora e cai reto
    const fora = 14;
    fio = (
      <g>
        <path
          d={`M ${boca.x} ${boca.y} Q ${boca.x + fora} ${boca.y + 6} ${boca.x + fora} ${Math.min(yFim, boca.y + 30)} L ${boca.x + fora} ${yFim}`}
          fill="none"
          stroke={PALETA.grafiteClaro}
          strokeWidth={10}
          strokeLinecap="round"
        />
        {queda >= 1 ? (
          <ellipse
            cx={boca.x + fora}
            cy={desp.fioAteY}
            rx={16}
            ry={5}
            fill={PALETA.grafiteClaro}
          />
        ) : null}
      </g>
    );
    if (desp.poca && desp.transbordaEm !== undefined && t >= desp.transbordaEm) {
      const pc = desp.poca;
      const u = clamp01((t - desp.transbordaEm) / Math.max(1e-3, pc.crescerSegundos));
      // cresce rapido e vai desacelerando (o liquido espalha)
      const w = (pc.larguraPx / 2) * Math.sqrt(u);
      poca =
        w > 0.5 ? (
          <ellipse
            cx={pc.x}
            cy={pc.y ?? 0}
            rx={w}
            ry={Math.max(2, w * 0.18)}
            fill={PALETA.grafiteClaro}
          />
        ) : null;
    }
  }

  // ---- pernas ----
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

  // ---- corpo: jaleco, cabeca, oculos, bracos ----
  const dx = 8 * v; // abertura e gola deslizam para o lado da virada
  const yTopo = -330;
  const cabecaX = 6 * v;
  const cabecaY = CABECA.y;
  const rxCab = CABECA.rx - 12 * av;
  // oculos: aros deslizam com a virada; o do lado de tras fica mais estreito
  const oculos = [-1, 1].map((lado) => {
    const atras = Math.sign(v) === -lado ? av : 0;
    return {
      x: cabecaX + 9 * v + lado * 16 * (1 - 0.3 * av),
      rx: 14 * (1 - 0.45 * atras),
    };
  });
  const oculosY = cabecaY - 4;
  // ---- de costas: nuca de cabelo, jaleco por tras; o que segura fica na
  // frente do corpo (desenhado ANTES do jaleco: so aparece o que sai pelos lados)
  const dxC = -8 * v; // a costura desliza para o lado oposto ao da virada
  const ladoCab = -7 * v; // o cabelo cobre mais o lado de tras da virada
  const bracoCima = pathMembro(
    ombroD,
    { x: (ombroD.x + bD.cotovelo.x) / 2, y: (ombroD.y + bD.cotovelo.y) / 2 },
    bD.cotovelo,
  );
  const antebraco = `M ${bD.cotovelo.x} ${bD.cotovelo.y} L ${bD.mao.x} ${bD.mao.y}`;
  const corpoCostas = (
    <g transform={`translate(0 ${-resp})`}>
      {/* braco que segura, inteiro por tras do jaleco, com o objeto */}
      {seg ? (
        <>
          {/* antebraco reto (o ombro vai por cima do jaleco, mais abaixo) */}
          <path d={antebraco} fill="none" stroke={PALETA.grafite} strokeWidth={30 + CONTORNO} strokeLinecap="round" />
          <path d={antebraco} fill="none" stroke={PALETA.branco} strokeWidth={30 - CONTORNO} strokeLinecap="round" />
          {objeto}
          <Mao p={bD.mao} />
        </>
      ) : null}
      <path
        d={JALECO}
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeWidth={CONTORNO}
        strokeLinejoin="round"
      />
      {/* costura central das costas e abertura de baixo (aba sobre aba) */}
      <line x1={dxC} y1={-318} x2={dxC} y2={-128} stroke={PALETA.grafite} strokeWidth={4} />
      <path
        d={`M ${dxC} -128 L ${dxC + 5} ${BARRA_Y + 2}`}
        fill="none"
        stroke={PALETA.grafite}
        strokeWidth={CONTORNO}
        strokeLinecap="round"
      />
      {/* meio-cinto com dois botoes */}
      <rect
        x={dxC - 42}
        y={-214}
        width={84}
        height={20}
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeWidth={4}
      />
      {[-1, 1].map((l) => (
        <circle key={l} cx={dxC + l * 30} cy={-204} r={5} fill={PALETA.grafite} />
      ))}
      {/* cabeca de tras, inclinando de leve com a virada */}
      <g transform={`rotate(${4 * v} ${cabecaX} ${cabecaY + CABECA.ry})`}>
        <ellipse cx={cabecaX} cy={cabecaY} rx={rxCab} ry={CABECA.ry} fill={PALETA.grafite} />
        {/* cabelo cobrindo a cabeca; a nuca aparece embaixo */}
        <path
          d={`M ${cabecaX - rxCab - 2} ${cabecaY + 4} A ${rxCab + 2} ${CABECA.ry + 2} 0 0 1 ${cabecaX + rxCab + 2} ${cabecaY + 4} L ${cabecaX + rxCab - 4} ${cabecaY + 22} Q ${cabecaX + ladoCab} ${cabecaY + 34} ${cabecaX - rxCab + 4} ${cabecaY + 22} Z`}
          fill={PALETA.grafiteEscuro}
        />
      </g>
      {/* gola por tras, em pe atras do pescoco */}
      <path
        d={`M -40 ${yTopo + 4} Q 0 ${yTopo - 4} 40 ${yTopo + 4} L 34 ${yTopo - 14} Q 0 ${yTopo - 22} -34 ${yTopo - 14} Z`}
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {/* ombro do braco que segura por cima do jaleco (o antebraco vai para a
          frente); sem objeto, os dois bracos soltos ao lado do corpo */}
      {seg ? (
        <>
          <path d={bracoCima} fill="none" stroke={PALETA.grafite} strokeWidth={30 + CONTORNO} strokeLinecap="round" />
          <path d={bracoCima} fill="none" stroke={PALETA.branco} strokeWidth={30 - CONTORNO} strokeLinecap="round" />
        </>
      ) : (
        <>
          <Manga ombro={ombroD} cotovelo={bD.cotovelo} mao={bD.mao} />
          <Mao p={bD.mao} />
        </>
      )}
      <Manga ombro={ombroE} cotovelo={bE.cotovelo} mao={bE.mao} />
      <Mao p={bE.mao} />
    </g>
  );

  const corpo = costas ? corpoCostas : (
    <g transform={`translate(0 ${-resp})`}>
      {/* jaleco */}
      <path
        d={JALECO}
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeWidth={CONTORNO}
        strokeLinejoin="round"
      />
      {/* abertura de baixo: aparece a calca entre as abas */}
      <path
        d={`M ${dx} ${ABRE_Y} L ${dx - 20} ${BARRA_Y + 2} L ${dx + 20} ${BARRA_Y + 2} Z`}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M ${dx - 20} ${BARRA_Y} L ${dx} ${ABRE_Y} L ${dx + 20} ${BARRA_Y}`}
        fill="none"
        stroke={PALETA.grafite}
        strokeWidth={CONTORNO}
        strokeLinejoin="round"
      />
      {/* fechado no meio: costura e botoes */}
      <line
        x1={dx}
        y1={-262}
        x2={dx}
        y2={ABRE_Y}
        stroke={PALETA.grafite}
        strokeWidth={4}
      />
      {[-238, -206].map((y) => (
        <circle key={y} cx={dx + 9} cy={y} r={5} fill={PALETA.grafite} />
      ))}
      {/* decote em V: camisa escura por baixo */}
      <path
        d={`M ${-24 + dx * 0.5} ${yTopo + 2} L ${dx} ${-262} L ${24 + dx * 0.5} ${yTopo + 2} Z`}
        fill={PALETA.grafiteEscuro}
      />
      {/* lapelas */}
      <path
        d={`M ${-30 + dx * 0.5} ${yTopo} L ${-40 + dx} ${-300} L ${dx - 2} ${-260}`}
        fill="none"
        stroke={PALETA.grafite}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d={`M ${30 + dx * 0.5} ${yTopo} L ${40 + dx} ${-300} L ${dx + 2} ${-260}`}
        fill="none"
        stroke={PALETA.grafite}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {/* bolsos */}
      <rect x={-56} y={-150} width={30} height={30} fill="none" stroke={PALETA.grafite} strokeWidth={4} />
      <rect x={26} y={-150} width={30} height={30} fill="none" stroke={PALETA.grafite} strokeWidth={4} />
      <line x1={-50} y1={-286} x2={-24} y2={-286} stroke={PALETA.grafite} strokeWidth={4} />
      {/* cabeca lisa, sem rosto (mais estreita de perfil) */}
      <ellipse cx={cabecaX} cy={cabecaY} rx={rxCab} ry={CABECA.ry} fill={PALETA.grafite} />
      {/* oculos: haste do lado de tras, ponte e aros */}
      {av > 0.05 ? (
        <line
          x1={oculos[v > 0 ? 0 : 1].x - Math.sign(v) * oculos[v > 0 ? 0 : 1].rx}
          y1={oculosY}
          x2={cabecaX - Math.sign(v) * (rxCab - 4)}
          y2={oculosY - 6}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ) : null}
      <line
        x1={oculos[0].x + oculos[0].rx}
        y1={oculosY}
        x2={oculos[1].x - oculos[1].rx}
        y2={oculosY}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={5}
      />
      {oculos.map((o, k) => (
        <ellipse
          key={k}
          cx={o.x}
          cy={oculosY}
          rx={o.rx}
          ry={14}
          fill={PALETA.grafiteClaro}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={6}
        />
      ))}
      {/* bracos (mangas do jaleco) */}
      <Manga ombro={ombroE} cotovelo={bE.cotovelo} mao={bE.mao} />
      <Mao p={bE.mao} />
      <Manga ombro={ombroD} cotovelo={bD.cotovelo} mao={bD.mao} />
      {objeto}
      <Mao p={bD.mao} />
    </g>
  );

  return (
    <g
      transform={`translate(${c.x + anda.dx} ${c.y}) scale(${c.escala * (c.espelhar ? -1 : 1)} ${c.escala})`}
    >
      {poca}
      <g transform={`translate(0 ${-pulo}) scale(${dsx} ${dsy})`}>
        {pernas}
        <g
          transform={`translate(0 ${-sobe}) rotate(${giroCorpo} 0 ${QUADRIL_Y})`}
        >
          {corpo}
        </g>
      </g>
      {fio}
    </g>
  );
};
