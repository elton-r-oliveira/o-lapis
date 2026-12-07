import React from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../../estilo/paleta";

// Gotas de suor (cansaco): gotinhas em lagrima, contorno de grafite e miolo cor
// de papel, saindo da tempora para TRAS do movimento, em arco com gravidade,
// girando um pouco e sumindo (encolhem) em poucos quadros. A `intensidade`
// (0..1, chaves no tempo) controla quantas saem: 0 = nenhuma, 1 = o maximo
// (`porSegundo`). Tudo sai da semente: deterministico.
// Coordenadas: as da cabeca de quem sua (origem no centro dela, px do boneco).

export type SuorStoryboard = {
  semente: string;
  /** Intensidade 0..1 no tempo (segundos da cena), interpolada entre chaves. */
  intensidade: { em: number; valor: number }[];
  /** Gotas por segundo na intensidade 1. */
  porSegundo: number;
  /** Vida de cada gota (s). */
  vidaSegundos: { min: number; max: number };
  /** Raio da parte redonda da gota (px do boneco). */
  raioPx: { min: number; max: number };
  /** Velocidade inicial: para tras e para cima (px do boneco/s). */
  paraTrasPx: { min: number; max: number };
  paraCimaPx: { min: number; max: number };
  /** Gravidade (px do boneco/s^2). */
  gravidadePx: number;
  /** Giro (graus/s, sentido sorteado por gota). */
  giroGraus: { min: number; max: number };
  espessuraPx: number;
  /**
   * Somado ao relogio das gotas (s). Com a mesma semente e a duracao da cena
   * anterior, as gotas continuam as dela atraves do corte (o mesmo personagem
   * no mesmo lugar). As chaves de `intensidade` continuam em segundos DESTA cena.
   */
  relogioSegundos?: number;
};

/** Lagrima com a ponta para cima (origem no centro da parte redonda). */
const dGota = (r: number) =>
  `M 0 ${-2.3 * r} C ${0.5 * r} ${-1.4 * r} ${r} ${-0.7 * r} ${r} 0 ` +
  `A ${r} ${r} 0 0 1 ${-r} 0 C ${-r} ${-0.7 * r} ${-0.5 * r} ${-1.4 * r} 0 ${-2.3 * r} Z`;

const intensidadeEm = (s: SuorStoryboard, t: number) => {
  const k = s.intensidade;
  if (!k.length) return 0;
  if (k.length === 1) return k[0].valor;
  return interpolate(
    t,
    k.map((c) => c.em),
    k.map((c) => c.valor),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
};

export const Suor: React.FC<{
  suor: SuorStoryboard;
  /** Raio da cabeca (px do boneco). */
  raioCabeca: number;
  /** Lado para onde ele anda, no desenho (+1 direita, -1 esquerda): as gotas vao para o outro. */
  sentido: number;
  /** Rotacao acumulada da cabeca (graus): desfeita para a gravidade apontar para baixo. */
  rotacaoGraus: number;
}> = ({ suor: S, raioCabeca: R, sentido, rotacaoGraus }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = S.relogioSegundos ?? 0;
  const t = frame / fps + rel;
  if (S.porSegundo <= 0) return null;
  const dt = 1 / S.porSegundo;
  const vidaMax = S.vidaSegundos.max;
  const r = (i: number, k: string) => random(`${S.semente}-${k}-${i}`);
  const lerp = (a: { min: number; max: number }, u: number) =>
    a.min + (a.max - a.min) * u;
  const tras = -Math.sign(sentido || 1);
  const rad = (rotacaoGraus * Math.PI) / 180;

  const gotas: React.ReactNode[] = [];
  const i0 = Math.max(0, Math.floor((t - vidaMax) / dt) - 1);
  const i1 = Math.floor(t / dt);
  for (let i = i0; i <= i1; i++) {
    // um candidato por intervalo, num instante sorteado dentro dele
    const nasce = (i + r(i, "t") * 0.9) * dt;
    const idade = t - nasce;
    const vida = lerp(S.vidaSegundos, r(i, "vida"));
    if (idade < 0 || idade >= vida) continue;
    if (r(i, "sai") >= intensidadeEm(S, nasce - rel)) continue;
    // origem: tempora, do lado de tras da cabeca (desenho girado com a cabeca)
    const ang = ((-25 - 35 * r(i, "ang")) * Math.PI) / 180;
    const ox = tras * Math.cos(ang) * R * 0.95;
    const oy = Math.sin(ang) * R * 0.95;
    // trajetoria no quadro (gravidade para baixo de verdade)
    const vx = tras * lerp(S.paraTrasPx, r(i, "vx"));
    const vy = -lerp(S.paraCimaPx, r(i, "vy"));
    const px = vx * idade;
    const py = vy * idade + 0.5 * S.gravidadePx * idade * idade;
    // gira a partir da direcao do voo (a ponta para tras da trajetoria)
    const dir = (Math.atan2(-vx, vy) * 180) / Math.PI;
    const giro =
      (r(i, "gs") < 0.5 ? -1 : 1) * lerp(S.giroGraus, r(i, "g")) * idade;
    // nasce crescendo e some encolhendo
    const u = idade / vida;
    const esc = Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.4);
    const raio = lerp(S.raioPx, r(i, "r"));
    // ponto de origem no quadro: desfaz a rotacao da cabeca
    const qx = ox * Math.cos(rad) - oy * Math.sin(rad);
    const qy = ox * Math.sin(rad) + oy * Math.cos(rad);
    gotas.push(
      <g
        key={i}
        transform={`translate(${qx + px} ${qy + py}) rotate(${dir + giro}) scale(${esc})`}
      >
        <path
          d={dGota(raio)}
          fill={PALETA.papel}
          stroke={PALETA.grafite}
          strokeWidth={S.espessuraPx}
          strokeLinejoin="round"
        />
      </g>,
    );
  }
  if (!gotas.length) return null;
  return <g transform={`rotate(${-rotacaoGraus})`}>{gotas}</g>;
};
