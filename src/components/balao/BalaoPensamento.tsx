import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { DESENHOS, NomeDesenho } from "../../desenhos";
import { Desenho, DesenhoStoryboard } from "../traco/Desenho";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Balao de pensamento: nuvem branca com contorno a lapis e bolinhas que saem
// da cabeca. Aparece com um "pop" de mola (bolinhas primeiro, da cabeca para
// a nuvem); dentro, as ideias vao sendo rabiscadas uma depois da outra, em
// grafite (sao so ideias, nao magia: nada de cor viva).

export type IdeiaStoryboard = {
  desenho: NomeDesenho;
  /** Posicao relativa ao centro da nuvem (px) e escala do desenho. */
  x: number;
  y: number;
  escala: number;
  /** Janela do risco (segundos da cena). */
  inicio: number;
  duracao: number;
};

export type BalaoPensamentoStoryboard = {
  semente: string;
  /** Aparece em `em` e some em `ate` (segundos da cena). */
  em: number;
  ate: number;
  /** Centro e tamanho da nuvem (palco). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  /** De onde saem as bolinhas (perto da cabeca, palco). */
  origem: { x: number; y: number };
  /** Intervalo entre bolinhas/nuvem aparecendo (s). */
  intervaloSegundos: number;
  /** Mola do pop (bolinhas e nuvem) e pausa entre tracos das ideias (s). */
  mola: { damping: number; stiffness: number; mass: number };
  pausaEntreTracos: number;
  /** Numero de "gomos" da nuvem. */
  gomos: number;
  contorno: EstiloLinha;
  ideias: IdeiaStoryboard[];
  /** Traco das ideias (como o do Desenho). */
  traco: DesenhoStoryboard["traco"];
};

/** Contorno de nuvem: gomos arredondados em volta de uma elipse. */
const pathNuvem = (rx: number, ry: number, gomos: number) => {
  const pt = (a: number, k: number) =>
    `${(Math.cos(a) * rx * k).toFixed(1)} ${(Math.sin(a) * ry * k).toFixed(1)}`;
  const passo = (Math.PI * 2) / gomos;
  let d = `M ${pt(0, 1)}`;
  for (let i = 0; i < gomos; i++) {
    const a0 = i * passo;
    const a1 = a0 + passo;
    d += ` C ${pt(a0 + passo * 0.15, 1.32)} ${pt(a1 - passo * 0.15, 1.32)} ${pt(a1, 1)}`;
  }
  return `${d} Z`;
};

export const BalaoPensamento: React.FC<{
  balao: BalaoPensamentoStoryboard;
}> = ({ balao: b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const rx = b.largura / 2 / 1.2;
  const ry = b.altura / 2 / 1.2;
  const dNuvem = useMemo(() => pathNuvem(rx, ry, b.gomos), [rx, ry, b.gomos]);
  if (t < b.em || t >= b.ate) return null;

  const pop = (inicio: number) =>
    spring({ frame: frame - Math.round(inicio * fps), fps, config: b.mola });

  // bolinhas: da cabeca ate a BORDA de baixo da nuvem (nao o centro, que as esconderia), cada vez maiores
  const fundo = { x: b.x, y: b.y + b.altura / 2 - 6 };
  const bolinhas = [0.1, 0.45, 0.8].map((f, k) => ({
    x: b.origem.x + (fundo.x - b.origem.x) * f,
    y: b.origem.y + (fundo.y - b.origem.y) * f,
    r: 9 + k * 7,
    s: pop(b.em + k * b.intervaloSegundos),
  }));
  const sNuvem = pop(b.em + 3 * b.intervaloSegundos);

  return (
    <g>
      {bolinhas.map((o, k) =>
        o.s > 0.001 ? (
          <g key={k} transform={`translate(${o.x} ${o.y}) scale(${o.s})`}>
            <circle r={o.r} fill={PALETA.branco} />
            <LinhaLapis
              d={`M ${o.r} 0 A ${o.r} ${o.r} 0 1 1 ${-o.r} 0 A ${o.r} ${o.r} 0 1 1 ${o.r} 0`}
              semente={`${b.semente}-bolinha-${k}`}
              estilo={b.contorno}
              cor={PALETA.grafite}
            />
          </g>
        ) : null,
      )}
      {sNuvem > 0.001 ? (
        <g transform={`translate(${b.x} ${b.y}) scale(${sNuvem})`}>
          <path d={dNuvem} fill={PALETA.branco} />
          <LinhaLapis
            d={dNuvem}
            semente={`${b.semente}-nuvem`}
            estilo={b.contorno}
            cor={PALETA.grafite}
          />
          {b.ideias.map((ideia, k) => (
            <Desenho
              key={k}
              dados={DESENHOS[ideia.desenho]}
              desenharLapis={false}
              desenho={{
                semente: `${b.semente}-ideia-${k}`,
                x: ideia.x,
                y: ideia.y,
                escala: ideia.escala,
                plano: 1,
                risco: {
                  inicio: ideia.inicio,
                  duracao: ideia.duracao,
                  pausaEntreTracos: b.pausaEntreTracos,
                },
                traco: b.traco,
                lapis: null,
              }}
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};
