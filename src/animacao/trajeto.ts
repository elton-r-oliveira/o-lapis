// Caminho no chao (x, z em metros): uma linha com as quinas arredondadas.
// `pontoNoTrajeto(t, s)` da o ponto e a direcao (yaw, graus: 0 = +z, 90 = +x)
// a `s` metros do inicio; antes do inicio e depois do fim segue reto.

export type Trajeto = {
  pontos: { x: number; z: number }[];
  /** Raio das curvas nas quinas (m). */
  raioM: number;
};

type P2 = { x: number; z: number };

const amostrar = (tr: Trajeto): { pts: P2[]; acum: number[] } => {
  const p = tr.pontos;
  const pts: P2[] = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1];
    const c = p[i];
    const b = p[i + 1];
    const la = Math.hypot(c.x - a.x, c.z - a.z);
    const lb = Math.hypot(b.x - c.x, b.z - c.z);
    const r = Math.min(tr.raioM, la / 2, lb / 2);
    const e = {
      x: c.x + ((a.x - c.x) * r) / la,
      z: c.z + ((a.z - c.z) * r) / la,
    };
    const s = {
      x: c.x + ((b.x - c.x) * r) / lb,
      z: c.z + ((b.z - c.z) * r) / lb,
    };
    const n = 48;
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      pts.push({
        x: (1 - u) * (1 - u) * e.x + 2 * u * (1 - u) * c.x + u * u * s.x,
        z: (1 - u) * (1 - u) * e.z + 2 * u * (1 - u) * c.z + u * u * s.z,
      });
    }
  }
  pts.push(p[p.length - 1]);
  const acum = [0];
  for (let i = 1; i < pts.length; i++) {
    acum.push(
      acum[i - 1] +
        Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z),
    );
  }
  return { pts, acum };
};

const cache = new WeakMap<Trajeto, ReturnType<typeof amostrar>>();

const posicao = (tr: Trajeto, s: number): { x: number; z: number } => {
  let a = cache.get(tr);
  if (!a) {
    a = amostrar(tr);
    cache.set(tr, a);
  }
  const { pts, acum } = a;
  const total = acum[acum.length - 1];
  const sc = Math.max(0, Math.min(total, s));
  let i = 1;
  while (i < pts.length - 1 && acum[i] < sc) i++;
  const p0 = pts[i - 1];
  const p1 = pts[i];
  const l = Math.max(1e-6, acum[i] - acum[i - 1]);
  const u = (sc - acum[i - 1]) / l;
  const dx = (p1.x - p0.x) / l;
  const dz = (p1.z - p0.z) / l;
  // fora do trajeto: continua reto na direcao da ponta
  const extra = s - sc;
  return {
    x: p0.x + (p1.x - p0.x) * u + dx * extra,
    z: p0.z + (p1.z - p0.z) * u + dz * extra,
  };
};

/** Meia janela (m) da direcao: diferenca central, para o giro sair continuo. */
const JANELA_DIRECAO_M = 0.25;

export const pontoNoTrajeto = (
  tr: Trajeto,
  s: number,
): { x: number; z: number; yawGraus: number } => {
  const p = posicao(tr, s);
  const a = posicao(tr, s - JANELA_DIRECAO_M);
  const b = posicao(tr, s + JANELA_DIRECAO_M);
  return { ...p, yawGraus: (Math.atan2(b.x - a.x, b.z - a.z) * 180) / Math.PI };
};
