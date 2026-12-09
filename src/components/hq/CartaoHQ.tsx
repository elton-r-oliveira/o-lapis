import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, suave } from "../../animacao/tempo";
import { CorPaleta, PALETA } from "../../estilo/paleta";
import { TextoTraco, totalLetras } from "./TextoTraco";

// Cartao de HQ com a fala do narrador (video de apresentacao): o mesmo
// visual do Recordatorio (caixa branca, borda grossa de grafite, sombra
// chapada deslocada, entrada deslizando com estalo, texto datilografado),
// mas o texto e o letreiro a mao em TRACOS (sem franja de cor).
// Instantes em segundos da cena; posicoes em px do quadro 16:9.

export type CartaoStoryboard = {
  semente: string;
  em: number;
  /** Ausente = fica ate o fim da cena. */
  ate?: number;
  /** Texto em caixa alta; "\n" quebra a linha. */
  texto: string;
  /** Centro e tamanho da caixa parada (px). */
  x: number;
  y: number;
  largura: number;
  altura: number;
  letraPx: number;
  /** Espessura do traco das letras (unidades do glifo, 16 = altura). */
  espessura?: number;
  entrelinha?: number;
  anguloGraus?: number;
  /** De onde entra: -1 esquerda, +1 direita, 0 = so o estalo. */
  entraDe: -1 | 0 | 1;
  entradaSegundos: number;
  /** Sai encolhendo em `saidaSegundos` antes de `ate`. */
  saidaSegundos?: number;
  /** Segundos por letra depois que a caixa assenta (0 = tudo de uma vez). */
  segundosPorLetra: number;
  bordaPx: number;
  sombraPx: number;
  /** Escala horizontal pose a pose (12 poses/s) no fim da entrada. */
  estalo: number[];
  fundo?: CorPaleta;
  corTexto?: CorPaleta;
};

const FORA_PX = 2200;

export const CartaoHQ: React.FC<{ cartao: CartaoStoryboard }> = ({ cartao: c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < c.em || (c.ate !== undefined && t >= c.ate)) return null;
  const d = t - c.em;
  const u = suave(clamp01(d / Math.max(1e-3, c.entradaSegundos)));
  const dx = c.entraDe * FORA_PX * (1 - u);
  const pe = Math.floor((d - c.entradaSegundos) * 12);
  const k = d < c.entradaSegundos ? (c.entraDe === 0 ? 0.3 + 0.7 * u : 1) : (c.estalo[pe] ?? 1);
  const sai =
    c.ate !== undefined && c.saidaSegundos
      ? suave(clamp01((t - (c.ate - c.saidaSegundos)) / c.saidaSegundos))
      : 0;
  const total = totalLetras(c.texto);
  const mostradas =
    d < c.entradaSegundos
      ? 0
      : c.segundosPorLetra > 0
        ? Math.min(total, Math.floor((d - c.entradaSegundos) / c.segundosPorLetra) + 1)
        : total;
  const giro = (random(`${c.semente}-giro`) - 0.5) * 2 + (c.anguloGraus ?? 0);
  const W = c.largura;
  const H = c.altura;
  return (
    <g
      transform={`translate(${c.x + dx} ${c.y}) rotate(${giro}) scale(${k * (1 - sai)} ${(2 - k) * (1 - sai)})`}
    >
      <rect x={-W / 2 + c.sombraPx} y={-H / 2 + c.sombraPx} width={W} height={H} fill={PALETA.grafiteEscuro} />
      <rect
        x={-W / 2}
        y={-H / 2}
        width={W}
        height={H}
        fill={PALETA[c.fundo ?? "branco"]}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={c.bordaPx}
      />
      <TextoTraco
        texto={c.texto}
        mostradas={mostradas}
        estilo={{
          letraPx: c.letraPx,
          espessura: c.espessura,
          entrelinha: c.entrelinha,
          cor: c.corTexto ?? "grafiteEscuro",
        }}
      />
    </g>
  );
};
