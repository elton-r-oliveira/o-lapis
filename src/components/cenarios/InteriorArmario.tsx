import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { ALTURA_PALCO, LARGURA_PALCO } from "../camera/Camera2D";
import { PROPORCOES } from "../boneco/proporcoes";
import { Cabeca } from "../boneco/rosto/Cabeca";
import { CABELO_REPOUSO } from "../boneco/rosto/Cabelo";
import {
  BOCAS,
  EstadoBoca,
  EstadoOlhos,
  EstadoSobrancelhas,
  lerpParams,
  OLHOS,
  ParamsOlho,
  pathOlho,
  SOBRANCELHAS,
} from "../boneco/rosto/estados";

// Por DENTRO do armario (ep. 4): o Teo escondido, em close, de frente para a
// porta. Quase tudo escuro (grafiteEscuro); a luz do corredor entra pelas
// FRESTAS da veneziana e risca faixas horizontais claras no rosto e no fundo
// (so ali aparecem a cabeca, o ombro e a parede de metal). Os OLHOS ficam
// sempre visiveis no escuro (como no buraco do inicio do episodio). Quando
// alguem passa la fora, a SOMBRA dele corta a luz das frestas, varrendo de um
// lado a outro. Gotas de suor escorrem da tempora; ele prende a respiracao
// (a respiracao vai a zero). Mundo comum: papel e grafite, nada treme.
//
// A cabeca e a do boneco (Cabeca, proporcoes fixas), so que grande: e o mesmo
// Teo. O rosto vem por chaves (troca suave, como no Boneco).

export type ChaveRostoArmario = {
  em: number;
  olhos?: EstadoOlhos;
  sobrancelhas?: EstadoSobrancelhas;
  boca?: EstadoBoca;
};

export type InteriorArmarioStoryboard = {
  semente: string;
  /** Centro da cabeca no palco (px) e escala (1 = tamanho do boneco). */
  cabeca: { x: number; y: number; escala: number };
  /** A primeira chave (em 0) traz olhos, sobrancelhas e boca. */
  expressoes: ChaveRostoArmario[];
  trocaSegundos: number;
  /** Olhar (pupilas, -1..1): vai a cada chave em `segundos`. */
  olhar: { inicial: { x: number; y: number }; chaves: { em: number; x: number; y: number }[]; segundos: number };
  /** Piscadas: fecha e abre em `segundos`. */
  piscadas: { em: number; segundos: number }[];
  /** Respiracao (sobe e desce a cabeca): amplitude por chaves (0 = prendeu). */
  respiracao: { cicloSegundos: number; chaves: { em: number; amplitudePx: number }[] };
  /**
   * Frestas de luz: `quantas` faixas a partir de `primeiraY` (px do palco),
   * uma a cada `espacoPx`, cada uma com `alturaPx`, inclinadas.
   */
  frestas: { primeiraY: number; quantas: number; espacoPx: number; alturaPx: number; inclinacaoGraus: number };
  /**
   * Sombras de quem passa la fora: uma faixa escura atravessa as frestas de um
   * lado a outro (`sentido` +1 = para a direita) em `segundos`.
   */
  sombras: { em: number; segundos: number; larguraPx: number; sentido: 1 | -1; opacidade: number }[];
  /** Gotas de suor escorrendo (posicao inicial em px da cabeca, origem no centro dela). */
  gotas: { em: number; x: number; y: number; quedaPx: number; segundos: number; raioPx: number }[];
};

const R = PROPORCOES.cabecaRaio;
const PR = PROPORCOES.rosto;

/** Uma peca do rosto no instante t, com troca suave entre chaves. */
const pecaNoTempo = <E extends string, P extends Record<string, number>>(
  t: number,
  chaves: ChaveRostoArmario[],
  campo: "olhos" | "sobrancelhas" | "boca",
  tabela: Record<E, P>,
  troca: number,
): P => {
  const lista = chaves.filter((c) => c[campo] !== undefined);
  let atual = tabela[lista[0][campo] as E];
  for (const c of lista.slice(1)) {
    if (c.em > t) break;
    atual = lerpParams(atual, tabela[c[campo] as E], suave((t - c.em) / Math.max(1e-3, troca)));
  }
  return atual;
};

/** Gota em lagrima (ponta para cima), origem no centro da parte redonda. */
const dGota = (r: number) =>
  `M 0 ${-2.3 * r} C ${0.5 * r} ${-1.4 * r} ${r} ${-0.7 * r} ${r} 0 A ${r} ${r} 0 0 1 ${-r} 0 C ${-r} ${-0.7 * r} ${-0.5 * r} ${-1.4 * r} 0 ${-2.3 * r} Z`;

export const InteriorArmario: React.FC<{ armario: InteriorArmarioStoryboard; id: string }> = ({ armario: a, id }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const W = LARGURA_PALCO;
  const H = ALTURA_PALCO;
  const e = a.cabeca.escala;

  // respiracao: amplitude por chaves (interpolada), ciclo fixo
  const ch = a.respiracao.chaves;
  const amp =
    ch.length > 1
      ? interpolate(t, ch.map((c) => c.em), ch.map((c) => c.amplitudePx), { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : (ch[0]?.amplitudePx ?? 0);
  const resp = amp * Math.sin((2 * Math.PI * t) / a.respiracao.cicloSegundos);
  const cx = a.cabeca.x;
  const cy = a.cabeca.y - resp;

  // rosto
  let olhos: ParamsOlho = pecaNoTempo(t, a.expressoes, "olhos", OLHOS, a.trocaSegundos);
  for (const p of a.piscadas) {
    const u = (t - p.em) / Math.max(1e-3, p.segundos);
    if (u >= 0 && u <= 1) olhos = lerpParams(olhos, OLHOS.fechado, Math.sin(Math.PI * u));
  }
  let ox = a.olhar.inicial.x;
  let oy = a.olhar.inicial.y;
  for (const k of a.olhar.chaves) {
    if (t < k.em) break;
    const u = suave((t - k.em) / Math.max(1e-3, a.olhar.segundos));
    ox = lerp(ox, k.x, u);
    oy = lerp(oy, k.y, u);
  }
  const rosto = {
    olhos,
    sobrancelhas: pecaNoTempo(t, a.expressoes, "sobrancelhas", SOBRANCELHAS, a.trocaSegundos),
    boca: pecaNoTempo(t, a.expressoes, "boca", BOCAS, a.trocaSegundos),
    olharX: ox,
    olharY: oy,
    virar: 0,
  };

  // frestas (paralelogramos inclinados, de borda a borda)
  const inc = Math.tan((a.frestas.inclinacaoGraus * Math.PI) / 180);
  const frestas = Array.from({ length: a.frestas.quantas }, (_, i) => {
    const y = a.frestas.primeiraY + i * a.frestas.espacoPx;
    const h = a.frestas.alturaPx;
    return `M -100 ${y - 100 * inc} L ${W + 100} ${y + (W + 100) * inc} L ${W + 100} ${y + h + (W + 100) * inc} L -100 ${y + h - 100 * inc} Z`;
  });

  // sombras de quem passa: faixa escura varrendo as frestas
  const sombras = a.sombras.flatMap((s, i) => {
    const u = (t - s.em) / Math.max(1e-3, s.segundos);
    if (u < 0 || u > 1) return [];
    const x0 = s.sentido > 0 ? lerp(-s.larguraPx, W, u) : lerp(W, -s.larguraPx, u);
    // borda suave: duas faixas sobrepostas (a de dentro mais escura)
    return [0.0, 0.2].map((m, j) => (
      <rect
        key={`sombra-${i}-${j}`}
        x={x0 + m * s.larguraPx}
        y={-100}
        width={s.larguraPx * (1 - 2 * m)}
        height={H + 200}
        fill={PALETA.branco}
        opacity={s.opacidade * (j === 0 ? 0.55 : 1)}
      />
    ));
  });

  // olhos sempre visiveis: o furo no escuro tem o formato da abertura do olho
  const furoOlho = (lado: -1 | 1) => (
    <path
      key={`furo-${lado}`}
      d={pathOlho({ ...olhos, rx: olhos.rx + 3, cima: olhos.cima - 4, baixo: olhos.baixo + 4 })}
      transform={`translate(${cx + lado * PR.olhoX * e} ${cy + PR.olhoY * e}) scale(${e})`}
      fill={PALETA.grafiteEscuro}
    />
  );

  // gotas de suor escorrendo da tempora (descem acelerando e somem no fim)
  const gotas = a.gotas.flatMap((g, i) => {
    const u = (t - g.em) / Math.max(1e-3, g.segundos);
    if (u < 0 || u > 1) return [];
    const y = g.y + g.quedaPx * u * u;
    const r = g.raioPx * (u < 0.15 ? u / 0.15 : 1);
    return [
      <g key={`gota-${i}`} transform={`translate(${cx + g.x * e} ${cy + y * e}) scale(${e})`} opacity={clamp01((1 - u) / 0.2)}>
        <path d={dGota(r)} fill={PALETA.papel} stroke={PALETA.grafite} strokeWidth={2.5} strokeLinejoin="round" />
      </g>,
    ];
  });

  const idMasc = `${id}-escuro`;
  const idFrestas = `${id}-frestas`;

  return (
    <g>
      {/* o que a luz das frestas mostra: a parede de metal do fundo, o ombro e a cabeca */}
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={PALETA.grafite} />
      {/* frisos verticais da parede do armario */}
      {[0.12, 0.88].map((f) => (
        <rect key={f} x={W * f - 6} y={-200} width={12} height={H + 400} fill={PALETA.grafiteEscuro} />
      ))}
      <g transform={`translate(${cx} ${cy}) scale(${e})`}>
        {/* ombros (moletom) embaixo da cabeca */}
        <path
          d={`M ${-PROPORCOES.tronco.meiaLarguraOmbros * 1.9} ${R * 2.9} Q ${-PROPORCOES.tronco.meiaLarguraOmbros * 1.7} ${R * 1.15} 0 ${R * 1.05} Q ${PROPORCOES.tronco.meiaLarguraOmbros * 1.7} ${R * 1.15} ${PROPORCOES.tronco.meiaLarguraOmbros * 1.9} ${R * 2.9} Z`}
          fill={PALETA.grafiteEscuro}
        />
        <Cabeca rosto={rosto} cabelo={CABELO_REPOUSO} id={`${id}-teo`} />
      </g>
      {/* o escuro por cima de tudo, menos as frestas (cortadas pelas sombras) e os olhos */}
      <defs>
        <clipPath id={idFrestas}>
          {frestas.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </clipPath>
        <mask id={idMasc} maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={PALETA.branco} />
          {frestas.map((d, i) => (
            <path key={i} d={d} fill={PALETA.grafiteEscuro} />
          ))}
          <g clipPath={`url(#${idFrestas})`}>{sombras}</g>
          {furoOlho(-1)}
          {furoOlho(1)}
        </mask>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={PALETA.grafiteEscuro} mask={`url(#${idMasc})`} />
      {gotas}
    </g>
  );
};
