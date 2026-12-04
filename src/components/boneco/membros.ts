// Geometria dos membros: braco (FK por angulos) e perna (IK, pe plantado).
// Cada membro e um path unico e fino, curvo no cotovelo/joelho.

export type Ponto = { x: number; y: number };

const GRAUS = Math.PI / 180;

/** Direcao de um angulo a partir de "para baixo" (0), positivo para a direita da tela. */
const direcao = (graus: number): Ponto => ({ x: Math.sin(graus * GRAUS), y: Math.cos(graus * GRAUS) });

const mais = (a: Ponto, b: Ponto, k = 1): Ponto => ({ x: a.x + b.x * k, y: a.y + b.y * k });

/** Braco por angulos: devolve cotovelo e mao. */
export const bracoFK = (
  ombro: Ponto,
  anguloOmbro: number,
  dobraCotovelo: number,
  l1: number,
  l2: number,
): { cotovelo: Ponto; mao: Ponto; anguloAntebraco: number } => {
  const cotovelo = mais(ombro, direcao(anguloOmbro), l1);
  const anguloAntebraco = anguloOmbro + dobraCotovelo;
  const mao = mais(cotovelo, direcao(anguloAntebraco), l2);
  return { cotovelo, mao, anguloAntebraco };
};

/**
 * IK de dois ossos: articulacao do meio entre `raiz` e `ponta`.
 * `lado` = -1 dobra para a esquerda da tela, +1 para a direita.
 * Se a ponta estiver longe demais, o membro estica reto na direcao dela.
 */
export const doisOssosIK = (raiz: Ponto, ponta: Ponto, l1: number, l2: number, lado: 1 | -1): Ponto => {
  const dx = ponta.x - raiz.x;
  const dy = ponta.y - raiz.y;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.001);
  const base = Math.atan2(dy, dx);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * Math.max(d, 0.001));
  const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const ang = base - lado * a;
  return { x: raiz.x + Math.cos(ang) * l1, y: raiz.y + Math.sin(ang) * l1 };
};

/** Path curvo que PASSA pela articulacao do meio (quadratica com controle ajustado). */
export const pathMembro = (a: Ponto, meio: Ponto, b: Ponto): string => {
  const cx = 2 * meio.x - (a.x + b.x) / 2;
  const cy = 2 * meio.y - (a.y + b.y) / 2;
  return `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
};
