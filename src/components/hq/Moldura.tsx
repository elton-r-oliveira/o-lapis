import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import type { Storyboard } from "../../storyboard";
import { ClipeEpisodio, FocoClipe } from "./ClipeEpisodio";
import { TextoTraco } from "./TextoTraco";

// Moldura de "pagina de HQ" com um corte 9:16 de um episodio dentro:
// contorno grosso de grafite, sombra chapada deslocada e um leve giro, sobre
// o papel. Entra com mola (cai/desliza de `entrada.dx/dy`, girando um pouco
// mais) e sai deslizando. O clipe anda no tempo do episodio a partir de
// `quadro` (o quadro do episodio no instante `em`); `ateQuadro` congela.
// `numero`: o selo redondo das capas (1 a 7). `foco`: aproxima dentro do
// clipe (chaves no tempo da cena, px do palco do episodio).
// HTML (nao SVG): o clipe e o episodio inteiro, montado como na composicao dele.

export type MolduraStoryboard = {
  semente: string;
  /** Id do episodio (chave de `episodios` no storyboard). */
  ep: string;
  em: number;
  ate?: number;
  /** Quadro do episodio no instante `em`. */
  quadro: number;
  /** Para de andar neste quadro do episodio (congela). */
  ateQuadro?: number;
  /** 1 = tempo normal; 0 = quadro parado. */
  velocidade?: number;
  /** Centro da moldura e altura do clipe (px do quadro 16:9). */
  x: number;
  y: number;
  altura: number;
  anguloGraus: number;
  bordaPx: number;
  sombraPx: number;
  entrada: { segundos: number; dx: number; dy: number; giroGraus: number };
  saida?: { segundos: number; dx: number; dy: number };
  foco?: (FocoClipe & { em: number })[];
  numero?: { texto: string; letraPx: number; raioPx: number; dx: number; dy: number; em?: number };
};

const MOLA = { damping: 13, stiffness: 150, mass: 0.8 };

const focoEm = (chaves: (FocoClipe & { em: number })[] | undefined, t: number): FocoClipe | undefined => {
  if (!chaves || chaves.length === 0) return undefined;
  if (t <= chaves[0].em) return chaves[0];
  for (let i = 1; i < chaves.length; i++) {
    const a = chaves[i - 1];
    const b = chaves[i];
    if (t < b.em) {
      const u = suave((t - a.em) / Math.max(1e-6, b.em - a.em));
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), zoom: lerp(a.zoom, b.zoom, u) };
    }
  }
  return chaves[chaves.length - 1];
};

export const Moldura: React.FC<{
  moldura: MolduraStoryboard;
  episodios: Record<string, Storyboard>;
  pastas: Record<string, string>;
}> = ({ moldura: m, episodios, pastas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < m.em || (m.ate !== undefined && t >= m.ate)) return null;
  const sb = episodios[m.ep];
  if (!sb) throw new Error(`apresentacao: moldura "${m.semente}" pede o episodio "${m.ep}", que nao foi carregado`);
  const d = t - m.em;
  const k = spring({ frame: Math.round(d * fps), fps, config: MOLA, durationInFrames: Math.round(m.entrada.segundos * fps) });
  const s =
    m.saida && m.ate !== undefined ? suave(clamp01((t - (m.ate - m.saida.segundos)) / m.saida.segundos)) : 0;
  const dx = (1 - k) * m.entrada.dx + (m.saida ? s * m.saida.dx : 0);
  const dy = (1 - k) * m.entrada.dy + (m.saida ? s * m.saida.dy : 0);
  const giro = m.anguloGraus + (1 - k) * m.entrada.giroGraus;
  const quadroEp = Math.min(
    m.ateQuadro ?? Infinity,
    m.quadro + Math.round(d * fps * (m.velocidade ?? 1)),
  );
  const H = m.altura;
  const W = (H * 9) / 16;
  const b = m.bordaPx;
  const n = m.numero;
  const mostraNumero = n && (n.em === undefined || t >= n.em);
  const kNum = n?.em !== undefined ? spring({ frame: Math.round((t - n.em) * fps), fps, config: { damping: 9, stiffness: 220, mass: 0.5 } }) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: m.x + dx - W / 2,
        top: m.y + dy - H / 2,
        width: W,
        height: H,
        transform: `rotate(${giro}deg)`,
      }}
    >
      {/* sombra chapada */}
      <div
        style={{
          position: "absolute",
          left: -b + m.sombraPx,
          top: -b + m.sombraPx,
          width: W + 2 * b,
          height: H + 2 * b,
          backgroundColor: PALETA.grafiteEscuro,
        }}
      />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, backgroundColor: PALETA.papel }}>
        <ClipeEpisodio
          storyboard={sb}
          pasta={pastas[m.ep]}
          quadro={quadroEp}
          altura={H}
          foco={focoEm(m.foco, d)}
        />
      </div>
      {/* contorno grosso por cima da borda do clipe */}
      <div
        style={{
          position: "absolute",
          left: -b,
          top: -b,
          width: W + 2 * b,
          height: H + 2 * b,
          border: `${b}px solid ${PALETA.grafiteEscuro}`,
          boxSizing: "border-box",
        }}
      />
      {n && mostraNumero ? (
        <svg
          style={{ position: "absolute", left: n.dx - n.raioPx * 2, top: n.dy - n.raioPx * 2, overflow: "visible" }}
          width={n.raioPx * 4}
          height={n.raioPx * 4}
        >
          <g transform={`translate(${n.raioPx * 2} ${n.raioPx * 2}) scale(${kNum})`}>
            <circle cx={b * 0.6} cy={b * 0.6} r={n.raioPx} fill={PALETA.grafiteEscuro} />
            <circle r={n.raioPx} fill={PALETA.branco} stroke={PALETA.grafiteEscuro} strokeWidth={b * 0.8} />
            <TextoTraco texto={n.texto} estilo={{ letraPx: n.letraPx, espessura: 3.2 }} />
          </g>
        </svg>
      ) : null}
    </div>
  );
};
