import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Ponto de interrogacao de duvida (ou "!" de ideia, `sinal`), acima da cabeca de um personagem.
// E do MUNDO de grafite: traco a lapis parado (sem fervura) e sem cor viva.
// Surge com um estalo (mola com overshoot + esticar/achatar com pivo na base),
// balanca amortecido e some encolhendo. Tudo e funcao do frame.

export type InterrogacaoStoryboard = {
  semente: string;
  /** Instante em que comeca a surgir (segundos da cena; no JSON, ref. a palavra). */
  em: number;
  /** Quanto tempo fica na tela, do surgir ao inicio do sumico (s). */
  duracaoSegundos: number;
  /** Duracao do sumico (encolhe ate sumir), em s. */
  sumirSegundos: number;
  /** Base do "?" (ponto de baixo), em coordenadas do palco. */
  x: number;
  y: number;
  /** 1 = cerca de 150 px de altura no palco. */
  escala: number;
  /** Inclinacao de repouso (graus, positivo = horario). */
  inclinacaoGraus: number;
  /** Mola da escala ao surgir (com overshoot = pouco amortecida). */
  mola: { damping: number; stiffness: number; mass: number };
  /** Estalo de esticar/achatar ao surgir. */
  esticar: { intensidade: number; frequencia: number; amortecimento: number };
  /** Balanco amortecido em torno da base. */
  balanco: { graus: number; frequencia: number; amortecimento: number };
  traco: EstiloLinha;
  /** "!" = ideia (haste reta + ponto). Padrao: "?". */
  sinal?: "?" | "!";
};

// Gancho e haste (base em 0,0; y para cima e negativo) e o ponto.
const GANCHO =
  "M -38 -120 C -40 -160 40 -164 40 -118 C 40 -88 4 -84 2 -54 L 2 -42";
const PONTO = { x: 2, y: -10, r: 10 };
// "!": haste um pouco afinando para baixo (base em 0,0)
const HASTE = "M -2 -150 L 2 -44";

export const Interrogacao: React.FC<{
  interrogacao: InterrogacaoStoryboard;
}> = ({ interrogacao: q }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const d = t - q.em;
  const fimT = q.duracaoSegundos + q.sumirSegundos;
  if (d < 0 || d > fimT) return null;

  // surgir: mola com overshoot; sumir: encolhe suave
  const surge = spring({ frame: d * fps, fps, config: q.mola });
  const some =
    1 -
    suave(clamp01((d - q.duracaoSegundos) / Math.max(0.01, q.sumirSegundos)));
  const escala = q.escala * surge * some;
  if (escala <= 0.001) return null;
  const [sx, sy] = escalaDeformacao(
    pulsoElastico(
      d,
      q.esticar.intensidade,
      q.esticar.frequencia,
      q.esticar.amortecimento,
    ),
  );
  const giro =
    q.inclinacaoGraus +
    q.balanco.graus *
      Math.exp(-q.balanco.amortecimento * d) *
      Math.sin(2 * Math.PI * q.balanco.frequencia * d);

  return (
    <g
      transform={`translate(${q.x} ${q.y}) rotate(${giro}) scale(${escala * sx} ${escala * sy})`}
    >
      <LinhaLapis
        d={q.sinal === "!" ? HASTE : GANCHO}
        semente={q.semente}
        estilo={q.traco}
        cor={PALETA.grafiteEscuro}
      />
      <circle
        cx={PONTO.x}
        cy={PONTO.y}
        r={PONTO.r}
        fill={PALETA.grafiteEscuro}
      />
    </g>
  );
};
