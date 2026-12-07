import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Linhas de FOCO de HQ/manga (ep. 5): cunhas finas em grafite que vem das
// bordas da tela e convergem para um ponto, deixando um circulo livre em volta
// dele. Entram "atiradas" (a ponta corre da borda para o centro em
// `entradaSegundos`), piscam "nos dois" (o comprimento de cada uma muda a 12
// poses por segundo, com semente fixa) e saem recolhendo para a borda. Por
// cima da imagem (fora da camera).

export type LinhasFocoStoryboard = {
  semente: string;
  em: number;
  ate: number;
  /** Ponto de foco (palco, px). */
  centro: { x: number; y: number };
  /** Raio do circulo livre em volta do foco (px) e quanto ele varia (fracao). */
  raioLivrePx: number;
  variacaoRaio: number;
  quantas: number;
  /** Largura de cada cunha na borda (px, min e max). */
  larguraPx: [number, number];
  entradaSegundos: number;
  saidaSegundos: number;
  opacidade: number;
};

const POSES_POR_SEGUNDO = 12;
/** Raio de fora: alem dos cantos da tela, para qualquer foco. */
const RAIO_FORA = 2600;

export const LinhasFoco: React.FC<{ linhas: LinhasFocoStoryboard }> = ({ linhas: l }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < l.em || t >= l.ate) return null;
  const pose = Math.floor(t * POSES_POR_SEGUNDO);
  const uIn = suave((t - l.em) / Math.max(1e-3, l.entradaSegundos));
  const uOut = suave((t - (l.ate - l.saidaSegundos)) / Math.max(1e-3, l.saidaSegundos));
  const cunhas = Array.from({ length: l.quantas }, (_, k) => {
    const s = `${l.semente}-${k}`;
    const a = ((k + (random(`${s}-a`) - 0.5) * 0.8) / l.quantas) * Math.PI * 2;
    const r0 = l.raioLivrePx * (1 + random(`${s}-r-${pose}`) * l.variacaoRaio);
    // a ponta corre da borda ate r0 na entrada e volta na saida
    const rPonta = RAIO_FORA - (RAIO_FORA - r0) * uIn * (1 - uOut);
    if (rPonta >= RAIO_FORA - 1) return null;
    const w = l.larguraPx[0] + random(`${s}-w`) * (l.larguraPx[1] - l.larguraPx[0]);
    const da = w / 2 / RAIO_FORA;
    const px = (r: number, ang: number) =>
      `${(l.centro.x + Math.cos(ang) * r).toFixed(1)},${(l.centro.y + Math.sin(ang) * r).toFixed(1)}`;
    return (
      <polygon
        key={k}
        points={`${px(rPonta, a)} ${px(RAIO_FORA, a - da)} ${px(RAIO_FORA, a + da)}`}
        fill={PALETA.grafiteEscuro}
      />
    );
  });
  return <g opacity={l.opacidade}>{cunhas}</g>;
};
