import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { Boneco, BonecoStoryboard, Caminhada, caminhadaNoTempo } from "../boneco/Boneco";
import { estadoMarcha } from "../boneco/marcha";
import { EstadoBoca, EstadoOlhos, EstadoSobrancelhas } from "../boneco/rosto/estados";
import { SuorStoryboard } from "./Suor";
import { Perseguidor, PerseguidorStoryboard } from "../personagens/Perseguidor";

// Paineis de HQ/manga deslizando por cima da imagem (cut-in): faixas inclinadas
// com borda grossa (branca, contorno grafite) que entram deslizando de um lado,
// ficam e saem pelo outro, sem cortar a cena de baixo. Dentro, um close
// desenhado normal (papel e grafite): os personagens correm NO LUGAR e o fundo
// de linhas de velocidade corre para tras. Tudo configurado no storyboard; a
// cena da o Teo e os perseguidores de base (o mesmo Teo e os mesmos segurancas).

/** O jeito de correr (amplitudes da caminhada), sem tempo nem distancia. */
export type EstiloCorrida = Pick<
  Caminhada,
  "passoPx" | "levantarPx" | "bracosGraus" | "troncoGraus" | "quiquePx" | "quadrilPx"
>;

export type AtorPainel =
  | {
      tipo: "teo";
      /** Pes no painel (px locais: origem no centro da faixa) e escala. */
      x: number;
      y: number;
      escala: number;
      /** Rosto do close (troca o rosto da cena). */
      rosto: { olhos: EstadoOlhos; sobrancelhas: EstadoSobrancelhas; boca: EstadoBoca; olharX: number };
      /** Suor do close (intensidade fixa). */
      suor?: number;
      /**
       * Troca parte do jeito de correr (o padrao e a 1a caminhada do Teo na
       * cena; com `marcha`, o Teo corre com a marcha dele e isto nao conta).
       */
      corrida?: Partial<EstiloCorrida>;
    }
  | {
      tipo: "perseguidor";
      /** Qual seguranca da cena (indice em `perseguidores`). */
      indice: number;
      x: number;
      y: number;
      escala: number;
      chapeu?: boolean;
      /** Troca parte do jeito de correr (o padrao e a 1a caminhada dele na cena). */
      corrida?: Partial<EstiloCorrida>;
    };

export type PainelHQStoryboard = {
  semente: string;
  /** Comeca a entrar em `em`; comeca a sair em `ate` (segundos da cena). */
  em: number;
  ate: number;
  entradaSegundos: number;
  saidaSegundos: number;
  /** Lado de onde entra (-1 esquerda, +1 direita); sai pelo outro. */
  lado: 1 | -1;
  anguloGraus: number;
  /** Centro da faixa parada (palco). */
  centro: { x: number; y: number };
  larguraPx: number;
  alturaPx: number;
  /** Borda branca (px) em volta da faixa; o contorno grafite vem por fora. */
  bordaPx: number;
  /** Linhas de velocidade: quantas, velocidade (px/s, para tras) e espessura/comprimento (min, max). */
  linhas: { quantas: number; velocidadePx: number; espessuraPx: [number, number]; comprimentoPx: [number, number] };
  /** Velocidade da corrida no lugar (px do boneco/s): so para a marcha correr. */
  corridaPxPorSegundo: number;
  /** Sentido da corrida no painel (+1 para a direita). */
  sentido: 1 | -1;
  atores: AtorPainel[];
  /**
   * Formato do painel. "faixas" (padrao, ep. 4): faixa retangular inclinada que
   * entra deslizando de `lado` (-1 esquerda, +1 direita) e sai pelo outro.
   * "vertical-raio" (ep. 5): coluna em pe com um dos lados em zigue-zague
   * (`raio`); desliza na vertical, entra de `lado` (-1 de cima, +1 de baixo) e
   * sai por onde veio. Dois paineis com o mesmo `raio` e centros encostados
   * (centro.x +- largura/2 na mesma linha) formam a tela dividida.
   */
  formato?: "faixas" | "vertical-raio";
  /** Borda em zigue-zague (so "vertical-raio"): lado (-1 esquerdo, +1 direito), dentes e amplitude. */
  raio?: { lado: 1 | -1; dentes: number; amplitudePx: number };
  /** Inclinacao das linhas de velocidade dentro do painel (graus; padrao 0 = horizontais). */
  linhasAnguloGraus?: number;
  /** Rampa da corrida no lugar (s; padrao 0,05) e tempo da virada do seguranca (s; padrao 0,01). */
  rampaCorridaSegundos?: number;
  viradaSegundos?: number;
};

const LINHA_CONTORNO = 8;

const estiloDe = (c: EstiloCorrida): EstiloCorrida => ({
  passoPx: c.passoPx,
  levantarPx: c.levantarPx,
  bracosGraus: c.bracosGraus,
  troncoGraus: c.troncoGraus,
  quiquePx: c.quiquePx,
  quadrilPx: c.quadrilPx,
});

export const PainelHQ: React.FC<{
  painel: PainelHQStoryboard;
  /** O Teo da cena (sem posicao): mesmo cabelo, marcha, lapis. */
  teo?: Omit<BonecoStoryboard, "x" | "y" | "escala"> | null;
  perseguidores?: Omit<PerseguidorStoryboard, "x" | "y" | "escala">[];
}> = ({ painel: p, teo, perseguidores = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const fim = p.ate + p.saidaSegundos;
  if (t < p.em || t >= fim) return null;

  // deslizando ao longo da propria faixa: entra de `lado`, sai pelo outro
  const vertical = p.formato === "vertical-raio";
  const ang = (p.anguloGraus * Math.PI) / 180;
  const longe = (vertical ? p.alturaPx : p.larguraPx) + 400;
  const uIn = suave((t - p.em) / Math.max(1e-3, p.entradaSegundos));
  const uOut = t >= p.ate ? suave((t - p.ate) / Math.max(1e-3, p.saidaSegundos)) : 0;
  // faixas: entra de `lado` e sai pelo outro; vertical: entra de `lado` e volta por ele
  const desl = vertical
    ? p.lado * longe * (1 - uIn) + p.lado * longe * uOut
    : p.lado * longe * (1 - uIn) - p.lado * longe * uOut;
  const cx = p.centro.x + (vertical ? -Math.sin(ang) : Math.cos(ang)) * desl;
  const cy = p.centro.y + (vertical ? Math.cos(ang) : Math.sin(ang)) * desl;
  const W = p.larguraPx;
  const H = p.alturaPx;
  const B = p.bordaPx;
  const idClip = `painel-${p.semente}`;

  // linhas de velocidade: cada uma corre para tras e da a volta
  const diag = vertical || p.linhasAnguloGraus ? Math.hypot(W, H) : 0;
  const vao = Math.max(W, diag) + p.linhas.comprimentoPx[1] + 200;
  const faixaY = Math.max(H, diag);
  const linhas = Array.from({ length: p.linhas.quantas }, (_, k) => {
    const s = `${p.semente}-linha-${k}`;
    const y = (random(`${s}-y`) - 0.5) * faixaY;
    const L = p.linhas.comprimentoPx[0] + random(`${s}-l`) * (p.linhas.comprimentoPx[1] - p.linhas.comprimentoPx[0]);
    const e = p.linhas.espessuraPx[0] + random(`${s}-e`) * (p.linhas.espessuraPx[1] - p.linhas.espessuraPx[0]);
    const v = p.linhas.velocidadePx * (0.75 + 0.5 * random(`${s}-v`));
    const x0 = random(`${s}-x`) * vao;
    const xm = (((x0 - p.sentido * v * (t - p.em)) % vao) + vao) % vao;
    return (
      <rect
        key={k}
        x={xm - vao / 2}
        y={y - e / 2}
        width={L}
        height={e}
        rx={e / 2}
        fill={random(`${s}-c`) < 0.35 ? PALETA.grafiteClaro : PALETA.grafite}
      />
    );
  });

  // corrida no lugar: uma caminhada longa e a posicao cancelada. O jeito de
  // correr vem da primeira caminhada do proprio personagem na cena (com o
  // override do painel por cima); sem nenhuma, o ator nao aparece.
  const corridaDe = (base: Caminhada[] | undefined, troca: Partial<EstiloCorrida> | undefined): Caminhada | null => {
    const b = base?.[0];
    const e = { ...(b ? estiloDe(b) : {}), ...troca };
    if (
      e.passoPx === undefined ||
      e.levantarPx === undefined ||
      e.bracosGraus === undefined ||
      e.troncoGraus === undefined ||
      e.quiquePx === undefined ||
      e.quadrilPx === undefined
    )
      return null;
    return {
      inicio: p.em - 2,
      fim: fim + 2,
      deX: 0,
      paraX: p.sentido * p.corridaPxPorSegundo * (fim - p.em + 4),
      rampaSegundos: p.rampaCorridaSegundos ?? 0.05,
      passoPx: e.passoPx,
      levantarPx: e.levantarPx,
      bracosGraus: e.bracosGraus,
      troncoGraus: e.troncoGraus,
      quiquePx: e.quiquePx,
      quadrilPx: e.quadrilPx,
    };
  };
  const atores = p.atores.map((a, k) => {
    if (a.tipo === "teo") {
      if (!teo) return null;
      // com `marcha` o Teo corre com a marcha dele (o `correr` do storyboard)
      const corrida = corridaDe(
        teo.caminhadas,
        teo.marcha ? { ...estiloDe(teo.marcha.correr), ...a.corrida } : a.corrida,
      );
      if (!corrida) return null;
      const suor: SuorStoryboard | undefined =
        teo.suor && a.suor !== undefined ? { ...teo.suor, intensidade: [{ em: 0, valor: a.suor }] } : teo.suor;
      const b: BonecoStoryboard = {
        ...teo,
        x: 0,
        y: 0,
        escala: 1,
        caminhadas: [corrida],
        deCostas: [],
        deFrente: [],
        poses: [{ em: 0, pose: "neutro" }],
        suor,
        rosto: teo.rosto
          ? {
              ...teo.rosto,
              expressoes: [{ em: 0, olhos: a.rosto.olhos, sobrancelhas: a.rosto.sobrancelhas, boca: a.rosto.boca }],
              olhar: { ...teo.rosto.olhar, inicial: { x: a.rosto.olharX, y: 0 }, chaves: [] },
            }
          : null,
      };
      const dx = b.marcha ? estadoMarcha(b, t, false).dx : caminhadaNoTempo(b, t).dx;
      return (
        <g key={k} transform={`translate(${a.x} ${a.y}) scale(${a.escala}) translate(${-dx} 0)`}>
          <Boneco boneco={b} />
        </g>
      );
    }
    const base = perseguidores[a.indice];
    if (!base) return null;
    const corrida = corridaDe(base.caminhadas, a.corrida);
    if (!corrida) return null;
    const pb: PerseguidorStoryboard = {
      ...base,
      x: 0,
      y: 0,
      escala: 1,
      desde: undefined,
      chapeu: a.chapeu ?? base.chapeu,
      chapeuVoa: undefined,
      queda: undefined,
      sentar: undefined,
      tonto: undefined,
      viradas: [{ em: 0, para: p.sentido, segundos: p.viradaSegundos ?? 0.01 }],
      freadas: undefined,
      caminhadas: [corrida],
    };
    const dx = caminhadaNoTempo(pb, t).dx;
    return (
      <g key={k} transform={`translate(${a.x} ${a.y}) scale(${a.escala}) translate(${-dx} 0)`}>
        <Perseguidor perseguidor={pb} />
      </g>
    );
  });

  if (vertical) {
    // contorno da coluna: lado reto e lado em zigue-zague (de cima para baixo)
    const r = p.raio ?? { lado: 1, dentes: 6, amplitudePx: 40 };
    const xr = (r.lado * W) / 2;
    const xo = (-r.lado * W) / 2;
    const n = Math.max(1, r.dentes) * 2;
    const zig = Array.from({ length: n + 1 }, (_, i) => {
      const y = -H / 2 + (H * i) / n;
      const off = i === 0 || i === n ? 0 : (i % 2 === 1 ? 1 : -1) * r.amplitudePx;
      return `L ${(xr + off).toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
    const dForma = `M ${xo} ${-H / 2} ${zig} L ${xo} ${H / 2} Z`;
    return (
      <g transform={`translate(${cx} ${cy}) rotate(${p.anguloGraus})`}>
        <defs>
          <clipPath id={idClip}>
            <path d={dForma} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${idClip})`}>
          <rect x={-W / 2 - r.amplitudePx} y={-H / 2} width={W + 2 * r.amplitudePx} height={H} fill={PALETA.papel} />
          <g transform={`rotate(${p.linhasAnguloGraus ?? 0})`}>{linhas}</g>
          {atores}
        </g>
        {/* borda branca grossa centrada no contorno, com grafite por fora e por dentro */}
        <path d={dForma} fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={2 * B + 2 * LINHA_CONTORNO} strokeLinejoin="round" />
        <path d={dForma} fill="none" stroke={PALETA.branco} strokeWidth={2 * B} strokeLinejoin="round" />
      </g>
    );
  }

  return (
    <g transform={`translate(${cx} ${cy}) rotate(${p.anguloGraus})`}>
      <defs>
        <clipPath id={idClip}>
          <rect x={-W / 2} y={-H / 2} width={W} height={H} />
        </clipPath>
      </defs>
      {/* borda branca grossa com contorno grafite por fora e por dentro */}
      <rect
        x={-W / 2 - B}
        y={-H / 2 - B}
        width={W + 2 * B}
        height={H + 2 * B}
        fill={PALETA.branco}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={LINHA_CONTORNO}
      />
      <g clipPath={`url(#${idClip})`}>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} fill={PALETA.papel} />
        <g transform={`rotate(${p.linhasAnguloGraus ?? 0})`}>{linhas}</g>
        {atores}
      </g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={LINHA_CONTORNO * 0.7} />
    </g>
  );
};
