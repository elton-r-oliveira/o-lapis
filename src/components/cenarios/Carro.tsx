import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Carro passando na rua (mundo de grafite, chapado, contorno a lapis parado).
// Visto de lado, desenhado de frente para a direita; vira com o sentido.
// Com escala 1 tem 450 x 160 px; em escala com o Teo (1.2) use ~4.
// Fica no asfalto, na frente da calcada: pode passar na frente das pernas do Teo.

export type CarroStoryboard = {
  semente: string;
  inicio: number;
  fim: number;
  /** x do palco (centro do carro) no inicio e no fim; o sentido sai daqui. */
  deX: number;
  paraX: number;
  /** Chao (base das rodas), palco. */
  y: number;
  escala: number;
  /** Sobe e desce da suspensao (px do carro) e quantas vezes por segundo. */
  balancoPx: number;
  balancosPorSegundo: number;
  traco: EstiloLinha;
};

const CARROCERIA =
  "M -220 -30 L -225 -92 Q -222 -112 -198 -112 L 180 -112 Q 220 -108 225 -78 L 225 -30 Z";
const CABINE = "M -150 -110 L -108 -160 L 92 -160 L 142 -110 Z";
const JANELAS = [
  "M -134 -116 L -102 -150 L -14 -150 L -14 -116 Z",
  "M -2 -116 L -2 -150 L 84 -150 L 120 -116 Z",
];
const PORTA = "M -8 -112 L -8 -36";
const RODAS = [-140, 140];
const RAIO_RODA = 32;
// contorno mais escuro que o asfalto (grafite), senao a borda de baixo some
const CONTORNO = PALETA.grafiteEscuro;

export const Carro: React.FC<{ carro: CarroStoryboard }> = ({ carro: c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < c.inicio || t > c.fim) return null;
  const u = clamp01((t - c.inicio) / Math.max(0.01, c.fim - c.inicio));
  const x = lerp(c.deX, c.paraX, u);
  const sentido = Math.sign(c.paraX - c.deX) || 1;
  // roda gira pela distancia andada (px do carro)
  const andou = Math.abs(x - c.deX) / c.escala;
  const giro = (andou / RAIO_RODA) * (180 / Math.PI);
  const sobe = Math.sin(2 * Math.PI * c.balancosPorSegundo * (t - c.inicio)) * c.balancoPx;
  const linha = (d: string, chave: string, cor: string) => (
    <LinhaLapis key={chave} d={d} semente={`${c.semente}-${chave}`} estilo={c.traco} cor={cor} />
  );
  return (
    <g transform={`translate(${x} ${c.y}) scale(${c.escala * sentido} ${c.escala})`}>
      <g transform={`translate(0 ${-sobe})`}>
        <path d={CABINE} fill={PALETA.grafiteClaro} />
        <path d={CARROCERIA} fill={PALETA.grafiteClaro} />
        {JANELAS.map((d, k) => (
          // vidro escuro: em papel pareceria um recorte mostrando o fundo
          <path key={k} d={d} fill={PALETA.grafite} />
        ))}
        {/* farol na frente */}
        <rect x={210} y={-96} width={14} height={12} rx={3} fill={PALETA.papel} />
        {linha(CABINE, "cabine", CONTORNO)}
        {linha(CARROCERIA, "carroceria", CONTORNO)}
        {linha(PORTA, "porta", CONTORNO)}
        {JANELAS.map((d, k) => linha(d, `janela-${k}`, CONTORNO))}
      </g>
      {RODAS.map((rx, k) => (
        <g key={k} transform={`translate(${rx} -30) rotate(${giro})`}>
          <circle r={RAIO_RODA} fill={PALETA.grafiteEscuro} />
          <circle r={13} fill={PALETA.grafiteClaro} />
          <path d="M -13 0 L 13 0" stroke={PALETA.grafite} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};
