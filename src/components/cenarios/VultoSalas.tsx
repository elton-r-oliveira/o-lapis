import { noise2D } from "@remotion/noise";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../../estilo/paleta";

// Um vulto sem forma passando COLADO na camera (salas amarelas, ep. 3): uma
// massa escura, maior que a tela na altura, com a borda ondulando (ruido), fora
// de foco (desfocada), atravessando o quadro de um lado para o outro. Coordenadas
// de tela (px do palco), por cima do cenario e embaixo do VHS. Tudo vem do
// storyboard; aleatorio so com noise2D(semente).

export type VultoStoryboard = {
  semente: string;
  /** Janela da passagem (segundos da cena). */
  de: number;
  ate: number;
  /** Centro: de onde vem e para onde vai (x, px do palco); altura do centro (y). */
  deX: number;
  paraX: number;
  y: number;
  /** Tamanho da massa (px) e quanto a borda ondula (fracao do raio). */
  larguraPx: number;
  alturaPx: number;
  ondulacao: number;
  /** Velocidade da ondulacao da borda (ciclos por segundo, aprox.). */
  ondulacaoPorSegundo: number;
  /** Sobe e desce enquanto passa (passos pesados): px e passos por segundo. */
  balancoPx: number;
  passosPorSegundo: number;
  /** Desfoque (px) e opacidade da massa. */
  desfoquePx: number;
  opacidade: number;
};

export const VultoSalas: React.FC<{ vulto: VultoStoryboard }> = ({ vulto: v }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < v.de || t > v.ate) return null;
  const u = (t - v.de) / (v.ate - v.de);
  // atravessa quase em velocidade constante (entra e sai um pouco mais devagar)
  const k = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  const cx = v.deX + (v.paraX - v.deX) * k;
  const cy = v.y - v.balancoPx * Math.abs(Math.sin(Math.PI * v.passosPorSegundo * (t - v.de)));
  const N = 56;
  const rx = v.larguraPx / 2;
  const ry = v.alturaPx / 2;
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (2 * Math.PI * i) / N;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const r =
      1 +
      v.ondulacao * noise2D(`${v.semente}-borda`, c * 1.3 + t * v.ondulacaoPorSegundo, s * 1.3) +
      0.5 * v.ondulacao * noise2D(`${v.semente}-fino`, c * 3.1, s * 3.1 + t * v.ondulacaoPorSegundo * 1.7);
    return `${(cx + rx * r * c).toFixed(1)},${(cy + ry * r * s).toFixed(1)}`;
  }).join(" ");
  const id = `${v.semente}-desfoque`;
  return (
    <g pointerEvents="none">
      <defs>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={v.desfoquePx} />
        </filter>
      </defs>
      <polygon points={pts} fill={PALETA.salasOlivaEscuro} opacity={v.opacidade} filter={`url(#${id})`} />
    </g>
  );
};
