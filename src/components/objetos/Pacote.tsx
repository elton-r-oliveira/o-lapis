import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { PontaLapis } from "../traco/PontaLapis";

// Pacote de papel pardo (caixa embrulhada), visto de frente e um pouco de cima:
// frente (papelSombra), lateral (grafiteClaro), tampa (papel), barbante.
// Ao abrir, as duas abas da tampa rasgam e dobram para fora (giram na dobra)
// e aparece o fundo escuro com o lapis deitado dentro.

export type PacoteStoryboard = {
  semente: string;
  /** Canto inferior esquerdo da frente (palco, px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  /** Profundidade da tampa em perspectiva: deslocamento da aresta de tras. */
  fundoX: number;
  fundoY: number;
  /** null = fechado a cena toda. */
  abrir: null | { em: number; duracaoSegundos: number };
  /** Lapis dentro do pacote (some em `ate`, quando a mao o pega). */
  lapis: {
    comprimento: number;
    escala: number;
    anguloGraus: number;
    /** Ponta do lapis relativa ao canto da frente (x, y do pacote). */
    dx: number;
    dy: number;
    ate?: number;
  };
  traco: EstiloLinha;
};

export const Pacote: React.FC<{ pacote: PacoteStoryboard }> = ({
  pacote: p,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { x, y, largura: w, altura: h, fundoX: fx, fundoY: fy } = p;
  const topo = y - h;
  const u = p.abrir
    ? suave(clamp01((t - p.abrir.em) / Math.max(1e-3, p.abrir.duracaoSegundos)))
    : 0;

  const tampa = `M ${x} ${topo} L ${x + w} ${topo} L ${x + w + fx} ${topo - fy} L ${x + fx} ${topo - fy} Z`;
  const lateral = `M ${x + w} ${topo} L ${x + w + fx} ${topo - fy} L ${x + w + fx} ${y - fy} L ${x + w} ${y} Z`;
  // abas: metade esquerda e direita da tampa, borda livre rasgada (zigue-zague)
  const rasgo = (
    de: { x: number; y: number },
    para: { x: number; y: number },
    n: number,
    amp: number,
  ) => {
    let d = "";
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      const px = de.x + (para.x - de.x) * k + (i % 2 ? amp : -amp);
      const py = de.y + (para.y - de.y) * k;
      d += ` L ${i === n ? para.x : px} ${py}`;
    }
    return d;
  };
  const meioBaixo = { x: x + w / 2, y: topo };
  const abaE = `M ${x} ${topo} L ${meioBaixo.x} ${meioBaixo.y}${rasgo(meioBaixo, { x: x + w / 2 + fx, y: topo - fy }, 6, 5)} L ${x + fx} ${topo - fy} Z`;
  const abaD = `M ${x + w} ${topo} L ${meioBaixo.x} ${meioBaixo.y}${rasgo(meioBaixo, { x: x + w / 2 + fx, y: topo - fy }, 6, 5)} L ${x + w + fx} ${topo - fy} Z`;
  // cada aba gira na sua dobra (borda esquerda / direita da tampa): escala em x de 1 a -0.85
  const giro = Math.cos(Math.PI * 0.92 * u);
  const dobraE = x + fx / 2;
  const dobraD = x + w + fx / 2;
  const abaVisivel = (d: string, dobra: number, chave: string) => (
    <g
      transform={`translate(${dobra} 0) scale(${giro} 1) translate(${-dobra} 0)`}
    >
      <path d={d} fill={giro > 0 ? PALETA.papel : PALETA.papelSombra} />
      <LinhaLapis
        d={d}
        semente={`${p.semente}-${chave}`}
        estilo={p.traco}
        cor={PALETA.grafite}
      />
    </g>
  );
  const idClip = `pacote-dentro-${p.semente.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const mostraLapis = u > 0 && (p.lapis.ate === undefined || t < p.lapis.ate);

  return (
    <g>
      {/* frente e lateral */}
      <path d={lateral} fill={PALETA.grafiteClaro} />
      <rect x={x} y={topo} width={w} height={h} fill={PALETA.papelSombra} />
      {/* barbante */}
      <line
        x1={x + w * 0.5}
        y1={topo}
        x2={x + w * 0.5}
        y2={y}
        stroke={PALETA.grafite}
        strokeWidth={4}
      />
      <LinhaLapis
        d={lateral}
        semente={`${p.semente}-lateral`}
        estilo={p.traco}
        cor={PALETA.grafite}
      />
      <LinhaLapis
        d={dRetangulo(x, topo, w, h)}
        semente={`${p.semente}-frente`}
        estilo={p.traco}
        cor={PALETA.grafite}
      />
      {/* tampa: fechada = papel; aberta = fundo escuro com o lapis */}
      {u > 0 ? (
        <>
          <clipPath id={idClip}>
            <path d={tampa} />
          </clipPath>
          <path d={tampa} fill={PALETA.grafiteEscuro} />
          {mostraLapis ? (
            <g clipPath={`url(#${idClip})`}>
              <PontaLapis
                x={x + p.lapis.dx}
                y={y + p.lapis.dy}
                anguloGraus={p.lapis.anguloGraus}
                comprimento={p.lapis.comprimento}
                escala={p.lapis.escala}
              />
            </g>
          ) : null}
          {abaVisivel(abaE, dobraE, "abaE")}
          {abaVisivel(abaD, dobraD, "abaD")}
        </>
      ) : (
        <>
          <path d={tampa} fill={PALETA.papel} />
          <line
            x1={x + w * 0.5}
            y1={topo}
            x2={x + w * 0.5 + fx}
            y2={topo - fy}
            stroke={PALETA.grafite}
            strokeWidth={4}
          />
          <LinhaLapis
            d={tampa}
            semente={`${p.semente}-tampa`}
            estilo={p.traco}
            cor={PALETA.grafite}
          />
        </>
      )}
    </g>
  );
};
