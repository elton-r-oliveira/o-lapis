import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { DESENHOS, NomeDesenho } from "../../desenhos";
import { FONTE_HQ } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Balao de PENSAMENTO de HQ (ep. 5; o do ep. 1 e o BalaoPensamento): nuvem branca de bordas em gomos, com
// contorno a lapis, e as bolinhas descendo ate a cabeca de quem pensa.
// Entram as bolinhas (da cabeca para a nuvem), depois a nuvem num estalo; sai
// encolhendo. Dentro: um texto em letra de HQ ou um DESENHO do catalogo
// (src/desenhos) como imagem limpa: so os tracos a lapis, sem cor magica (e
// pensamento, nao foi riscado). Anda "nos dois" (o contorno troca de desenho a
// 12 por segundo, com semente fixa). Por cima da imagem (fora da camera).

export type BalaoPensamentoHQStoryboard = {
  semente: string;
  em: number;
  ate: number;
  /** Centro e tamanho da nuvem (palco, px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  /** Quantos gomos na borda da nuvem. */
  gomos: number;
  /** Onde fica a cabeca de quem pensa (palco): as bolinhas vao ate perto dela. */
  cabeca: { x: number; y: number };
  /** Bolinhas: quantas, raio da maior (px) e intervalo de entrada entre elas. */
  bolinhas: { quantas: number; raioPx: number; intervaloSegundos: number };
  traco: EstiloLinha;
  /** Entrada suave (opacidade) do conjunto, em segundos. */
  entradaSegundos: number;
  /** Conteudo: texto (caixa alta) ou desenho do catalogo. */
  texto?: string;
  fontePx?: number;
  desenho?: { nome: NomeDesenho; escala: number; dx: number; dy: number; anguloGraus?: number; traco: EstiloLinha };
};

const POSES_POR_SEGUNDO = 12;

const estaloNuvem = (p: number): [number, number] =>
  ([
    [0.3, 0.3],
    [1.15, 0.9],
    [0.95, 1.06],
    [1.02, 0.99],
  ] as [number, number][])[p] ?? [1, 1];

/** Nuvem: arcos para fora entre pontos de uma elipse (um traco so, fechado). */
const pathNuvem = (rx: number, ry: number, gomos: number, semente: string, pose: number) => {
  const pts = Array.from({ length: gomos }, (_, k) => {
    const a = (k / gomos) * Math.PI * 2 + (random(`${semente}-a-${k}`) - 0.5) * 0.12;
    const j = 1 + (random(`${semente}-r-${k}`) - 0.5) * 0.06;
    return { x: Math.cos(a) * rx * j, y: Math.sin(a) * ry * j };
  });
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let k = 0; k < gomos; k++) {
    const a = pts[k];
    const b = pts[(k + 1) % gomos];
    const corda = Math.hypot(b.x - a.x, b.y - a.y);
    const r = corda * (0.58 + (random(`${semente}-g-${k}-${pose}`) - 0.5) * 0.06);
    d += ` A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
};

export const BalaoPensamentoHQ: React.FC<{ balao: BalaoPensamentoHQStoryboard }> = ({ balao: b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pose = Math.floor(t * POSES_POR_SEGUNDO);
  const d = t - b.em;
  const nb = b.bolinhas.quantas;
  const entraNuvem = nb * b.bolinhas.intervaloSegundos;
  const dNuvem = useMemo(
    () => pathNuvem(b.largura / 2, b.altura / 2, b.gomos, b.semente, pose),
    [b.largura, b.altura, b.gomos, b.semente, pose],
  );
  if (d < 0 || t >= b.ate) return null;
  const saindo = b.ate - t < 1.5 / POSES_POR_SEGUNDO;

  // bolinhas: da cabeca (menor) para a nuvem (maior)
  const bolinhas = Array.from({ length: nb }, (_, i) => {
    if (d < i * b.bolinhas.intervaloSegundos) return null;
    const u = (i + 1) / (nb + 1);
    // do ponto perto da cabeca ate a borda da nuvem
    const fx = b.cabeca.x + (b.x - b.cabeca.x) * (0.12 + 0.62 * u);
    const fy = b.cabeca.y + (b.y - b.cabeca.y) * (0.12 + 0.62 * u);
    const r = b.bolinhas.raioPx * (0.45 + 0.55 * u) * (saindo ? 0.6 : 1);
    const pz = Math.floor((d - i * b.bolinhas.intervaloSegundos) * POSES_POR_SEGUNDO);
    const k = [0.3, 1.25, 1][pz] ?? 1;
    const dC = `M ${fx - r * k} ${fy} A ${r * k} ${r * k} 0 1 1 ${fx + r * k} ${fy} A ${r * k} ${r * k} 0 1 1 ${fx - r * k} ${fy}`;
    return (
      <g key={i}>
        <path d={dC} fill={PALETA.branco} />
        <LinhaLapis d={dC} semente={`${b.semente}-bolinha-${i}-${pose}`} estilo={b.traco} cor={PALETA.grafiteEscuro} />
      </g>
    );
  });

  let nuvem: React.ReactNode = null;
  if (d >= entraNuvem) {
    const p = Math.floor((d - entraNuvem) * POSES_POR_SEGUNDO);
    const [sx, sy] = saindo ? [0.6, 0.6] : estaloNuvem(p);
    const giro = (random(`${b.semente}-giro-${pose}`) - 0.5) * 1.2;
    const des = b.desenho ? DESENHOS[b.desenho.nome] : null;
    nuvem = (
      <g transform={`translate(${b.x} ${b.y}) rotate(${giro}) scale(${sx} ${sy})`}>
        <path d={dNuvem} fill={PALETA.branco} />
        <LinhaLapis d={dNuvem} semente={`${b.semente}-nuvem-${pose}`} estilo={b.traco} cor={PALETA.grafiteEscuro} />
        {des && b.desenho ? (
          <g
            transform={`translate(${b.desenho.dx} ${b.desenho.dy}) rotate(${b.desenho.anguloGraus ?? 0}) scale(${b.desenho.escala})`}
          >
            {des.tracos.map((tr, i) => (
              <LinhaLapis
                key={i}
                d={tr.d}
                semente={`${b.semente}-desenho-${i}`}
                estilo={b.desenho!.traco}
                cor={PALETA.grafiteEscuro}
              />
            ))}
          </g>
        ) : null}
        {b.texto ? (
          <text
            y={(b.fontePx ?? 80) * 0.36}
            fontFamily={FONTE_HQ.familia}
            fontWeight={FONTE_HQ.peso}
            fontSize={b.fontePx ?? 80}
            textAnchor="middle"
            fill={PALETA.grafiteEscuro}
          >
            {b.texto}
          </text>
        ) : null}
      </g>
    );
  }
  // entrada suave do conjunto (fica parado; so as poses mudam)
  const o = suave(Math.min(1, d / Math.max(1e-3, b.entradaSegundos)));
  return <g opacity={o}>{bolinhas}{nuvem}</g>;
};
