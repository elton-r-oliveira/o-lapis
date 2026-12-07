import React from "react";
import { random } from "remotion";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Cadeira simples do mundo real (ep. 5: o Teo trava a porta com ela). Vista de
// lado, a lapis: duas pernas, assento, encosto (as pernas de tras um pouco mais
// claras, para dar volume). Mundo comum: grafite e papel, nao treme sozinha.
//
// Tudo vem do storyboard:
//  - `x`, `y`: pe de TRAS (o do encosto) no chao, parado; a cadeira gira em
//    volta dele (inclinar = tombar para tras, o encosto vai para a esquerda);
//  - `segue`: entre `de` e `ate` anda junto com quem empurra (a cena da o
//    deslocamento do corpo dele, so em x: a cadeira arrasta no chao);
//  - `chaves`: inclinacoes (e deslocamentos) por tempo, cada uma em `segundos`;
//  - `treme`: repassa o tremor da porta em que esta encaixada (px e graus);
//  - `quebra`: se despedaca em `em`; as pecas voam, caem e ficam no chao.

export type CadeiraStoryboard = {
  semente: string;
  x: number;
  y: number;
  escala: number;
  traco: EstiloLinha;
  /** Arrastada por quem empurra: entre `de` e `ate` anda o mesmo que o corpo dele (a cena da o deslocamento). */
  segue?: { de: number; ate: number };
  chaves?: { em: number; segundos: number; giroGraus?: number; dx?: number }[];
  /** Quanto do tremor da porta passa para a cadeira (fracao) e quantos graus por px de tremor. */
  treme?: { fator: number; grausPorPx: number };
  quebra?: {
    em: number;
    /** Velocidade das pecas (px/s, min..max) para o lado `sentido`, subida inicial (px/s) e gravidade (px/s2). */
    velocidade: [number, number];
    sentido: 1 | -1;
    subida: [number, number];
    gravidade: number;
    giroGrausPorSegundo: number;
    /** Onde as pecas param: y do chao (min..max, palco). */
    chaoY: [number, number];
    /** Tempo para a peca deitar no chao depois de cair (s). */
    deitaSegundos: number;
  };
};

/**
 * Pecas da cadeira em px locais (origem no pe de tras, y para cima negativo).
 * Cada peca e uma lista de tracos (um path por traco); `fill` pinta o primeiro.
 * Quebrada, o encosto sai junto com a perna de tras (le como pedaco de cadeira).
 */
type Peca = { ds: string[]; centro: { x: number; y: number }; eixoGraus: number; cor: string; fill?: boolean };
const PECAS: Peca[] = [
  // pernas do outro lado, um pouco para a direita e para cima
  { ds: ["M 20 -12 L 20 -190"], centro: { x: 20, y: -100 }, eixoGraus: 90, cor: PALETA.grafite },
  { ds: ["M 198 -12 L 198 -190"], centro: { x: 198, y: -100 }, eixoGraus: 90, cor: PALETA.grafite },
  // encosto (a tabua) com a perna de tras do lado de ca
  {
    ds: ["M 0 -190 L -12 -460 L 12 -460 L 22 -250 L 4 -250", "M 0 0 L 0 -190"],
    centro: { x: 2, y: -240 },
    eixoGraus: 92,
    cor: PALETA.grafiteEscuro,
    fill: true,
  },
  // assento (tabua grossa)
  { ds: ["M -8 -204 L 200 -204 L 200 -182 L -8 -182 Z"], centro: { x: 96, y: -193 }, eixoGraus: 0, cor: PALETA.grafiteEscuro, fill: true },
  // perna da frente do lado de ca
  { ds: ["M 180 0 L 180 -182"], centro: { x: 180, y: -91 }, eixoGraus: 90, cor: PALETA.grafiteEscuro },
];

/** Deslocamento e giro pelas chaves (cada chave parte de onde a anterior parou). */
const pelasChaves = (c: CadeiraStoryboard, t: number) => {
  let giro = 0;
  let dx = 0;
  for (const k of c.chaves ?? []) {
    if (t < k.em) break;
    const u = suave(Math.min(1, (t - k.em) / Math.max(1e-3, k.segundos)));
    if (k.giroGraus !== undefined) giro += (k.giroGraus - giro) * u;
    if (k.dx !== undefined) dx += (k.dx - dx) * u;
  }
  return { giro, dx };
};

/** Transform (pe de tras no palco + giro) no instante t, sem a quebra. */
export const poseCadeira = (c: CadeiraStoryboard, t: number, dxMao: number, tremorPx: number) => {
  const k = pelasChaves(c, t);
  const tr = c.treme ? tremorPx * c.treme.fator : 0;
  const giro = k.giro + (c.treme ? tremorPx * c.treme.grausPorPx : 0);
  return { x: c.x + dxMao + k.dx + tr, y: c.y, giro };
};

const aplica = (p: { x: number; y: number; giro: number }, escala: number, q: { x: number; y: number }) => {
  const r = (p.giro * Math.PI) / 180;
  const x = q.x * escala;
  const y = q.y * escala;
  return { x: p.x + x * Math.cos(r) - y * Math.sin(r), y: p.y + x * Math.sin(r) + y * Math.cos(r) };
};

export const Cadeira: React.FC<{
  cadeira: CadeiraStoryboard;
  t: number;
  /** Deslocamento em x de quem arrasta desde `segue.de` (a cena calcula). */
  dxMao: number;
  /** O mesmo deslocamento no instante da quebra (para a pose de quando quebrou). */
  dxMaoQuebra: number;
  /** Tremor da porta agora (px). */
  tremorPx: number;
}> = ({ cadeira: c, t, dxMao, dxMaoQuebra, tremorPx }) => {
  const s = c.escala;
  const desenha = (p: Peca, i: number) => (
    <g key={i}>
      {p.fill ? <path d={p.ds[0]} fill={PALETA.papelSombra} /> : null}
      {p.ds.map((d, j) => (
        <LinhaLapis key={j} d={d} semente={`${c.semente}-peca-${i}-${j}`} estilo={c.traco} cor={p.cor} />
      ))}
    </g>
  );
  const q = c.quebra;
  if (!q || t < q.em) {
    const p = poseCadeira(c, t, dxMao, tremorPx);
    return <g transform={`translate(${p.x} ${p.y}) rotate(${p.giro}) scale(${s})`}>{PECAS.map(desenha)}</g>;
  }
  // despedacada: cada peca sai de onde estava, voa em arco e fica deitada no chao
  const p0 = poseCadeira(c, q.em, dxMaoQuebra, 0);
  const dt = t - q.em;
  return (
    <g>
      {PECAS.map((peca, i) => {
        const r = (k: string) => random(`${c.semente}-quebra-${i}-${k}`);
        const ini = aplica(p0, s, peca.centro);
        const vx = q.sentido * (q.velocidade[0] + r("v") * (q.velocidade[1] - q.velocidade[0]));
        const vy = -(q.subida[0] + r("s") * (q.subida[1] - q.subida[0]));
        const yChao = q.chaoY[0] + r("c") * (q.chaoY[1] - q.chaoY[0]);
        const w = (r("g") - 0.5) * 2 * q.giroGrausPorSegundo;
        // instante em que toca o chao: y0 + vy t + g t^2 / 2 = yChao
        const a = q.gravidade / 2;
        const b = vy;
        const cc = ini.y - yChao;
        const disc = b * b - 4 * a * cc;
        const tChao = disc > 0 ? (-b + Math.sqrt(disc)) / (2 * a) : 0;
        const tv = Math.min(dt, tChao);
        const x = ini.x + vx * tv;
        const y = ini.y + vy * tv + a * tv * tv;
        let giro = p0.giro + w * tv;
        if (dt > tChao) {
          // deita: o eixo da peca vai para a horizontal mais proxima
          const eixo = peca.eixoGraus + giro;
          const alvo = Math.round(eixo / 180) * 180;
          giro += (alvo - eixo) * suave(Math.min(1, (dt - tChao) / Math.max(1e-3, q.deitaSegundos)));
        }
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${giro}) scale(${s}) translate(${-peca.centro.x} ${-peca.centro.y})`}
          >
            {desenha(peca, i)}
          </g>
        );
      })}
    </g>
  );
};
