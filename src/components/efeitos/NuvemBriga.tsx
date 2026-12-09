import React from "react";
import { random } from "remotion";
import { noise2D } from "@remotion/noise";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// Nuvem de poeira de briga de cartoon (ep. 7, a borracha apagando a
// passagem muito rapido). Bolotas `branco`/`papelSombra` com contorno
// `grafite` num anel em volta de um ponto (a borda do que esta sendo
// apagado), borbulhando com `noise2D`; farelos voando para fora; linhas de
// velocidade; e os bracos-fantasma: varios bracos (manga + mao + borracha
// riscada) em posicoes sorteadas a cada poucos quadros, o borrao do braco
// que esfrega rapido demais. Entra estufando e, no fim, se dissipa (as
// bolotas encolhem e somem). Efeito grafico de HQ: nada de `magico`.
// Tudo e funcao do tempo (aleatorio so com semente e noise).

type Pt = { x: number; y: number };

export type NuvemStoryboard = {
  semente: string;
  em: number;
  /** A partir daqui se dissipa, em `saidaSegundos`. */
  ate: number;
  entradaSegundos: number;
  saidaSegundos: number;
  /** Centro e raios do anel (palco, px): as bolotas ficam em volta dele. */
  x: number;
  y: number;
  raioX: number;
  raioY: number;
  bolotas: { quantas: number; raioPx: [number, number]; ferveRapidez: number; ferveAmplitude: number };
  farelos: { porSegundo: number; vidaSegundos: number; velocidadePx: [number, number]; tamanhoPx: [number, number] };
  linhas: { quantas: number; comprimentoPx: [number, number]; quadrosPorTroca: number };
  /** Bracos-fantasma: do ombro ate pontos do anel; troca a cada `quadrosPorTroca`. */
  bracos?: { ombro: Pt; quantos: number; larguraPx: number; maoRaioPx: number; quadrosPorTroca: number };
};

/**
 * `parte`: "tras" = so os bracos-fantasma e as linhas de velocidade (desenhe
 * ATRAS do personagem, para o rastro nunca passar pelo rosto); "frente" = as
 * bolotas e os farelos; "tudo" (padrao) = as duas.
 */
export const NuvemBriga: React.FC<{
  nuvem: NuvemStoryboard;
  t: number;
  fps: number;
  parte?: "tudo" | "tras" | "frente";
}> = ({ nuvem: n, t, fps, parte = "tudo" }) => {
  if (t < n.em || t > n.ate + n.saidaSegundos) return null;
  const entra = suave(clamp01((t - n.em) / Math.max(1e-3, n.entradaSegundos)));
  const sai = suave(clamp01((t - n.ate) / Math.max(1e-3, n.saidaSegundos)));
  const forca = entra * (1 - sai);
  const quadro = Math.round(t * fps);
  const B = n.bolotas;
  const bolotas = Array.from({ length: B.quantas }, (_, i) => {
    const r = (k: string) => random(`${n.semente}-b${i}-${k}`);
    const a = (i / B.quantas) * Math.PI * 2 + r("a") * 0.5;
    const fx = noise2D(`${n.semente}-fx`, i * 0.37, t * B.ferveRapidez);
    const fy = noise2D(`${n.semente}-fy`, i * 0.37, t * B.ferveRapidez);
    const fr = noise2D(`${n.semente}-fr`, i * 0.53, t * B.ferveRapidez * 1.3);
    const dentro = 0.7 + 0.4 * r("d");

    const x = n.x + Math.cos(a) * n.raioX * dentro + fx * B.ferveAmplitude;
    const y = n.y + Math.sin(a) * n.raioY * dentro + fy * B.ferveAmplitude;
    // cada bolota some numa hora sorteada na saida (a nuvem se desfaz aos pedacos)
    const vez = clamp01((sai - r("s") * 0.6) / 0.4);
    const raio = lerp(B.raioPx[0], B.raioPx[1], r("r")) * (1 + 0.18 * fr) * entra * (1 - vez);
    return { x, y, raio, cor: r("c") < 0.6 ? PALETA.branco : PALETA.papelSombra };
  }).filter((b) => b.raio > 1);
  // farelos: saem do anel para fora e somem
  const F = n.farelos;
  const nF = Math.max(1, Math.round((n.ate - n.em) * F.porSegundo));
  const farelos: React.ReactNode[] = [];
  for (let i = 0; i < nF; i++) {
    const r = (k: string) => random(`${n.semente}-f${i}-${k}`);
    const t0 = n.em + ((i + r("t")) / nF) * (n.ate - n.em);
    const dt = t - t0;
    if (dt < 0 || dt > F.vidaSegundos) continue;
    const a = r("a") * Math.PI * 2;
    const v = lerp(F.velocidadePx[0], F.velocidadePx[1], r("v"));
    const x = n.x + Math.cos(a) * (n.raioX + v * dt);
    const y = n.y + Math.sin(a) * (n.raioY + v * dt * 0.8) + 600 * dt * dt;
    const tam = lerp(F.tamanhoPx[0], F.tamanhoPx[1], r("s"));
    farelos.push(
      <rect
        key={i}
        x={x - tam / 2}
        y={y - tam / 2}
        width={tam}
        height={tam * 0.7}
        rx={tam * 0.25}
        transform={`rotate(${(r("g") * 360 + dt * 500).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
        fill={r("c") < 0.5 ? PALETA.branco : PALETA.papelSombra}
        stroke={PALETA.grafite}
        strokeWidth={2}
        opacity={1 - clamp01((dt / F.vidaSegundos - 0.75) / 0.25)}
      />,
    );
  }
  // linhas de velocidade em volta, trocando a cada poucos quadros
  const Ln = n.linhas;
  const fase = Math.floor(quadro / Math.max(1, Ln.quadrosPorTroca));
  const linhas =
    forca > 0.2
      ? Array.from({ length: Ln.quantas }, (_, i) => {
          const r = (k: string) => random(`${n.semente}-l${i}-${fase}-${k}`);
          const a = r("a") * Math.PI * 2;
          const c = lerp(Ln.comprimentoPx[0], Ln.comprimentoPx[1], r("c"));
          const r0 = 1.25 + 0.25 * r("r");
          const p0 = { x: n.x + Math.cos(a) * n.raioX * r0, y: n.y + Math.sin(a) * n.raioY * r0 };
          const p1 = { x: p0.x + Math.cos(a) * c, y: p0.y + Math.sin(a) * c * 0.8 };
          return (
            <path
              key={i}
              d={`M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`}
              stroke={PALETA.grafiteEscuro}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={forca}
            />
          );
        })
      : null;
  // os bracos-fantasma (o borrao do braco esfregando)
  const Br = n.bracos;
  const faseB = Br ? Math.floor(quadro / Math.max(1, Br.quadrosPorTroca)) : 0;
  const bracos =
    Br && forca > 0.3 && sai === 0
      ? Array.from({ length: Br.quantos }, (_, i) => {
          const r = (k: string) => random(`${n.semente}-br${i}-${faseB}-${k}`);
          const a = r("a") * Math.PI * 2;
          const m = { x: n.x + Math.cos(a) * n.raioX, y: n.y + Math.sin(a) * n.raioY };
          const op = 0.35 + 0.4 * r("o");
          return (
            <g key={i} opacity={op}>
              <path
                d={`M ${Br.ombro.x} ${Br.ombro.y} L ${m.x.toFixed(1)} ${m.y.toFixed(1)}`}
                stroke={PALETA.grafite}
                strokeWidth={Br.larguraPx}
                strokeLinecap="round"
              />
              <circle cx={m.x} cy={m.y} r={Br.maoRaioPx} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={4} />
            </g>
          );
        })
      : null;
  const tras = parte !== "frente";
  const frente = parte !== "tras";
  if (!frente)
    return (
      <g>
        {bracos}
        {linhas}
      </g>
    );
  return (
    <g>
      {tras ? bracos : null}
      {tras ? linhas : null}

      {/* a nuvem: os contornos de todas as bolotas por baixo, os recheios por cima (uma forma so) */}
      {bolotas.map((b, i) => (
        <circle key={`c${i}`} cx={b.x} cy={b.y} r={b.raio + 6} fill={PALETA.grafite} />
      ))}
      {bolotas.map((b, i) => (
        <circle key={`f${i}`} cx={b.x} cy={b.y} r={b.raio} fill={b.cor} />
      ))}
      {farelos}
    </g>
  );
};
