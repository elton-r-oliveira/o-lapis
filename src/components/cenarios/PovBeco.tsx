import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { Boneco, BonecoStoryboard } from "../boneco/Boneco";
import { LinhaLapis } from "../traco/LinhaLapis";
import type { Pt } from "../traco/geometria";
import type { BecoStoryboard } from "./Beco";

// Plano em PRIMEIRA PESSOA de um perseguidor (ep. 3, cena 1): a camera e o
// olho dele. O beco visto no sentido do comprimento (parede do fundo de
// frente, as duas paredes de tijolo fugindo para o ponto de fuga, o chao), o
// Teo encolhido no canto, de frente, e os DOIS BRACOS do perseguidor entrando
// pelos cantos de baixo do quadro (mangas do sobretudo, maos sem rosto em
// grafite, dedos abertos) indo pegar o Teo. Tudo em coordenadas da TELA
// (1080 x 1920), fora da camera da cena; cobre o quadro inteiro.

export type ChaveAlcance = { em: number; alcance: number; segundos: number };

export type MaoPov = {
  /** Ombro (fora do quadro), punho com alcance 0 e com alcance 1 (px da tela). */
  ombro: Pt;
  punhoDe: Pt;
  punhoPara: Pt;
  /** Inclinacao da mao (graus; 0 = dedos para cima) com alcance 0 e 1. */
  anguloDe: number;
  anguloPara: number;
  /** Escala da mao com alcance 0 e 1 (indo para longe da camera, diminui). */
  escalaDe: number;
  escalaPara: number;
  /** true = mao direita (polegar do lado de dentro, a esquerda). */
  direita?: boolean;
};

export type PovStoryboard = {
  /** Janela do plano (segundos da cena). */
  de: number;
  ate: number;
  semente: string;
  /** Ponto de fuga e a parede do fundo (retangulo de frente), px da tela. */
  fuga: Pt;
  fundo: { esquerda: number; direita: number; chaoY: number };
  tijolo: { larguraPx: number; alturaPx: number };
  /** O Teo no fundo (coordenadas da tela). */
  teo: BonecoStoryboard;
  maos: MaoPov[];
  /** Alcance dos bracos no tempo (0 = rente ao corpo, 1 = quase pegando). */
  alcance: ChaveAlcance[];
  /** Balanco do passo (px) e duracao de um passo (s). */
  passo: { amplitudePx: number; segundos: number };
};

/** Valor das chaves de alcance em t (cada chave vai ao novo valor em `segundos`). */
const alcanceEm = (chaves: ChaveAlcance[], t: number) => {
  let v = 0;
  for (const c of chaves) {
    if (t < c.em) break;
    v += (c.alcance - v) * suave((t - c.em) / Math.max(1e-3, c.segundos));
  }
  return v;
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpPt = (a: Pt, b: Pt, u: number): Pt => ({
  x: lerp(a.x, b.x, u),
  y: lerp(a.y, b.y, u),
});

/** Dedo/polegar: capsula da base (0,0) para cima, girada `graus`. */
const Dedo: React.FC<{
  base: Pt;
  graus: number;
  comprimento: number;
  largura: number;
}> = ({ base, graus, comprimento, largura }) => (
  <rect
    x={-largura / 2}
    y={-comprimento}
    width={largura}
    height={comprimento + largura / 2}
    rx={largura / 2}
    transform={`translate(${base.x} ${base.y}) rotate(${graus})`}
    fill={PALETA.grafite}
  />
);

/** Mao aberta vista por tras (dedos para cima), punho em (0, 60). */
const Mao: React.FC<{ abrir: number; direita: boolean }> = ({
  abrir,
  direita,
}) => {
  const lado = direita ? -1 : 1;
  const dedos = [
    { x: -50, c: 92 },
    { x: -17, c: 112 },
    { x: 17, c: 108 },
    { x: 50, c: 88 },
  ];
  return (
    <g transform={`scale(${lado} 1)`}>
      {dedos.map((d, i) => (
        <Dedo
          key={i}
          base={{ x: d.x, y: -40 }}
          graus={(-21 + i * 14) * abrir}
          comprimento={d.c * (0.86 + 0.14 * abrir)}
          largura={34}
        />
      ))}
      {/* polegar, do lado de dentro */}
      <Dedo
        base={{ x: 56, y: 14 }}
        graus={40 + 22 * abrir}
        comprimento={82}
        largura={38}
      />
      <rect x={-72} y={-62} width={144} height={128} rx={46} fill={PALETA.grafite} />
    </g>
  );
};

export const PovBeco: React.FC<{ pov: PovStoryboard; beco: BecoStoryboard }> = ({
  pov: p,
  beco,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < p.de || t >= p.ate) return null;

  const F = p.fuga;
  const { esquerda: xE, direita: xD, chaoY } = p.fundo;
  const topo = -300;
  // ponto da aresta (x da parede do fundo, y) levado para perto da camera:
  // s = 1 na parede do fundo, cresce vindo para a camera
  const perto = (x: number, y: number, s: number): Pt => ({
    x: F.x + (x - F.x) * s,
    y: F.y + (y - F.y) * s,
  });
  const S = 3.2;
  const linha = (d: string, chave: string, cor: string, leve = false) => (
    <LinhaLapis
      key={chave}
      d={d}
      semente={`${p.semente}-${chave}`}
      estilo={leve ? beco.tracoTijolo : beco.traco}
      cor={cor}
    />
  );
  const poly = (pts: Pt[]) => pts.map((q) => `${q.x},${q.y}`).join(" ");

  // ---- tijolos ----
  const H = p.tijolo.alturaPx;
  const W = p.tijolo.larguraPx;
  const tijolos: React.ReactNode[] = [];
  const fileiras = Math.ceil((chaoY - topo) / H);
  for (let f = 0; f < fileiras; f++) {
    const y = chaoY - (f + 1) * H;
    // parede do fundo (de frente)
    tijolos.push(linha(`M ${xE} ${y} L ${xD} ${y}`, `fu-${f}`, PALETA.grafite, true));
    const recuo = f % 2 ? W / 2 : 0;
    for (let x = xE + recuo + W; x < xD - 8; x += W) {
      if (random(`${p.semente}-fj-${f}-${x}`) < 0.25) continue;
      tijolos.push(
        linha(`M ${x} ${y + 3} L ${x} ${y + H - 3}`, `fj-${f}-${x}`, PALETA.grafite, true),
      );
    }
    // paredes dos lados: as fileiras fogem para o ponto de fuga
    for (const [lado, x] of [
      ["e", xE],
      ["d", xD],
    ] as const) {
      const a = perto(x, y, 1);
      const b = perto(x, y, S);
      tijolos.push(
        linha(`M ${a.x} ${a.y} L ${b.x} ${b.y}`, `${lado}-${f}`, PALETA.grafiteClaro, true),
      );
      // juntas: cada vez mais espacadas perto da camera
      [1.18, 1.42, 1.75, 2.2, 2.85].forEach((s, i) => {
        if ((f + i) % 2) return;
        const q0 = perto(x, y, s);
        const q1 = perto(x, y + H, s);
        tijolos.push(
          linha(
            `M ${q0.x} ${q0.y + 3} L ${q1.x} ${q1.y - 3}`,
            `${lado}j-${f}-${i}`,
            PALETA.grafiteClaro,
            true,
          ),
        );
      });
    }
  }
  // juntas do chao, fugindo para o ponto de fuga
  const juntasChao: React.ReactNode[] = [];
  for (let i = 0; i <= 5; i++) {
    const x = lerp(xE, xD, i / 5);
    const b = perto(x, chaoY, S);
    juntasChao.push(linha(`M ${x} ${chaoY} L ${b.x} ${b.y}`, `ch-${i}`, PALETA.grafiteClaro));
  }

  // ---- bracos: balanco do passo + alcance ----
  const r = alcanceEm(p.alcance, t);
  const fase = (2 * Math.PI * (t - p.de)) / Math.max(0.1, p.passo.segundos);
  const bracos = p.maos.map((m, i) => {
    const sobe = Math.sin(fase + i * Math.PI) * p.passo.amplitudePx;
    const w = lerpPt(m.punhoDe, m.punhoPara, r);
    const punho = { x: w.x, y: w.y + sobe };
    const ang = lerp(m.anguloDe, m.anguloPara, r);
    const esc = lerp(m.escalaDe, m.escalaPara, r);
    // dedos abrindo e fechando devagar (agarrar)
    const abrir = 0.75 + 0.25 * Math.sin(fase * 0.5 + i * 1.3);
    // manga: trapezio do ombro ate o punho
    const dx = punho.x - m.ombro.x;
    const dy = punho.y - m.ombro.y;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const largOmbro = 250;
    const largPunho = 92 * esc;
    const manga = [
      { x: m.ombro.x + nx * largOmbro, y: m.ombro.y + ny * largOmbro },
      { x: punho.x + nx * largPunho, y: punho.y + ny * largPunho },
      { x: punho.x - nx * largPunho, y: punho.y - ny * largPunho },
      { x: m.ombro.x - nx * largOmbro, y: m.ombro.y - ny * largOmbro },
    ];
    // punho do sobretudo: faixa mais clara na boca da manga
    const u = 1 - (36 * esc) / L;
    const c0 = { x: m.ombro.x + dx * u, y: m.ombro.y + dy * u };
    const lc = lerp(largOmbro, largPunho, u);
    const punhoCasaco = [
      { x: c0.x + nx * lc, y: c0.y + ny * lc },
      { x: punho.x + nx * largPunho, y: punho.y + ny * largPunho },
      { x: punho.x - nx * largPunho, y: punho.y - ny * largPunho },
      { x: c0.x - nx * lc, y: c0.y - ny * lc },
    ];
    // a mao sai da manga na direcao do braco
    const angBraco = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    return (
      <g key={i}>
        <g
          transform={`translate(${punho.x} ${punho.y}) rotate(${lerp(angBraco, ang, 0.5)}) scale(${esc}) translate(0 -66)`}
        >
          <Mao abrir={abrir} direita={!!m.direita} />
        </g>
        <polygon points={poly(manga)} fill={PALETA.grafiteEscuro} />
        <polygon points={poly(punhoCasaco)} fill={PALETA.grafite} />
      </g>
    );
  });

  // a camera (o olho dele) balanca de leve com o passo
  const balanco = Math.sin(fase) * p.passo.amplitudePx * 0.35;
  return (
    <g>
      <rect x={-50} y={-50} width={1180} height={2020} fill={PALETA.papel} />
      <g transform={`translate(0 ${balanco})`}>
        {/* chao */}
        <polygon
          points={poly([
            { x: xE, y: chaoY },
            { x: xD, y: chaoY },
            perto(xD, chaoY, S),
            { x: 2000, y: 3000 },
            { x: -1000, y: 3000 },
            perto(xE, chaoY, S),
          ])}
          fill={PALETA.papelSombra}
        />
        {juntasChao}
        {/* parede do fundo, de frente (na sombra, como no beco de lado) */}
        <rect x={xE} y={topo} width={xD - xE} height={chaoY - topo} fill={PALETA.papelSombra} />
        {tijolos}
        {linha(`M ${xE} ${topo} L ${xE} ${chaoY}`, "quina-e", PALETA.grafite)}
        {linha(`M ${xD} ${topo} L ${xD} ${chaoY}`, "quina-d", PALETA.grafite)}
        {linha(`M ${xE} ${chaoY} L ${xD} ${chaoY}`, "pe-fundo", PALETA.grafite)}
        {(() => {
          const a = perto(xE, chaoY, S);
          const b = perto(xD, chaoY, S);
          return (
            <>
              {linha(`M ${xE} ${chaoY} L ${a.x} ${a.y}`, "pe-e", PALETA.grafite)}
              {linha(`M ${xD} ${chaoY} L ${b.x} ${b.y}`, "pe-d", PALETA.grafite)}
            </>
          );
        })()}
        <Boneco boneco={p.teo} />
        {bracos}
      </g>
    </g>
  );
};
