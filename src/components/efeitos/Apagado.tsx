import React from "react";
import { random } from "remotion";
import { lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// O que a borracha apaga (eps. 5 a 7): some de verdade, com a borda limpa, e
// aparece o que estava atras (os `children`: o corredor atras da parede, o
// escuro debaixo do chao). Sem vermelho, sem fervura: so sumir.
// A borracha percorre `pontos` (px do palco) de `inicio` a `fim` com velocidade
// constante; a area apagada e a uniao de "carimbos" elipticos (`pincel`) ao
// longo do caminho ja percorrido (um recorte so, barato no Studio). A borda e
// o mesmo conjunto de carimbos um pouco maior, em grafite, por baixo.
// Farelos `branco`/`papelSombra` saem de onde a borracha esta e caem.
// Tudo e funcao do tempo (aleatorio so com semente).

export type ApagadoStoryboard = {
  semente: string;
  inicio: number;
  fim: number;
  /** Caminho da borracha (px do palco), na ordem em que a mao esfrega. */
  pontos: { x: number; y: number }[];
  /** A area que a borracha limpa em cada ponto (elipse, raios em px). */
  pincel: { rx: number; ry: number };
  /** Distancia entre carimbos (px) ao longo do caminho. */
  passoPx: number;
  /** Espessura da borda limpa (px). */
  bordaPx: number;
  /**
   * Opcional: a forma final do buraco (elipse, px do palco). A area apagada
   * nunca passa dela, e a borda fica uma curva limpa (sem "nuvem" de carimbos).
   * `espessuraPx`: a espessura da parede cortada, vista na borda de cima.
   */
  forma?: { x: number; y: number; rx: number; ry: number; espessuraPx?: number };
  /** So apaga de um lado de uma linha horizontal (ex.: o chao, abaixo do rodape). */
  limite?: { y: number; lado: "abaixo" | "acima" };
  farelos?: {
    porSegundo: number;
    vidaSegundos: number;
    /** Velocidade inicial (px/s), sorteada entre min e max, para cima e para os lados. */
    velocidadePx: [number, number];
    gravidadePx: number;
    /** Ate onde caem (px abaixo do ponto de onde sairam); la param e somem. */
    quedaPx: [number, number];
    tamanhoPx: [number, number];
  };
  /**
   * A mao direita do Teo segue a borracha (a cena le isto): alvo = ponto da
   * borracha + (dx, dy); entra e sai em `entradaSegundos`.
   */
  mao?: { dx: number; dy: number; entradaSegundos: number };
};

type Caminho = { pts: { x: number; y: number }[]; acum: number[]; total: number };
const caminhos = new WeakMap<object, Caminho>();
const caminhoDe = (a: ApagadoStoryboard): Caminho => {
  const c = caminhos.get(a.pontos);
  if (c) return c;
  const pts = a.pontos;
  const acum = [0];
  for (let i = 1; i < pts.length; i++)
    acum.push(acum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const novo = { pts, acum, total: acum[acum.length - 1] };
  caminhos.set(a.pontos, novo);
  return novo;
};
const pontoNaDistancia = (c: Caminho, s: number) => {
  const { pts, acum } = c;
  if (pts.length === 1 || s <= 0) return pts[0];
  if (s >= c.total) return pts[pts.length - 1];
  let lo = 0;
  let hi = acum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (acum[m] <= s) lo = m;
    else hi = m;
  }
  const u = (s - acum[lo]) / Math.max(1e-6, acum[hi] - acum[lo]);
  return { x: lerp(pts[lo].x, pts[hi].x, u), y: lerp(pts[lo].y, pts[hi].y, u) };
};

/** Fracao (0..1) do caminho ja percorrido no instante t. */
export const progressoApagado = (a: ApagadoStoryboard, t: number) =>
  Math.max(0, Math.min(1, (t - a.inicio) / Math.max(1e-3, a.fim - a.inicio)));

/** Onde esta a borracha no instante t (preso ao comeco/fim fora do intervalo). */
export const pontoApagando = (a: ApagadoStoryboard, t: number) => {
  const c = caminhoDe(a);
  return pontoNaDistancia(c, progressoApagado(a, t) * c.total);
};

/** Alcance da mao direita do Teo para a cena (null fora da esfregada). */
export const maoNoApagado = (a: ApagadoStoryboard, t: number) => {
  if (!a.mao) return null;
  const e = Math.max(1e-3, a.mao.entradaSegundos);
  if (t < a.inicio - e || t >= a.fim + e) return null;
  const peso = Math.min(
    Math.max(0, Math.min(1, (t - (a.inicio - e)) / e)),
    Math.max(0, Math.min(1, (a.fim + e - t) / e)),
  );
  const p = pontoApagando(a, t);
  return { alvo: { x: p.x + a.mao.dx, y: p.y + a.mao.dy }, peso };
};

const carimbos = (a: ApagadoStoryboard, t: number) => {
  const c = caminhoDe(a);
  const ate = progressoApagado(a, t) * c.total;
  if (t < a.inicio) return [];
  const n = Math.max(1, Math.ceil(ate / Math.max(1, a.passoPx)));
  return Array.from({ length: n + 1 }, (_, i) => pontoNaDistancia(c, (ate * i) / n));
};

export const Apagado: React.FC<{
  apagado: ApagadoStoryboard;
  t: number;
  id: string;
  /** O que aparece no buraco (desenhado ja recortado pela area apagada). */
  children: React.ReactNode;
}> = ({ apagado: a, t, id, children }) => {
  if (t < a.inicio) return null;
  const pts = carimbos(a, t);
  const { rx, ry } = a.pincel;
  const b = a.bordaPx;
  const lim = a.limite;
  const corteLimite = lim ? (
    <clipPath id={`${id}-limite`}>
      <rect
        x={-20000}
        y={lim.lado === "abaixo" ? lim.y : lim.y - 40000}
        width={40000}
        height={40000}
      />
    </clipPath>
  ) : null;
  const fm = a.forma;
  const esp = fm?.espessuraPx ?? 0;
  return (
    <g clipPath={lim ? `url(#${id}-limite)` : undefined}>
      <defs>
        {corteLimite}
        {fm ? (
          <>
            <clipPath id={`${id}-forma`}>
              <ellipse cx={fm.x} cy={fm.y} rx={fm.rx} ry={fm.ry} />
            </clipPath>
            <clipPath id={`${id}-forma-borda`}>
              <ellipse cx={fm.x} cy={fm.y} rx={fm.rx + b} ry={fm.ry + b} />
            </clipPath>
          </>
        ) : null}
        <clipPath id={`${id}-area`}>
          {pts.map((p, i) => (
            <ellipse key={i} cx={p.x} cy={p.y} rx={rx} ry={ry} />
          ))}
        </clipPath>
      </defs>
      {/* borda limpa: os mesmos carimbos, maiores, em grafite */}
      <g clipPath={fm ? `url(#${id}-forma-borda)` : undefined}>
        {pts.map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx={rx + b} ry={ry + b} fill={PALETA.grafite} />
        ))}
      </g>
      <g clipPath={fm ? `url(#${id}-forma)` : undefined}>
        <g clipPath={`url(#${id}-area)`}>
          {children}
          {fm && esp > 0 ? (
            // a parede cortada: a lua de cima/esquerda da borda (a espessura da parede)
            <path
              d={`M ${fm.x - fm.rx} ${fm.y} A ${fm.rx} ${fm.ry} 0 1 1 ${fm.x + fm.rx} ${fm.y} A ${fm.rx} ${fm.ry} 0 1 1 ${fm.x - fm.rx} ${fm.y} Z M ${fm.x - fm.rx + esp * 0.5} ${fm.y + esp} A ${fm.rx} ${fm.ry} 0 1 0 ${fm.x + fm.rx + esp * 0.5} ${fm.y + esp} A ${fm.rx} ${fm.ry} 0 1 0 ${fm.x - fm.rx + esp * 0.5} ${fm.y + esp} Z`}
              fill={PALETA.papelSombra}
              fillRule="evenodd"
            />
          ) : null}
        </g>
      </g>
    </g>
  );
};

/** Os farelos da borracha (desenhe por cima de quem esfrega, se quiser). */
export const FarelosApagado: React.FC<{ apagado: ApagadoStoryboard; t: number }> = ({
  apagado: a,
  t,
}) => {
  const f = a.farelos;
  if (!f || t < a.inicio || t > a.fim + f.vidaSegundos) return null;
  const n = Math.max(1, Math.round((a.fim - a.inicio) * f.porSegundo));
  const itens: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = (k: string) => random(`${a.semente}-farelo-${i}-${k}`);
    const t0 = a.inicio + ((i + r("t")) / n) * (a.fim - a.inicio);
    const dt = t - t0;
    if (dt < 0 || dt > f.vidaSegundos) continue;
    const p0 = pontoApagando(a, t0);
    const v = lerp(f.velocidadePx[0], f.velocidadePx[1], r("v"));
    const ang = (-90 + (r("a") * 2 - 1) * 70) * (Math.PI / 180);
    const vx = Math.cos(ang) * v;
    const vy = Math.sin(ang) * v;
    const queda = lerp(f.quedaPx[0], f.quedaPx[1], r("q"));
    let y = p0.y + vy * dt + (f.gravidadePx * dt * dt) / 2;
    let x = p0.x + vx * dt;
    // para no "chao" dele
    const yChao = p0.y + queda;
    if (y > yChao) {
      // instante em que chegou: x para ali
      const disc = vy * vy + 2 * f.gravidadePx * queda;
      const tc = (-vy + Math.sqrt(Math.max(0, disc))) / f.gravidadePx;
      x = p0.x + vx * tc;
      y = yChao;
    }
    const tam = lerp(f.tamanhoPx[0], f.tamanhoPx[1], r("s"));
    const some = Math.max(0, Math.min(1, (f.vidaSegundos - dt) / 0.15));
    itens.push(
      <rect
        key={i}
        x={x - tam / 2}
        y={y - tam / 2}
        width={tam}
        height={tam * 0.7}
        rx={tam * 0.25}
        transform={`rotate(${(r("g") * 360 + dt * 400).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
        fill={r("c") < 0.5 ? PALETA.branco : PALETA.papelSombra}
        stroke={PALETA.grafite}
        strokeWidth={1.5}
        opacity={some}
      />,
    );
  }
  return <g>{itens}</g>;
};
