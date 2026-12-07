import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { FitaAdiantando } from "../components/efeitos/FitaAdiantando";
import type { AvancoRapidoStoryboard } from "../storyboard";
import { TempoDeslocado } from "./TempoDeslocado";

// Avanco rapido de fita: a cena por dentro ve o tempo do CONTEUDO (o mesmo do
// storyboard); por fora, o trecho [de, ate) passa `velocidade` vezes mais
// rapido e a cena fica mais curta na tela. Por cima, o efeito de fita VHS
// sendo adiantada (FitaAdiantando). Tudo funcao do quadro.

type Janela = { deF: number; ateF: number; v: number; quadrosNaTela: number };

const janela = (a: AvancoRapidoStoryboard, fps: number): Janela => {
  const deF = Math.round(a.de * fps);
  const ateF = Math.round(a.ate * fps);
  const v = Math.max(1, a.velocidade);
  return { deF, ateF, v, quadrosNaTela: Math.round((ateF - deF) / v) };
};

/** Quadro do conteudo para um quadro da tela (relativos ao inicio da cena). */
export const quadroDoConteudo = (
  quadroTela: number,
  a: AvancoRapidoStoryboard,
  fps: number,
): number => {
  const { deF, ateF, v, quadrosNaTela } = janela(a, fps);
  if (quadroTela < deF) return quadroTela;
  if (quadroTela < deF + quadrosNaTela)
    return deF + Math.round((quadroTela - deF) * v);
  return ateF + (quadroTela - deF - quadrosNaTela);
};

export const AvancoRapido: React.FC<{
  avanco?: AvancoRapidoStoryboard;
  semente: string;
  children: React.ReactNode;
}> = ({ avanco, semente, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!avanco) return <>{children}</>;
  const { deF, quadrosNaTela } = janela(avanco, fps);
  const conteudo = quadroDoConteudo(frame, avanco, fps);
  const dentro = frame - deF; // quadros desde o inicio do avanco
  const ativo = dentro >= 0 && dentro < quadrosNaTela;

  // a imagem "pula" um pouco a cada quadro (fita sem sincronia); nas pontas
  // (o botao apertado e solto) o pulo e maior
  // (aperto: 0,2 s; soltura: ~0,13 s)
  const aperto = 0.2 * fps;
  const soltura = 0.13 * fps;
  const ponta = ativo
    ? Math.max(
        0,
        1 - dentro / aperto,
        1 - (quadrosNaTela - 1 - dentro) / soltura,
      )
    : 0;
  const pulo = ativo ? 1 + 3 * ponta : 0;
  const dx = (random(`${semente}-ff-x-${frame}`) - 0.5) * 6 * pulo;
  const dy = (random(`${semente}-ff-y-${frame}`) - 0.5) * 10 * pulo;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={
          ativo
            ? { transform: `translate(${dx}px, ${dy}px) scale(1.03)` }
            : undefined
        }
      >
        <TempoDeslocado quadros={frame - conteudo}>{children}</TempoDeslocado>
      </AbsoluteFill>
      {ativo ? (
        <FitaAdiantando
          semente={semente}
          quadro={dentro}
          quadros={quadrosNaTela}
          ponta={ponta}
        />
      ) : null}
    </AbsoluteFill>
  );
};
