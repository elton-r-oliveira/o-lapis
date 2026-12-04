// Funcoes basicas de tempo, todas puras.

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const clamp01 = (v: number) => clamp(v, 0, 1);

/** Suavizacao com velocidade zero nas pontas (smoothstep). */
export const suave = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/** Onda 0 -> 1 -> 0 por ciclo, comecando em repouso. */
export const ciclo = (t: number, cicloSegundos: number) =>
  cicloSegundos > 0 ? (1 - Math.cos((2 * Math.PI * t) / cicloSegundos)) / 2 : 0;

/** Fracao 0-1 de uma janela [inicio, inicio+duracao]; null fora dela. */
export const fracao = (t: number, inicio: number, duracao: number): number | null => {
  if (duracao <= 0 || t < inicio || t > inicio + duracao) return null;
  return (t - inicio) / duracao;
};

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
