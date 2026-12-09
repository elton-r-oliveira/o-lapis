import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE_HQ } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";

// Onomatopeia pequena de HQ (ep. 5): texto livre ("NHÉÉÉC", "TIP...", "?!")
// em letras de quadrinho (FONTE_HQ) brancas com contorno grosso de grafite,
// SEM a explosao do Bam. Entra letra por letra (cada letra num estalo) ou
// inteira num estalo; anda "nos dois" (cada letra treme um pouco a 12 poses
// por segundo, com semente fixa) e sai encolhendo. Por cima da imagem (fora
// da camera). So branco e grafite.

export type OnomatopeiaStoryboard = {
  semente: string;
  /** Aparece em `em` e some em `ate` (segundos da cena). */
  em: number;
  ate: number;
  texto: string;
  /** Centro do texto (palco, px) e tamanho da letra. */
  x: number;
  y: number;
  fontePx: number;
  anguloGraus?: number;
  /** "letras": uma letra a cada `segundosPorLetra`; "estalo": tudo de uma vez. */
  entrada: "letras" | "estalo";
  segundosPorLetra?: number;
  /** Contorno (px) e sombra chapada deslocada (px, grafite), opcional. */
  contornoPx: number;
  sombraPx?: number;
  /** Tremor de cada letra (px) "nos dois". */
  tremePx?: number;
  /**
   * Ondula (opcional, ex.: o rangido): cada letra sobe e desce `px`; a fase anda
   * `radPorLetra` de uma letra para a outra e `radPorSegundo` com o tempo.
   */
  onda?: { px: number; radPorLetra: number; radPorSegundo: number };
  /**
   * Eco (ep. 6, o "UÍÍÍÍ!" descendo o tubo): de `em` a `ate` a palavra inteira
   * encolhe ate `escalaFinal` e anda (`dx`, `dy` px), sumindo como um som que
   * se afasta. Ausente = fica do mesmo tamanho.
   */
  eco?: { escalaFinal: number; dx: number; dy: number };
  /**
   * Acentos separados (ep. 6, o "UÍÍÍÍ!"): cada "Í" vira um "I" com o acento
   * agudo desenhado a parte, menor e solto acima da letra, e as letras ficam
   * mais afastadas (sem a "serrinha" dos acentos grudados). Ausente = a fonte.
   */
  acentosSeparados?: boolean;
};

const POSES_POR_SEGUNDO = 12;

/** Avanco aproximado de cada caractere na fonte de HQ (fracao do tamanho). */
const avanco = (c: string) => {
  if (c === " ") return 0.28;
  if (c === ".") return 0.24;
  if (c === "!" || c === "I" || c === "Í") return 0.3;
  if (c === "?") return 0.46;
  if (c === "M" || c === "W") return 0.62;
  return 0.5;
};

/** Escala de quem entrou ha `p` poses (estalo: um pouco menor, estoura, assenta). */
const estalo = (p: number): number => [0.6, 1.3, 0.92, 1.04][p] ?? 1;

export const Onomatopeia: React.FC<{ onomatopeia: OnomatopeiaStoryboard }> = ({ onomatopeia: o }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < o.em || t >= o.ate) return null;
  const d = t - o.em;
  const pose = Math.floor(t * POSES_POR_SEGUNDO);
  const saindo = o.ate - t < 1 / POSES_POR_SEGUNDO;
  // a palavra encolhe e cresce JUNTA, em volta do centro dela (entrada "estalo" e a saida)
  const kPalavra =
    (saindo ? 0.6 : 1) * (o.entrada === "estalo" ? estalo(Math.floor(d * POSES_POR_SEGUNDO)) : 1);
  const chars = Array.from(o.texto);
  // (acentos separados: "Í"/"í" mais largos, os pontos menores, e um respiro
  // antes do "!", para o acento do ultimo I nao virar um V com ele)
  const avancoDe = (c: string) =>
    !o.acentosSeparados
      ? avanco(c)
      : c === "Í" || c === "í"
        ? 0.42
        : c === "."
          ? 0.17
          : c === "!"
            ? 0.46
            : avanco(c);
  const largura = chars.reduce((s, c) => s + avancoDe(c) * o.fontePx, 0);
  let x = -largura / 2;
  const letras = chars.map((c, i) => {
    const w = avancoDe(c) * o.fontePx;
    const cx = x + w / 2;
    const acento = !!o.acentosSeparados && (c === "Í" || c === "í");
    const ponto = !!o.acentosSeparados && c === ".";
    const letra = acento ? "I" : ponto ? "" : c;
    const f = o.fontePx;
    // acento agudo solto: uma cunha fina e pontuda (triangulo alongado,
    // base larga embaixo, ponta para cima e para a direita), com o mesmo contorno
    const dAcento = `M ${-0.05 * f} ${-0.47 * f} L ${0.03 * f} ${-0.45 * f} L ${0.13 * f} ${-0.74 * f} Z`;
    x += w;
    if (c === " ") return null;
    const entra = o.entrada === "letras" ? i * (o.segundosPorLetra ?? 0.06) : 0;
    if (d < entra) return null;
    // "letras": cada letra estala sozinha no lugar dela; "estalo": a palavra inteira (no grupo)
    const k = o.entrada === "letras" ? estalo(Math.floor((d - entra) * POSES_POR_SEGUNDO)) : 1;
    const tr = o.tremePx ?? 0;
    const jx = (random(`${o.semente}-x-${i}-${pose}`) - 0.5) * 2 * tr;
    const jy = (random(`${o.semente}-y-${i}-${pose}`) - 0.5) * 2 * tr;
    const onda = o.onda ? Math.sin(i * o.onda.radPorLetra - d * o.onda.radPorSegundo) * o.onda.px : 0;
    const giro = (random(`${o.semente}-g-${i}`) - 0.5) * 12;
    return (
      <g key={i} transform={`translate(${cx + jx} ${jy + onda}) rotate(${giro}) scale(${k})`}>
        {o.sombraPx ? (
          <text
            x={o.sombraPx}
            y={o.fontePx * 0.36 + o.sombraPx}
            fill={PALETA.grafiteEscuro}
            stroke={PALETA.grafiteEscuro}
            strokeWidth={o.contornoPx * 2}
            strokeLinejoin="round"
          >
            {letra}
          </text>
        ) : null}
        {acento ? (
          <path
            d={dAcento}
            fill={PALETA.branco}
            stroke={PALETA.grafiteEscuro}
            strokeWidth={o.contornoPx * 2}
            strokeLinejoin="round"
            paintOrder="stroke"
          />
        ) : null}
        {ponto ? (
          <circle
            cx={0}
            cy={0.26 * f}
            r={0.05 * f}
            fill={PALETA.branco}
            stroke={PALETA.grafiteEscuro}
            strokeWidth={o.contornoPx * 2}
            paintOrder="stroke"
          />
        ) : null}
        <text
          y={o.fontePx * 0.36}
          fill={PALETA.branco}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={o.contornoPx * 2}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {letra}
        </text>
      </g>
    );
  });
  // eco: a palavra se afasta (encolhe e anda), devagar no comeco e cada vez mais rapido
  const uEco = o.eco
    ? Math.pow(Math.min(1, d / Math.max(1e-3, o.ate - o.em)), 2)
    : 0;
  const kEco = o.eco ? 1 + (o.eco.escalaFinal - 1) * uEco : 1;
  const ex = o.eco ? o.eco.dx * uEco : 0;
  const ey = o.eco ? o.eco.dy * uEco : 0;
  return (
    <g
      transform={`translate(${o.x + ex} ${o.y + ey}) rotate(${o.anguloGraus ?? 0}) scale(${kPalavra * kEco})`}
      fontFamily={FONTE_HQ.familia}
      fontWeight={FONTE_HQ.peso}
      fontSize={o.fontePx}
      textAnchor="middle"
    >
      {letras}
    </g>
  );
};
