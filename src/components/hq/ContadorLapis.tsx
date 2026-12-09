import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { PontaLapis } from "../traco/PontaLapis";
import { TextoTraco } from "./TextoTraco";

// Contador de HQ do lapis (video de apresentacao): a caixinha de
// recordatorio com um lapis deitado que encolhe junto com o numero de
// milimetros ("140 MM" ... "40 MM"). O valor vem do storyboard em chaves
// (linear entre elas), casado com o lapis do clipe ao lado. Algarismos em
// tracos. A cada inteiro que muda, um tremidinho de HQ.

export type ContadorLapisStoryboard = {
  semente: string;
  em: number;
  ate?: number;
  entradaSegundos: number;
  saidaSegundos: number;
  x: number;
  y: number;
  largura: number;
  altura: number;
  anguloGraus?: number;
  letraPx: number;
  bordaPx: number;
  sombraPx: number;
  /** Milimetros de lapis no tempo (linear entre as chaves). */
  chaves: { em: number; valor: number }[];
  /** Lapis desenhado: escala, e se o toco ja nao tem ponta. */
  lapis: { escala: number; semPonta?: boolean; x: number; y: number };
  /** Posicao do numero (relativa ao centro da caixa). */
  numero: { x: number; y: number };
  tremido: { px: number; segundos: number };
};

const valorEm = (chaves: { em: number; valor: number }[], t: number) => {
  if (chaves.length === 0) return 0;
  if (t <= chaves[0].em) return chaves[0].valor;
  for (let i = 1; i < chaves.length; i++) {
    const a = chaves[i - 1];
    const b = chaves[i];
    if (t < b.em) return lerp(a.valor, b.valor, (t - a.em) / Math.max(1e-6, b.em - a.em));
  }
  return chaves[chaves.length - 1].valor;
};

export const ContadorLapis: React.FC<{ contador: ContadorLapisStoryboard }> = ({ contador: c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < c.em) return null;
  const sai = c.ate !== undefined ? clamp01((t - c.ate) / Math.max(1e-3, c.saidaSegundos)) : 0;
  if (sai >= 1) return null;
  const entra = suave(clamp01((t - c.em) / Math.max(1e-3, c.entradaSegundos)));
  const k = (entra < 1 ? 0.6 + 0.4 * entra : 1) * (1 - suave(sai));
  const dy = -(1 - entra) * (c.altura + 120);
  const v = valorEm(c.chaves, t);
  const inteiro = Math.round(v);
  // tremidinho enquanto o numero esta mudando (o quadro anterior tinha outro inteiro)
  const antes = Math.round(valorEm(c.chaves, t - c.tremido.segundos));
  const mudando = antes !== inteiro;
  const quadro = Math.floor(t * 15);
  const a = mudando ? c.tremido.px : 0;
  const rx = (random(`${c.semente}-x-${quadro}`) - 0.5) * 2 * a;
  const ry = (random(`${c.semente}-y-${quadro}`) - 0.5) * 2 * a;
  const W = c.largura;
  const H = c.altura;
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
      {/* lapis deitado, ponta para a esquerda: o corpo encolhe para a ponta */}
      <PontaLapis
        x={c.lapis.x}
        y={c.lapis.y}
        anguloGraus={90}
        comprimento={Math.max(0, v)}
        escala={c.lapis.escala}
        semPonta={c.lapis.semPonta ?? false}
      />
      <g transform={`translate(${c.numero.x + rx} ${c.numero.y + ry})`}>
        <TextoTraco texto={`${inteiro} MM`} estilo={{ letraPx: c.letraPx, espessura: 2.8, alinhar: "direita" }} />
      </g>
    </g>
  );
};
