import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { Borracha } from "../objetos/Borracha";
import { PontaLapis } from "../traco/PontaLapis";

// Contador de HQ (ep. 7): a caixinha de recordatorio num canto com o que
// resta do lapis (um lapis desenhado + "3 mm") e da borracha (uma borracha
// desenhada + "40%"). Os numeros sao TRACOS (paths), nao <text>, como o
// letreiro da etiqueta da borracha: assim nao ganham franja de cor.
// Tudo vem do storyboard: os valores no tempo (`chaves`; o lapis troca de
// numero de uma vez, a borracha despenca linear entre as chaves), a entrada
// e a saida. A cada numero novo a linha da um tremidinho de HQ.

type Chave = { em: number; valor: number };

export type ContadorStoryboard = {
  semente: string;
  em: number;
  /** Sai (encolhe) em `ate` (ausente = fica). */
  ate?: number;
  entradaSegundos: number;
  saidaSegundos: number;
  /** Centro e tamanho da caixa (palco, px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  anguloGraus?: number;
  /** Altura dos algarismos (px). */
  letraPx: number;
  bordaPx: number;
  sombraPx: number;
  /** Milimetros de lapis: degraus (cada chave vale a partir do seu `em`). */
  lapis: Chave[];
  /** Porcentagem da borracha: linear entre as chaves. */
  borracha: Chave[];
  /** O tremidinho a cada troca de numero: amplitude (px) e duracao (s). */
  tremido: { px: number; segundos: number };
  /** O icone do lapis perde a ponta a partir daqui (o ultimo traco gastou a ponta). */
  semPontaEm?: number;
  /** Cortes em que o contador some (ex.: um plano com rostos no canto dele). */
  ocultar?: { de: number; ate: number }[];
};

// Algarismos a mao, um traco por path, numa caixa 10 x 16 (base em y 16).
const GLIFOS: Record<string, { tracos: string[]; avanco: number }> = {
  "0": { tracos: ["M 5 0 C -0.5 0 -0.5 16 5 16 C 10.5 16 10.5 0 5 0"], avanco: 12 },
  "1": { tracos: ["M 1.5 3.5 L 5 0 L 5 16"], avanco: 9 },
  "2": { tracos: ["M 1 4 C 1 -1.2 9.2 -1.2 9.2 4 C 9.2 8 1 11.5 0.8 16 L 9.6 16"], avanco: 12 },
  "3": { tracos: ["M 1 2 C 3 -1 9 -0.5 8.6 3.8 C 8.2 7 5 7.6 3.8 7.6 C 9 7.6 10.2 11 9.2 13.6 C 7.6 17 2 16.6 0.6 14"], avanco: 12 },
  "4": { tracos: ["M 7.2 16 L 7.2 0 L 0.5 11 L 10 11"], avanco: 12 },
  "5": { tracos: ["M 9 0 L 2 0 L 1.4 7 C 4 5.4 9.6 6 9.6 11 C 9.6 16 3 17 0.8 14"], avanco: 12 },
  "6": { tracos: ["M 8.6 1 C 4 -1 0.8 3 0.8 10 C 0.8 15.4 9.2 17 9.2 11 C 9.2 6 2 6 1 10"], avanco: 12 },
  "7": { tracos: ["M 0.5 0 L 9.6 0 L 4 16"], avanco: 12 },
  "8": { tracos: ["M 5 7.5 C -0.4 6 0.8 0 5 0 C 9.2 0 10.4 6 5 7.5 C -0.4 9 -0.2 16 5 16 C 10.2 16 10.4 9 5 7.5"], avanco: 12 },
  "9": { tracos: ["M 9 6 C 8 10 1 10 1 5 C 1 -1 9 -1 9 5 L 8 16"], avanco: 12 },
  m: {
    tracos: ["M 0.6 16 L 0.6 7", "M 0.6 9.5 C 1 5.4 5.1 5.4 5.1 9.5 L 5.1 16", "M 5.1 9.5 C 5.5 5.4 9.6 5.4 9.6 9.5 L 9.6 16"],
    avanco: 13,
  },
  "%": {
    tracos: ["M 9 0.5 L 1 15.5", "M 2.6 1 C 0.4 1 0.4 5.4 2.6 5.4 C 4.8 5.4 4.8 1 2.6 1", "M 7.6 10.6 C 5.4 10.6 5.4 15 7.6 15 C 9.8 15 9.8 10.6 7.6 10.6"],
    avanco: 12,
  },
  " ": { tracos: [], avanco: 6 },
};

/** Uma palavra em tracos, com a base em y = 0 e comecando em x = 0 (px do palco). */
const Palavra: React.FC<{ texto: string; letraPx: number }> = ({ texto, letraPx }) => {
  const k = letraPx / 16;
  let x = 0;
  const itens = Array.from(texto).map((c, i) => {
    const g = GLIFOS[c] ?? GLIFOS[" "];
    const el = (
      <g key={i} transform={`translate(${x} ${-letraPx}) scale(${k})`}>
        {g.tracos.map((d, j) => (
          <path
            key={j}
            d={d}
            fill="none"
            stroke={PALETA.grafiteEscuro}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
    );
    x += g.avanco * k;
    return el;
  });
  return <g>{itens}</g>;
};

/** Valor em degraus (o da ultima chave ja passada) e o instante da ultima troca. */
const degrau = (chaves: Chave[], t: number) => {
  let v = chaves[0]?.valor ?? 0;
  let troca = -Infinity;
  for (const c of chaves) {
    if (t >= c.em) {
      if (c.valor !== v) troca = c.em;
      v = c.valor;
    }
  }
  return { valor: v, troca };
};

/** Valor linear entre as chaves; `troca` = agora, enquanto estiver mudando. */
const rampa = (chaves: Chave[], t: number) => {
  if (chaves.length === 0) return { valor: 0, troca: -Infinity };
  if (t <= chaves[0].em) return { valor: chaves[0].valor, troca: -Infinity };
  for (let i = 1; i < chaves.length; i++) {
    const a = chaves[i - 1];
    const b = chaves[i];
    if (t < b.em) {
      const u = (t - a.em) / Math.max(1e-6, b.em - a.em);
      return { valor: lerp(a.valor, b.valor, u), troca: a.valor !== b.valor ? t : -Infinity };
    }
  }
  const ult = chaves[chaves.length - 1];
  return { valor: ult.valor, troca: chaves.length > 1 ? ult.em : -Infinity };
};

export const ContadorHQ: React.FC<{ contador: ContadorStoryboard }> = ({ contador: c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < c.em) return null;
  if ((c.ocultar ?? []).some((o) => t >= o.de && t < o.ate)) return null;
  const sai = c.ate !== undefined ? clamp01((t - c.ate) / Math.max(1e-3, c.saidaSegundos)) : 0;
  if (sai >= 1) return null;
  const entra = suave(clamp01((t - c.em) / Math.max(1e-3, c.entradaSegundos)));
  // entrada: cai do alto com um estalo; saida: encolhe
  const k = (entra < 1 ? 0.6 + 0.4 * entra : 1) * (1 - suave(sai));
  const dy = -(1 - entra) * (c.altura + 80);
  const W = c.largura;
  const H = c.altura;
  const quadro = Math.floor(t * 15);
  const treme = (troca: number, chave: string) => {
    const d = t - troca;
    if (!(d >= 0 && d < c.tremido.segundos)) return "";
    const a = c.tremido.px * (1 - d / c.tremido.segundos);
    const rx = (random(`${c.semente}-${chave}-x-${quadro}`) - 0.5) * 2 * a;
    const ry = (random(`${c.semente}-${chave}-y-${quadro}`) - 0.5) * 2 * a;
    const s = 1 + 0.12 * (1 - d / c.tremido.segundos);
    return `translate(${rx.toFixed(2)} ${ry.toFixed(2)}) scale(${s.toFixed(3)})`;
  };
  const L = degrau(c.lapis, t);
  const B = rampa(c.borracha, t);
  const linha1 = -H * 0.2;
  const linha2 = H * 0.27;
  const xTexto = -W * 0.08;
  return (
    <g transform={`translate(${c.x} ${c.y + dy}) rotate(${c.anguloGraus ?? 0}) scale(${k})`}>
      <rect x={-W / 2 + c.sombraPx} y={-H / 2 + c.sombraPx} width={W} height={H} fill={PALETA.grafiteEscuro} />
      <rect
        x={-W / 2}
        y={-H / 2}
        width={W}
        height={H}
        fill={PALETA.branco}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={c.bordaPx}
      />
      {/* o lapis (deitado, ponta para a esquerda) e os milimetros */}
      <g transform={`translate(${-W * 0.3} ${linha1})`}>
        <PontaLapis
          x={-44}
          y={0}
          anguloGraus={90}
          comprimento={20}
          escala={0.9}
          semPonta={c.semPontaEm !== undefined && t >= c.semPontaEm}
        />

      </g>
      <g transform={`translate(${xTexto} ${linha1 + c.letraPx / 2})`}>
        <g transform={treme(L.troca, "lapis")}>
          <Palavra texto={`${Math.round(L.valor)} mm`} letraPx={c.letraPx} />
        </g>
      </g>
      {/* a borracha e a porcentagem */}
      <g transform={`translate(${-W * 0.3} ${linha2}) scale(0.62)`}>
        <Borracha tamanho={100} />
      </g>
      <g transform={`translate(${xTexto} ${linha2 + c.letraPx / 2})`}>
        <g transform={treme(B.troca, "borracha")}>
          <Palavra texto={`${Math.round(B.valor)}%`} letraPx={c.letraPx} />
        </g>
      </g>
    </g>
  );
};
