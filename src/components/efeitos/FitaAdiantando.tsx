import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { ALTURA_PALCO, LARGURA_PALCO } from "../camera/Camera2D";

// Fita VHS sendo adiantada (por cima de tudo, no tempo da TELA):
//  - o simbolo de avancar (dois triangulos) no canto, como no videocassete;
//  - duas faixas de ruido subindo rapido pela imagem (riscos brancos e escuros
//    de comprimentos aleatorios);
//  - o ruido de troca de cabeca no pe da tela;
//  - um leve clarao piscando.
// `quadro` = quadros desde o inicio do avanco; `ponta` (0..1) = quanto estamos
// no aperto/soltura do botao (tudo mais forte). Cores das salas (salasOliva*).

const L = LARGURA_PALCO;
const A = ALTURA_PALCO;

/** Riscos horizontais de ruido numa faixa (y, altura). */
const riscos = (
  chave: string,
  y: number,
  altura: number,
  quantos: number,
  forca: number,
) =>
  Array.from({ length: quantos }, (_, i) => {
    const r = (k: string) => random(`${chave}-${i}-${k}`);
    const comp = L * (0.15 + 0.85 * r("c"));
    const x = (L - comp) * r("x");
    const yy = y + altura * r("y");
    const claro = r("cor") < 0.7;
    return (
      <rect
        key={i}
        x={x}
        y={yy}
        width={comp}
        height={2 + 6 * r("h")}
        fill={claro ? PALETA.salasOlivaLuz : PALETA.salasOlivaEscuro}
        opacity={forca * (0.25 + 0.6 * r("o"))}
      />
    );
  });

export const FitaAdiantando: React.FC<{
  semente: string;
  quadro: number;
  quadros: number;
  ponta: number;
}> = ({ semente, quadro, ponta }) => {
  const { fps } = useVideoConfig();
  const s = (k: string) => `${semente}-fita-${k}-${quadro}`;
  // duas faixas subindo (uma volta pela tela a cada ~1,1 s e ~1,7 s)
  const faixa = (periodo: number, fase: number) =>
    A * 1.2 - (((quadro / periodo + fase) % 1) * A * 1.4);
  const faixas = [
    { y: faixa(1.1 * fps, 0), h: 70 + 40 * ponta },
    { y: faixa(1.7 * fps, 0.45), h: 40 + 30 * ponta },
  ];
  // na ponta, uma faixa grossa extra em lugar aleatorio (o "rasgo")
  const rasgo =
    ponta > 0
      ? { y: A * random(s("rasgo-y")), h: 120 + 200 * ponta }
      : null;
  const pe = 80; // ruido de troca de cabeca
  const pisca = 0.03 + 0.04 * random(s("pisca")) + 0.12 * ponta;
  // simbolo: os dois triangulos, piscando devagar
  const simboloVisivel = Math.floor(quadro / (0.6 * fps)) % 4 !== 3;
  const tri = (x: number) =>
    `${x},0 ${x + 46},32 ${x},64`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${L} ${A}`}>
        <rect width={L} height={A} fill={PALETA.salasOlivaLuz} opacity={pisca} />
        {faixas.map((f, i) => (
          <g key={i}>
            <rect
              y={f.y}
              width={L}
              height={f.h}
              fill={PALETA.salasOlivaEscuro}
              opacity={0.12}
            />
            {riscos(s(`faixa${i}`), f.y, f.h, 26, 1)}
          </g>
        ))}
        {rasgo ? (
          <g>
            <rect
              y={rasgo.y}
              width={L}
              height={rasgo.h}
              fill={PALETA.salasOlivaEscuro}
              opacity={0.25 * ponta}
            />
            {riscos(s("rasgo"), rasgo.y, rasgo.h, 50, ponta)}
          </g>
        ) : null}
        <rect
          y={A - pe}
          width={L}
          height={pe}
          fill={PALETA.salasOlivaEscuro}
          opacity={0.45}
        />
        {riscos(s("pe"), A - pe, pe, 18, 0.9)}
        {simboloVisivel ? (
          <g transform="translate(84 150)">
            <g transform="translate(4 4)" opacity={0.6}>
              <polygon points={tri(0)} fill={PALETA.salasOlivaEscuro} />
              <polygon points={tri(46)} fill={PALETA.salasOlivaEscuro} />
            </g>
            <polygon points={tri(0)} fill={PALETA.salasOlivaLuz} />
            <polygon points={tri(46)} fill={PALETA.salasOlivaLuz} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
