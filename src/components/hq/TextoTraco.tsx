import React from "react";
import { CorPaleta, PALETA } from "../../estilo/paleta";
import { ACENTOS, ALTURA_GLIFO, glifo, larguraLinha, letrasDe } from "./letreiro";

// Texto de HQ desenhado com o letreiro a mao (tracos, nunca <text>).
// Origem: x no ponto de alinhamento, y no meio do bloco de linhas.
// `mostradas` revela letra por letra (datilografado); ausente = tudo.
// `contorno` desenha antes uma passada mais larga por baixo de todos os
// tracos (letra grossa com contorno, ex.: titulo da thumb).

export type EstiloTexto = {
  /** Altura das maiusculas (px). */
  letraPx: number;
  /** Espessura do traco em unidades do glifo (16 = altura da letra). */
  espessura?: number;
  cor?: CorPaleta;
  alinhar?: "centro" | "esquerda" | "direita";
  /** Distancia entre linhas (fracao de letraPx). */
  entrelinha?: number;
  contorno?: { cor: CorPaleta; espessura: number };
  /** Sombra chapada deslocada (px), desenhada com a cor do contorno. */
  sombra?: { dx: number; dy: number; cor: CorPaleta };
};

/** Largura (px) da linha mais larga do texto. */
export const larguraTexto = (texto: string, letraPx: number): number =>
  Math.max(0, ...texto.split("\n").map((l) => larguraLinha(l))) * (letraPx / ALTURA_GLIFO);

/** Quantas letras (sem espacos de quebra) o texto tem: para revelar aos poucos. */
export const totalLetras = (texto: string): number =>
  texto.split("\n").reduce((s, l) => s + letrasDe(l).length, 0);

type Passada = { cor: string; largura: number; dx: number; dy: number };

export const TextoTraco: React.FC<{ texto: string; estilo: EstiloTexto; mostradas?: number }> = ({
  texto,
  estilo,
  mostradas,
}) => {
  const k = estilo.letraPx / ALTURA_GLIFO;
  const esp = estilo.espessura ?? 2.6;
  const linhas = texto.split("\n");
  const passo = estilo.letraPx * (estilo.entrelinha ?? 1.5);
  const y0 = -((linhas.length - 1) * passo) / 2 - estilo.letraPx / 2;
  const passadas: Passada[] = [];
  if (estilo.sombra && estilo.contorno)
    passadas.push({
      cor: PALETA[estilo.sombra.cor],
      largura: esp + 2 * estilo.contorno.espessura,
      dx: estilo.sombra.dx / k,
      dy: estilo.sombra.dy / k,
    });
  if (estilo.contorno)
    passadas.push({ cor: PALETA[estilo.contorno.cor], largura: esp + 2 * estilo.contorno.espessura, dx: 0, dy: 0 });
  passadas.push({ cor: PALETA[estilo.cor ?? "grafiteEscuro"], largura: esp, dx: 0, dy: 0 });

  // posicao de cada letra (contando as linhas em ordem)
  let n = 0;
  const letras: { tracos: { d: string; dx: number }[]; x: number; y: number; visivel: boolean }[] = [];
  linhas.forEach((linha, j) => {
    const w = larguraLinha(linha) * k;
    const alinhar = estilo.alinhar ?? "centro";
    let x = alinhar === "centro" ? -w / 2 : alinhar === "direita" ? -w : 0;
    const y = y0 + j * passo;
    for (const l of letrasDe(linha)) {
      const g = glifo(l.base);
      // acentos desenhados para uma letra com centro em x 5
      const dxAcento = (g.avanco - 2) / 2 - 5;
      letras.push({
        tracos: [
          ...g.tracos.map((d) => ({ d, dx: 0 })),
          ...l.acentos.flatMap((a) => (ACENTOS[a] ?? []).map((d) => ({ d, dx: dxAcento }))),
        ],
        x,
        y,
        visivel: mostradas === undefined || n < mostradas,
      });
      n += 1;
      x += g.avanco * k;
    }
  });

  return (
    <g>
      {passadas.map((p, pi) => (
        <g key={pi}>
          {letras.map((l, i) =>
            l.visivel ? (
              <g key={i} transform={`translate(${l.x} ${l.y}) scale(${k}) translate(${p.dx} ${p.dy})`}>
                {l.tracos.map((tr, j) => (
                  <path
                    key={j}
                    d={tr.d}
                    transform={tr.dx !== 0 ? `translate(${tr.dx} 0)` : undefined}
                    fill="none"
                    stroke={p.cor}
                    strokeWidth={p.largura}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            ) : null,
          )}
        </g>
      ))}
    </g>
  );
};
