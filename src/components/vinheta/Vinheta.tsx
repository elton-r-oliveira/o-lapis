import { measureText } from "@remotion/layout-utils";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { balancoRuido } from "../../animacao/ruido";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { CANAL } from "../../estilo/canal";
import { FONTES, NomeFonte } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";
import { Boneco, BonecoStoryboard } from "../boneco/Boneco";
import { amostrar, fita, pontoNoProgresso, Pt } from "../traco/geometria";
import { PontaLapis } from "../traco/PontaLapis";
import { TracoFita } from "../traco/Traco";

// Vinheta de fim de episodio (papel creme, so grafite), reaproveitavel em
// qualquer serie. Estilo da referencia public/referencias/vinheta-anedotas.png:
//  1. o NOME DO CANAL (src/estilo/canal.ts) em fonte grossa e arredondada,
//     letras CHEIAS em grafite bem escuro, cada uma com inclinacao e
//     deslocamento proprios (semente fixa: "escrito a mao"), ocupando a largura;
//  2. as letras entram uma a uma, da esquerda para a direita, com estalo
//     (mola + esticar/achatar), e a ponta do lapis passa por baixo escrevendo;
//  3. o lapis risca um sublinhado em arco, mais grosso no meio;
//  4. tracinhos grossos e curtos irradiam de cima do titulo, com pop;
//  5. opcional: o Teo entra de lado, aponta para o titulo e da uma piscadela.
// Medidas de tracinhos, sublinhado e lapis sao fracoes do corpo da fonte, para
// qualquer nome caber. Instantes: segundos da cena (storyboard).

type Mola = { damping: number; stiffness: number; mass: number };

export type VinhetaStoryboard = {
  semente: string;
  titulo: {
    /** Padrao: CANAL.nome. */
    texto?: string;
    fonte: NomeFonte;
    /** Centro da palavra (x) e linha de base (y), palco. */
    x: number;
    y: number;
    /** A palavra ocupa esta largura (palco), sem passar de `corpoMaxPx`. */
    larguraPx: number;
    corpoMaxPx: number;
    /** "Escrito a mao": inclinacao (graus, +-) e deslocamento vertical (px, +-) de cada letra. */
    mao: { inclinacaoGraus: number; deslocamentoPx: number };
    /** Letra a letra: a primeira em `inicio`, uma a cada `intervaloSegundos`. */
    inicio: number;
    intervaloSegundos: number;
    mola: Mola;
    estalo: { intensidade: number; frequencia: number; amortecimento: number };
  };
  /** Tracinhos irradiando de cima do titulo (medidas em fracoes do corpo da fonte). */
  tracinhos: {
    em: number;
    /** Atraso entre um tracinho e o proximo (pop em sequencia). */
    intervaloSegundos: number;
    /** Angulo de cada tracinho (graus; -90 = para cima). */
    angulosGraus: number[];
    /** Centro do leque relativo a (x, linha de base), em corpos. */
    centro: Pt;
    raio: number;
    comprimento: number;
    espessura: number;
    mola: Mola;
  };
  /** Sublinhado em arco, riscado da direita para a esquerda. */
  sublinhado: {
    /** Abaixo da linha de base (corpos). */
    abaixo: number;
    /** Quanto passa (+) ou fica antes (-) das pontas da palavra (px). */
    sobraPx: number;
    /** Arco: deslocamento do meio (px; negativo = meio mais alto). */
    curvaPx: number;
    /** Mais grosso no meio, afinando nas pontas (px). */
    espessuraMeioPx: number;
    espessuraPontasPx: number;
    risco: { inicio: number; duracao: number };
  };
  lapis: {
    comprimento: number;
    /** true = toco de ponta quebrada (ep. 3). */
    semPonta?: boolean;
    escala: number;
    anguloGraus: number;
    balancoGraus: number;
    entraDe: Pt;
    saiPara: Pt;
    entradaSegundos: number;
    /** Ponta abaixo da linha de base enquanto escreve (corpos) e o vai-e-vem da mao (px). */
    abaixo: number;
    rabiscoPx: number;
    /** Quanto sobe indo da palavra ao sublinhado (px). */
    levantarPx: number;
  };
  /** O Teo entra apontando para o titulo e pisca; ligado por `mostrarTeo`. */
  teo: BonecoStoryboard;
  mostrarTeo: boolean;
};

/**
 * Espera a fonte carregar antes de medir: segura o render (delayRender) ate la.
 * O estado aqui e so o carregamento, nao muda de um quadro para outro.
 */
const useFontePronta = (fonte: NomeFonte) => {
  const f = FONTES[fonte];
  const [pronta, setPronta] = useState(false);
  const [espera] = useState(() => delayRender(`fonte ${f.nome}`));
  useEffect(() => {
    f.pronta().then(() => {
      setPronta(true);
      continueRender(espera);
    });
  }, [f, espera]);
  return pronta;
};

/** Medidas da palavra: corpo da fonte e a borda esquerda de cada letra (palco). */
const medir = (texto: string, fonte: NomeFonte, larguraPx: number, corpoMaxPx: number, cx: number) => {
  const f = FONTES[fonte];
  const larg = (s: string) =>
    s.length === 0 ? 0 : measureText({ text: s, fontFamily: f.familia, fontWeight: f.peso, fontSize: 100 }).width;
  const letras = [...texto];
  const total100 = larg(texto);
  const corpo = Math.min(corpoMaxPx, (larguraPx / Math.max(1, total100)) * 100);
  const k = corpo / 100;
  const x0 = cx - (total100 * k) / 2;
  // borda de cada letra pelo prefixo (respeita o espacamento da fonte)
  const bordas = letras.map((_, i) => x0 + larg(letras.slice(0, i).join("")) * k);
  bordas.push(x0 + total100 * k);
  return { corpo, letras, bordas };
};

export const Vinheta: React.FC<{ vinheta: VinhetaStoryboard }> = ({ vinheta: v }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const T = v.titulo;
  const S = v.sublinhado;
  const texto = T.texto ?? CANAL.nome;
  const pronta = useFontePronta(T.fonte);

  const m = useMemo(
    () => (pronta ? medir(texto, T.fonte, T.larguraPx, T.corpoMaxPx, T.x) : null),
    [pronta, texto, T.fonte, T.larguraPx, T.corpoMaxPx, T.x],
  );
  // sublinhado: arco da direita para a esquerda, espessura fino-grosso-fino
  const arco = useMemo(() => {
    if (!m) return null;
    const y = T.y + S.abaixo * m.corpo;
    const de = { x: m.bordas[m.bordas.length - 1] + S.sobraPx, y };
    const ate = { x: m.bordas[0] - S.sobraPx, y };
    // controle do Q no dobro do deslocamento: o meio do arco fica em curvaPx
    const d = `M ${de.x} ${de.y} Q ${T.x} ${y + 2 * S.curvaPx} ${ate.x} ${ate.y}`;
    const a = amostrar(d, 4);
    const comp = a.comprimento || 1;
    const ws = a.s.map((s) => lerp(S.espessuraPontasPx, S.espessuraMeioPx, Math.sin((Math.PI * s) / comp)));
    return { pts: a.pts, ws };
  }, [m, T.y, T.x, S.abaixo, S.sobraPx, S.curvaPx, S.espessuraMeioPx, S.espessuraPontasPx]);

  if (!m || !arco) return null;
  const n = m.letras.length;
  const inicioLetra = (i: number) => T.inicio + i * T.intervaloSegundos;
  const fimLetras = inicioLetra(n);
  const fonte = FONTES[T.fonte];

  // ---- letras ----
  const letras = m.letras.map((c, i) => {
    const d = t - inicioLetra(i);
    if (d < 0 || c === " ") return null;
    const s = spring({ frame: d * fps, fps, config: T.mola });
    // no comeco da mola a letra seria um pontinho solto ao lado do lapis: so aparece ja visivel
    if (s < 0.15) return null;
    const [sx, sy] = escalaDeformacao(pulsoElastico(d, T.estalo.intensidade, T.estalo.frequencia, T.estalo.amortecimento));
    const rot = (random(`${v.semente}-inclina-${i}`) * 2 - 1) * T.mao.inclinacaoGraus;
    const dy = (random(`${v.semente}-sobe-${i}`) * 2 - 1) * T.mao.deslocamentoPx;
    const cx = (m.bordas[i] + m.bordas[i + 1]) / 2;
    return (
      <text
        key={i}
        x={cx}
        y={T.y}
        textAnchor="middle"
        fontFamily={fonte.familia}
        fontWeight={fonte.peso}
        fontSize={m.corpo}
        fill={PALETA.grafiteEscuro}
        // pivo na base da letra: cresce do papel para cima
        transform={`translate(${cx} ${T.y + dy}) rotate(${rot}) scale(${s * sx} ${s * sy}) translate(${-cx} ${-T.y})`}
      >
        {c}
      </text>
    );
  });

  // ---- tracinhos (pop em sequencia, ficam) ----
  const K = v.tracinhos;
  const centro = { x: T.x + K.centro.x * m.corpo, y: T.y + K.centro.y * m.corpo };
  const tracinhos = K.angulosGraus.map((g, i) => {
    const d = t - (K.em + i * K.intervaloSegundos);
    if (d < 0) return null;
    const s = spring({ frame: d * fps, fps, config: K.mola });
    const a = (g * Math.PI) / 180;
    const dir = { x: Math.cos(a), y: Math.sin(a) };
    const r0 = K.raio * m.corpo;
    const r1 = r0 + K.comprimento * m.corpo * s;
    return (
      <line
        key={i}
        x1={centro.x + dir.x * r0}
        y1={centro.y + dir.y * r0}
        x2={centro.x + dir.x * r1}
        y2={centro.y + dir.y * r1}
        stroke={PALETA.grafiteEscuro}
        // o pop cresce tambem na grossura (nao nasce como um pontinho)
        strokeWidth={K.espessura * m.corpo * Math.min(1, s)}
        strokeLinecap="round"
      />
    );
  });

  // ---- sublinhado ----
  const pSub = clamp01((t - S.risco.inicio) / Math.max(0.01, S.risco.duracao));
  const fitaSub = fita(arco.pts, arco.ws, pSub);

  // ---- o lapis ----
  const L = v.lapis;
  const yEscrita = T.y + L.abaixo * m.corpo;
  const inicioEscrita = { x: m.bordas[0], y: yEscrita };
  const fimEscrita = { x: m.bordas[n], y: yEscrita };
  const fimSub = S.risco.inicio + S.risco.duracao;
  const ir = (de: Pt, para: Pt, u: number, sobe: number): Pt => ({
    x: lerp(de.x, para.x, suave(clamp01(u))),
    y: lerp(de.y, para.y, suave(clamp01(u))) - sobe * Math.sin(Math.PI * clamp01(u)),
  });
  let ponta: Pt | null = null;
  let escrevendo = false;
  if (t >= T.inicio - L.entradaSegundos && t < T.inicio) {
    ponta = ir(L.entraDe, inicioEscrita, (t - (T.inicio - L.entradaSegundos)) / L.entradaSegundos, 0);
  } else if (t >= T.inicio && t < fimLetras) {
    // passa por baixo de cada letra enquanto ela nasce, no vai-e-vem de quem escreve
    const u = (t - T.inicio) / T.intervaloSegundos;
    const i = Math.min(n - 1, Math.floor(u));
    const f = u - i;
    ponta = {
      x: lerp(m.bordas[i], m.bordas[i + 1], f),
      y: yEscrita - L.rabiscoPx * Math.sin(2 * Math.PI * 2 * f),
    };
    escrevendo = true;
  } else if (t >= fimLetras && t < S.risco.inicio) {
    ponta = ir(fimEscrita, arco.pts[0], (t - fimLetras) / Math.max(0.01, S.risco.inicio - fimLetras), L.levantarPx);
  } else if (t >= S.risco.inicio && t < fimSub) {
    ponta = pontoNoProgresso(arco.pts, pSub);
    escrevendo = true;
  } else if (t >= fimSub && t < fimSub + L.entradaSegundos) {
    ponta = ir(arco.pts[arco.pts.length - 1], L.saiPara, (t - fimSub) / L.entradaSegundos, 0);
  }
  const angulo = L.anguloGraus + (escrevendo ? balancoRuido(t, `${v.semente}-lapis`, L.balancoGraus, 0.6) : 0);

  return (
    <>
      {v.mostrarTeo ? <Boneco boneco={v.teo} /> : null}
      {tracinhos}
      {letras}
      <TracoFita fita={fitaSub} cor={PALETA.grafiteEscuro} />
      {ponta ? (
        <PontaLapis
          x={(ponta as Pt).x}
          y={(ponta as Pt).y}
          anguloGraus={angulo}
          comprimento={L.comprimento}
          escala={L.escala}
          semPonta={L.semPonta ?? false}
        />
      ) : null}
    </>
  );
};
