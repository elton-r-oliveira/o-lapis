import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { Desenho, DesenhoDados, DesenhoStoryboard } from "../traco/Desenho";
import { TextoTraco, totalLetras } from "./TextoTraco";

// Botao desenhado a lapis (fim do video de apresentacao): o lapis risca o
// contorno arredondado e o triangulo de "play" (o traco da serie, em grafite,
// sem vida: nao e magico), depois o texto ("ASSISTA NOS SHORTS") e escrito
// letra por letra no letreiro a mao. `pulsos`: um estalo de esticar/achatar.

export type BotaoStoryboard = {
  /** Origem (centro do botao), escala, risco, traco e lapis: o Desenho da serie. */
  desenho: DesenhoStoryboard;
  largura: number;
  altura: number;
  raio: number;
  texto: string;
  letraPx: number;
  /** Centro do texto relativo ao centro do botao (px do desenho). */
  textoDx: number;
  textoEm: number;
  segundosPorLetra: number;
  /** Triangulo de play a esquerda (centro relativo, px do desenho) e tamanho. */
  play: { x: number; tamanho: number };
  pulsos: { em: number; intensidade: number; frequencia: number; amortecimento: number }[];
  /** Some (corte) neste instante. */
  ate?: number;
};

/** Retangulo arredondado comecando no alto a esquerda, no sentido horario (um traco). */
const dCaixa = (w: number, h: number, r: number) => {
  const x = -w / 2;
  const y = -h / 2;
  return (
    `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} ` +
    `Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} ` +
    `L ${x} ${y + r} Q ${x} ${y} ${x + r + 6} ${y - 2}`
  );
};

export const BotaoLapis: React.FC<{ botao: BotaoStoryboard }> = ({ botao: b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dados: DesenhoDados = useMemo(() => {
    const s = b.play.tamanho;
    const px = b.play.x;
    return {
      tracos: [
        { d: dCaixa(b.largura, b.altura, b.raio) },
        { d: `M ${px - s * 0.4} ${-s * 0.55} L ${px + s * 0.55} 0 L ${px - s * 0.4} ${s * 0.55} L ${px - s * 0.4} ${-s * 0.5}` },
      ],
      centroCor: { x: 0, y: 0 },
      pivoEstalo: { x: 0, y: 0 },
      raioCor: Math.max(b.largura, b.altura),
    };
  }, [b.largura, b.altura, b.raio, b.play.tamanho, b.play.x]);
  if (t < b.desenho.risco.inicio - (b.desenho.lapis?.entradaSegundos ?? 0)) return null;
  if (b.ate !== undefined && t >= b.ate) return null;
  const def = b.pulsos.reduce(
    (s, p) => s + pulsoElastico(t - p.em, p.intensidade, p.frequencia, p.amortecimento),
    0,
  );
  const [sx, sy] = escalaDeformacao(def);
  const total = totalLetras(b.texto);
  const mostradas =
    t < b.textoEm ? 0 : Math.min(total, Math.floor((t - b.textoEm) / Math.max(1e-3, b.segundosPorLetra)) + 1);
  const { x, y, escala } = b.desenho;
  return (
    <g transform={`translate(${x} ${y}) scale(${sy} ${sx}) translate(${-x} ${-y})`}>
      <Desenho dados={dados} desenho={b.desenho} />
      <g transform={`translate(${x + b.textoDx * escala} ${y}) scale(${escala})`}>
        <TextoTraco texto={b.texto} mostradas={mostradas} estilo={{ letraPx: b.letraPx, espessura: 3 }} />
      </g>
    </g>
  );
};
