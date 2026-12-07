// Camera das salas por chaves no tempo, passando por elas SEM parar (curva
// suave de Hermite, com o tempo de cada chave). Tangentes monotonas (media
// harmonica das inclinacoes vizinhas; zero so onde o sentido inverte): a curva
// nunca passa da chave e volta. Nas pontas, a inclinacao do trecho (ja chega
// e sai andando). Antes da primeira e depois da ultima, fica nelas.

export type ChaveCameraSalas = {
  em: number;
  x: number;
  z: number;
  olhoM: number;
  yawGraus: number;
  pitchGraus: number;
  focoPx: number;
};

const CAMPOS = ["x", "z", "olhoM", "yawGraus", "pitchGraus", "focoPx"] as const;

export const cameraNasChaves = (chaves: ChaveCameraSalas[], t: number): Omit<ChaveCameraSalas, "em"> => {
  const n = chaves.length;
  const pega = (c: ChaveCameraSalas) => ({
    x: c.x,
    z: c.z,
    olhoM: c.olhoM,
    yawGraus: c.yawGraus,
    pitchGraus: c.pitchGraus,
    focoPx: c.focoPx,
  });
  if (t <= chaves[0].em) return pega(chaves[0]);
  if (t >= chaves[n - 1].em) return pega(chaves[n - 1]);
  let i = 0;
  while (i < n - 2 && t > chaves[i + 1].em) i++;
  const a = chaves[i];
  const b = chaves[i + 1];
  const h = b.em - a.em;
  const u = (t - a.em) / h;
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
  const h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2;
  const h11 = u ** 3 - u ** 2;
  const inclinacao = (j: number, k: (typeof CAMPOS)[number]) =>
    (chaves[j + 1][k] - chaves[j][k]) / (chaves[j + 1].em - chaves[j].em);
  const tangente = (j: number, k: (typeof CAMPOS)[number]) => {
    if (j <= 0) return inclinacao(0, k);
    if (j >= n - 1) return inclinacao(n - 2, k);
    const s0 = inclinacao(j - 1, k);
    const s1 = inclinacao(j, k);
    return s0 * s1 <= 0 ? 0 : (2 * s0 * s1) / (s0 + s1);
  };
  const out = {} as Omit<ChaveCameraSalas, "em">;
  for (const k of CAMPOS) {
    out[k] = h00 * a[k] + h10 * h * tangente(i, k) + h01 * b[k] + h11 * h * tangente(i + 1, k);
  }
  return out;
};
