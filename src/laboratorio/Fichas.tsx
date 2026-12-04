import React from "react";
import { PALETA } from "../estilo/paleta";
import { Palco } from "../components/palco/Palco";
import { BonecoVisual } from "../components/boneco/BonecoVisual";
import { NomePose, POSES } from "../components/boneco/poses";
import { Cabeca } from "../components/boneco/rosto/Cabeca";
import { CABELO_REPOUSO } from "../components/boneco/rosto/Cabelo";
import {
  BOCAS,
  EstadoBoca,
  EstadoOlhos,
  EstadoSobrancelhas,
  OLHOS,
  ParamsRosto,
  rostoDeEstados,
  SOBRANCELHAS,
} from "../components/boneco/rosto/estados";

// Fichas de referencia (estaticas) para conferir estados e proporcoes.

const ROSTO_NEUTRO: ParamsRosto = {
  ...rostoDeEstados("aberto", "neutras", "fechada"),
  olharX: 0,
  olharY: 0,
  virar: 0,
};

const Rotulo: React.FC<{
  x: number;
  y: number;
  children: string;
  tamanho?: number;
}> = ({ x, y, children, tamanho = 28 }) => (
  <text
    x={x}
    y={y}
    fill={PALETA.grafiteEscuro}
    fontFamily="sans-serif"
    fontSize={tamanho}
    textAnchor="middle"
  >
    {children}
  </text>
);

type Item = { rotulo: string; rosto: ParamsRosto };

const Linha: React.FC<{ y: number; titulo: string; itens: Item[] }> = ({
  y,
  titulo,
  itens,
}) => {
  const passo = 1080 / itens.length;
  return (
    <g>
      <Rotulo x={540} y={y - 140} tamanho={34}>
        {titulo}
      </Rotulo>
      {itens.map((it, i) => (
        <g key={it.rotulo}>
          <g transform={`translate(${passo * (i + 0.5)} ${y}) scale(0.78)`}>
            <Cabeca
              rosto={it.rosto}
              cabelo={{ ...CABELO_REPOUSO, virar: it.rosto.virar }}
              id={`ficha-${titulo}-${it.rotulo}`}
            />
          </g>
          <Rotulo x={passo * (i + 0.5)} y={y + 110}>
            {it.rotulo}
          </Rotulo>
        </g>
      ))}
    </g>
  );
};

export const FichaRosto: React.FC = () => {
  const olhos = (Object.keys(OLHOS) as EstadoOlhos[]).map((e) => ({
    rotulo: e,
    rosto: { ...ROSTO_NEUTRO, olhos: OLHOS[e] },
  }));
  const sobr = (Object.keys(SOBRANCELHAS) as EstadoSobrancelhas[]).map((e) => ({
    rotulo: e,
    rosto: { ...ROSTO_NEUTRO, sobrancelhas: SOBRANCELHAS[e] },
  }));
  const bocas = (Object.keys(BOCAS) as EstadoBoca[]).map((e) => ({
    rotulo: e,
    rosto: { ...ROSTO_NEUTRO, boca: BOCAS[e] },
  }));
  const olhar: Item[] = (
    [
      ["centro", 0, 0],
      ["esquerda", -1, 0],
      ["direita", 1, 0],
      ["cima", 0, -1],
      ["baixo", 0, 1],
    ] as const
  ).map(([rotulo, x, y]) => ({
    rotulo,
    rosto: { ...ROSTO_NEUTRO, olharX: x, olharY: y },
  }));
  const virar: Item[] = [-1, -0.5, 0, 0.5, 1].map((v) => ({
    rotulo: `virar ${v}`,
    rosto: { ...ROSTO_NEUTRO, virar: v, olharX: v * 0.6 },
  }));
  return (
    <Palco>
      <Linha y={240} titulo="olhos" itens={olhos} />
      <Linha y={590} titulo="sobrancelhas" itens={sobr} />
      <Linha y={940} titulo="boca" itens={bocas} />
      <Linha y={1290} titulo="olhar" itens={olhar} />
      <Linha y={1640} titulo="virar" itens={virar} />
    </Palco>
  );
};

export const FichaPoses: React.FC = () => {
  const nomes = Object.keys(POSES) as NomePose[];
  const linhas = [nomes.slice(0, 3), nomes.slice(3)];
  return (
    <Palco>
      {linhas.map((linha, li) =>
        linha.map((nome, i) => {
          const passo = 1080 / linha.length;
          const x = passo * (i + 0.5);
          const chao = 820 + li * 900;
          return (
            <g key={nome}>
              <g transform={`translate(${x} ${chao}) scale(0.55)`}>
                <BonecoVisual
                  id={`pose-${nome}`}
                  estado={{
                    pose: POSES[nome],
                    rosto: ROSTO_NEUTRO,
                    cabelo: CABELO_REPOUSO,
                    respiracao: 0,
                    deformacao: [1, 1],
                  }}
                />
              </g>
              <Rotulo x={x} y={chao + 60}>
                {nome}
              </Rotulo>
            </g>
          );
        }),
      )}
    </Palco>
  );
};
