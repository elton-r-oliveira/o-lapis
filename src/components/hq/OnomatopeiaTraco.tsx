import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { CorPaleta } from "../../estilo/paleta";
import { TextoTraco } from "./TextoTraco";

// Onomatopeia de HQ em TRACOS (video de apresentacao, ex.: o "TUM!" do "?"
// caindo): o mesmo comportamento da Onomatopeia dos episodios (entra num
// estalo, anda "nos dois" a 12 poses por segundo com semente fixa, sai
// encolhendo), com o letreiro a mao grosso: letra branca, contorno de grafite
// e sombra chapada. Sem <text>: sem franja de cor.

export type OnomatopeiaTracoStoryboard = {
  semente: string;
  em: number;
  ate: number;
  texto: string;
  x: number;
  y: number;
  letraPx: number;
  anguloGraus?: number;
  /** Espessura da letra e do contorno (unidades do glifo, 16 = altura). */
  espessura: number;
  contorno: number;
  sombraPx: number;
  tremePx: number;
  cor?: CorPaleta;
};

const POSES_POR_SEGUNDO = 12;
const ESTALO = [0.6, 1.3, 0.92, 1.04];

export const OnomatopeiaTraco: React.FC<{ onomatopeia: OnomatopeiaTracoStoryboard }> = ({ onomatopeia: o }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < o.em || t >= o.ate) return null;
  const pose = Math.floor(t * POSES_POR_SEGUNDO);
  const p = Math.floor((t - o.em) * POSES_POR_SEGUNDO);
  const saindo = o.ate - t < 1 / POSES_POR_SEGUNDO;
  const k = (saindo ? 0.6 : 1) * (ESTALO[p] ?? 1);
  const tx = (random(`${o.semente}-x-${pose}`) - 0.5) * 2 * o.tremePx;
  const ty = (random(`${o.semente}-y-${pose}`) - 0.5) * 2 * o.tremePx;
  return (
    <g transform={`translate(${o.x + tx} ${o.y + ty}) rotate(${o.anguloGraus ?? 0}) scale(${k})`}>
      <TextoTraco
        texto={o.texto}
        estilo={{
          letraPx: o.letraPx,
          espessura: o.espessura,
          cor: o.cor ?? "branco",
          contorno: { cor: "grafiteEscuro", espessura: o.contorno },
          sombra: { dx: o.sombraPx, dy: o.sombraPx, cor: "grafiteEscuro" },
        }}
      />
    </g>
  );
};
