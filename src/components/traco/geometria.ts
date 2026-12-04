import { noise2D } from "@remotion/noise";
import { getLength, getPointAtLength } from "@remotion/paths";
import { suave } from "../../animacao/tempo";

// Geometria do traco de lapis: amostragem do path, irregularidade por ruido,
// perfil de pressao (espessura variavel) e a "fita" (poligono) desenhada so
// ate o ponto ja riscado. Tudo puro e deterministico.

export type Pt = { x: number; y: number };

export type Amostra = {
  /** Pontos ao longo do path, igualmente espacados. */
  pts: Pt[];
  /** Comprimento de arco de cada ponto. */
  s: number[];
  comprimento: number;
};

/** Amostra o path a cada ~`passo` px (calcule uma vez por path: use useMemo). */
export const amostrar = (d: string, passo: number): Amostra => {
  const L = getLength(d);
  const n = Math.max(2, Math.min(600, Math.ceil(L / passo) + 1));
  const pts: Pt[] = [];
  const s: number[] = [];
  for (let i = 0; i < n; i++) {
    const si = Math.min(L - 1e-6, (L * i) / (n - 1));
    const p = getPointAtLength(d, Math.max(0, si));
    pts.push(p ? { x: p.x, y: p.y } : pts[pts.length - 1]);
    s.push(si);
  }
  return { pts, s, comprimento: L };
};

const normais = (pts: Pt[]): Pt[] =>
  pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const len = Math.hypot(tx, ty) || 1;
    return { x: -ty / len, y: tx / len };
  });

/**
 * Desloca os pontos na direcao normal com ruido: `amplitude` em px,
 * `ondaPx` = comprimento de onda da irregularidade ao longo do traco.
 * Semente fixa = traco irregular e parado; semente que muda = linha que ferve.
 */
export const tremer = (
  a: Amostra,
  semente: string,
  amplitude: number,
  ondaPx: number,
): Pt[] => {
  if (amplitude <= 0) return a.pts;
  const ns = normais(a.pts);
  return a.pts.map((p, i) => {
    const k = noise2D(semente, a.s[i] / ondaPx, 0) * amplitude;
    return { x: p.x + ns[i].x * k, y: p.y + ns[i].y * k };
  });
};

export type Pressao = {
  /** Espessura maxima (px). */
  espessura: number;
  /** Fracao da espessura nas pontas (lapis encostando e saindo). */
  pontas: number;
  /** Variacao aleatoria da espessura ao longo do traco (0-1). */
  variacao: number;
};

/** Espessura em cada ponto: fino-grosso-fino, com pequena variacao de mao. */
export const larguras = (a: Amostra, p: Pressao, semente: string): number[] => {
  const L = a.comprimento || 1;
  const entrada = Math.min(0.15, 40 / L);
  return a.s.map((si) => {
    const u = si / L;
    const perfil = Math.min(
      suave(u / entrada),
      1 - (1 - p.pontas) * suave((u - 0.75) / 0.25),
    );
    const base = p.pontas + (1 - p.pontas) * perfil;
    const ruido = 1 + noise2D(`${semente}-w`, si / 70, 0) * p.variacao;
    return Math.max(0.5, p.espessura * base * ruido);
  });
};

export type Fita = {
  d: string;
  inicio: Pt & { r: number };
  fim: Pt & { r: number };
} | null;

/**
 * Poligono da fita ate `progresso` (0-1) do comprimento. As pontas sao
 * circulos (devolvidos a parte) para dar o acabamento redondo do grafite.
 */
export const fita = (pts: Pt[], ws: number[], progresso: number): Fita => {
  const n = pts.length;
  if (progresso <= 0 || n < 2) return null;
  const pos = Math.min(1, progresso) * (n - 1);
  const k = Math.floor(pos);
  const f = pos - k;
  const usados = pts.slice(0, k + 1);
  const ls = ws.slice(0, k + 1);
  if (k < n - 1 && f > 0) {
    const a = pts[k];
    const b = pts[k + 1];
    usados.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
    ls.push(ws[k] + (ws[k + 1] - ws[k]) * f);
  }
  if (usados.length < 2) return null;
  const ns = normais(usados);
  const esq: string[] = [];
  const dir: string[] = [];
  usados.forEach((p, i) => {
    const h = ls[i] / 2;
    esq.push(
      `${(p.x + ns[i].x * h).toFixed(2)} ${(p.y + ns[i].y * h).toFixed(2)}`,
    );
    dir.push(
      `${(p.x - ns[i].x * h).toFixed(2)} ${(p.y - ns[i].y * h).toFixed(2)}`,
    );
  });
  const d = `M ${esq.join(" L ")} L ${dir.reverse().join(" L ")} Z`;
  const ult = usados.length - 1;
  return {
    d,
    inicio: { ...usados[0], r: ls[0] / 2 },
    fim: { ...usados[ult], r: ls[ult] / 2 },
  };
};

/** Poligono fechado pelos pontos (preenchimento de forma desenhada). */
export const poligono = (pts: Pt[]): string =>
  `M ${pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" L ")} Z`;

/** Ponto e direcao (graus) no `progresso` do traco, para a ponta do lapis. */
export const pontoNoProgresso = (pts: Pt[], progresso: number): Pt => {
  const pos = Math.max(0, Math.min(1, progresso)) * (pts.length - 1);
  const k = Math.min(pts.length - 2, Math.floor(pos));
  const f = pos - k;
  const a = pts[k];
  const b = pts[k + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
};

export const centroide = (pts: Pt[]): Pt => {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return { x: x / pts.length, y: y / pts.length };
};
