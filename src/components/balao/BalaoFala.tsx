import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE_HQ } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Balao de FALA de HQ (ep. 4, os segurancas gritando): balao branco de borda
// irregular com contorno a lapis, rabicho apontando para quem fala, letras de
// quadrinho em caixa alta (FONTE_HQ). Entra num estalo (achata, estica,
// assenta) e sai encolhendo; anda "nos dois" como o BAM (o contorno e o texto
// trocam de desenho a 12 por segundo, com semente fixa). Grafite e papel: nada
// de cor viva (nao e magia).

export type BalaoFalaStoryboard = {
  semente: string;
  /** Aparece em `em` e some em `ate` (segundos da cena). */
  em: number;
  ate: number;
  /** Texto em caixa alta; "\n" quebra a linha. */
  texto: string;
  /** Centro e tamanho do balao (palco, px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  fontePx: number;
  /** Inclinacao do texto e do balao (graus). */
  anguloGraus?: number;
  /** Ponta do rabicho (palco). A cena pode trocar pelo lugar de quem fala. */
  rabicho?: { x: number; y: number };
  /** Fracao do caminho do balao ate o alvo onde a ponta do rabicho para (padrao 0,8). */
  alcanceRabicho?: number;
  traco: EstiloLinha;
};

const POSES_POR_SEGUNDO = 12;
const PONTOS = 44;

/** Escala de cada pose: estalo na entrada; na ultima pose, encolhe. */
const escalaDaPose = (p: number, total: number): [number, number] => {
  if (p >= total - 1) return [0.55, 0.55];
  const entrada: [number, number][] = [
    [0.35, 0.3],
    [1.22, 0.82],
    [0.92, 1.1],
    [1.03, 0.98],
  ];
  return p < entrada.length ? entrada[p] : [1, 1];
};

export const BalaoFala: React.FC<{
  balao: BalaoFalaStoryboard;
  /** Ponta do rabicho (palco), vinda da cena (ex.: a cabeca de quem fala). */
  alvo?: { x: number; y: number } | null;
}> = ({ balao: b, alvo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const d = t - b.em;
  const total = Math.max(2, Math.round((b.ate - b.em) * POSES_POR_SEGUNDO));
  const pose = Math.floor(d * POSES_POR_SEGUNDO);
  const destino = alvo ?? b.rabicho ?? null;

  // contorno: elipse irregular com o rabicho encaixado (um traco so, fechado)
  const contorno = useMemo(() => {
    const rx = b.largura / 2;
    const ry = b.altura / 2;
    const pts: { x: number; y: number; a: number }[] = [];
    for (let k = 0; k < PONTOS; k++) {
      const a = (k / PONTOS) * Math.PI * 2;
      const j = 1 + (random(`${b.semente}-r-${k}`) - 0.5) * 0.08 + (random(`${b.semente}-p${pose}-${k}`) - 0.5) * 0.025;
      pts.push({ x: Math.cos(a) * rx * j, y: Math.sin(a) * ry * j, a });
    }
    if (!destino) return { pts, ponta: null as null | { x: number; y: number } };
    // angulo do alvo (no espaco do balao, sem a inclinacao)
    const ang = ((b.anguloGraus ?? 0) * Math.PI) / 180;
    const dx0 = destino.x - b.x;
    const dy0 = destino.y - b.y;
    const dx = dx0 * Math.cos(-ang) - dy0 * Math.sin(-ang);
    const dy = dx0 * Math.sin(-ang) + dy0 * Math.cos(-ang);
    const aAlvo = Math.atan2(dy / ry, dx / rx);
    const borda = { x: Math.cos(aAlvo) * rx, y: Math.sin(aAlvo) * ry };
    const f = b.alcanceRabicho ?? 0.8;
    const ponta = { x: borda.x + (dx - borda.x) * f, y: borda.y + (dy - borda.y) * f };
    const meia = 0.2;
    const fora = (a: number) => {
      let da = a - aAlvo;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      return Math.abs(da) > meia;
    };
    // comeca logo depois do rabicho e da a volta; a ponta fecha o contorno
    const inicio = pts.findIndex((p, i) => fora(p.a) && !fora(pts[(i - 1 + PONTOS) % PONTOS].a));
    const ordem = Array.from({ length: PONTOS }, (_, i) => pts[(Math.max(0, inicio) + i) % PONTOS]).filter((p) => fora(p.a));
    return { pts: [...ordem, { ...ponta, a: aAlvo }], ponta };
  }, [b.semente, b.largura, b.altura, b.x, b.y, b.anguloGraus, b.alcanceRabicho, pose, destino]);

  if (d < 0 || t >= b.ate) return null;
  const [sx, sy] = escalaDaPose(pose, total);
  const dPath = `M ${contorno.pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`;
  const linhas = b.texto.split("\n");
  const giroPose = (random(`${b.semente}-g${pose}`) - 0.5) * 1.6;
  const lh = b.fontePx * 1.02;
  return (
    <g transform={`translate(${b.x} ${b.y}) rotate(${(b.anguloGraus ?? 0) + giroPose}) scale(${sx} ${sy})`}>
      <path d={dPath} fill={PALETA.branco} />
      <LinhaLapis d={dPath} semente={`${b.semente}-contorno-${pose}`} estilo={b.traco} cor={PALETA.grafiteEscuro} />
      <g fontFamily={FONTE_HQ.familia} fontWeight={FONTE_HQ.peso} fontSize={b.fontePx} textAnchor="middle">
        {linhas.map((l, i) => (
          <text
            key={i}
            x={(random(`${b.semente}-tx${pose}-${i}`) - 0.5) * 4}
            y={(i - (linhas.length - 1) / 2) * lh + b.fontePx * 0.36 + (random(`${b.semente}-ty${pose}-${i}`) - 0.5) * 4}
            fill={PALETA.grafiteEscuro}
          >
            {l}
          </text>
        ))}
      </g>
    </g>
  );
};
