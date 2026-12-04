import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Porta na parede da rua (casa do Teo, ep. 2). Batente a lapis, folha
// `papelSombra` com macaneta; aberta, mostra o vao escuro e a folha girada
// (dobradica na esquerda, fica estreita). So grafite: e mundo comum.

export type PortaStoryboard = {
  semente: string;
  /** Centro (x) e base (y) no palco; tamanho do vao em px. */
  x: number;
  baseY: number;
  largura: number;
  altura: number;
  /** Abre (0 -> 1) a partir de `em` em `segundos`; fecha depois do mesmo jeito. */
  abrir?: { em: number; segundos: number };
  fechar?: { em: number; segundos: number };
  traco: EstiloLinha;
};

/** Quanto a folha abriu (0 fechada, 1 aberta). */
const abertura = (p: PortaStoryboard, t: number) => {
  let a = 0;
  if (p.abrir && t >= p.abrir.em)
    a = suave(clamp01((t - p.abrir.em) / Math.max(1e-3, p.abrir.segundos)));
  if (p.fechar && t >= p.fechar.em)
    a *= 1 - suave(clamp01((t - p.fechar.em) / Math.max(1e-3, p.fechar.segundos)));
  return a;
};

export const Porta: React.FC<{ porta: PortaStoryboard }> = ({ porta: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = abertura(p, t);
  const x0 = p.x - p.largura / 2;
  const y0 = p.baseY - p.altura;
  // folha girando na dobradica (esquerda): a borda livre vem para perto da
  // dobradica e cresce um pouco (chega mais perto de quem olha)
  const ang = a * 0.45 * Math.PI;
  const livreX = x0 + p.largura * Math.cos(ang);
  const cresce = 16 * Math.sin(ang);
  const folha = `M ${x0} ${y0} L ${livreX} ${y0 - cresce} L ${livreX} ${p.baseY + cresce * 0.3} L ${x0} ${p.baseY} Z`;
  const macX = x0 + (livreX - x0) * 0.85;
  const macY = y0 + p.altura * 0.55;
  const linha = (d: string, chave: string, cor: string) => (
    <LinhaLapis key={chave} d={d} semente={`${p.semente}-${chave}`} estilo={p.traco} cor={cor} />
  );
  return (
    <g>
      {/* vao (so aparece com a folha aberta) */}
      <rect x={x0} y={y0} width={p.largura} height={p.altura} fill={PALETA.grafiteEscuro} />
      <path d={folha} fill={PALETA.papelSombra} />
      {linha(folha, "folha", PALETA.grafite)}
      {/* almofadas da folha (acompanham o giro) */}
      {[0.12, 0.55].map((f, k) => {
        const ya = y0 + p.altura * f;
        const yb = ya + p.altura * 0.33;
        const xa = x0 + (livreX - x0) * 0.18;
        const xb = x0 + (livreX - x0) * 0.82;
        return Math.abs(xb - xa) > 8
          ? linha(dRetangulo(xa, ya, xb - xa, yb - ya), `almofada-${k}`, PALETA.grafiteClaro)
          : null;
      })}
      <circle cx={macX} cy={macY} r={8} fill={PALETA.grafite} />
      {/* batente */}
      {linha(dRetangulo(x0 - 14, y0 - 14, p.largura + 28, p.altura + 14), "batente", PALETA.grafite)}
    </g>
  );
};
