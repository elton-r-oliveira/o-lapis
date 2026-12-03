import React, { useMemo } from "react";
import { Shape } from "three";
import { PALETA, PALETA_PROGRAMA } from "../paleta";
import { NumeroSeteSegmentos } from "./NumeroSeteSegmentos";

// Balao de fala chapado (creme com contorno preto) DENTRO da tela da TV,
// com rabinho apontando para a boca do mascote. Texto: numeros (1 a 10) em
// display de 7 segmentos, preto. O tamanho do balao nao depende do texto:
// cabe "10" com folga e "1" fica centralizado.
// Espaco da tela (origem no centro da tela). z = 0.04: na frente do mascote e do primeiro plano.
//
// Mascote na tela (referencia): cabeca centrada em x = 0, raio ~0.22,
// boca em y ~0.10, topo das orelhas em y ~0.67, pes em y ~-0.74.

type Vec2 = [number, number];
type Vec3 = [number, number, number];

const Z_BALAO = 0.04; // na frente do mascote e da camada da frente do cenario (0.034)
const PASSO = 0.001;
const CONTORNO = 0.016;

// Elipse do balao (escala 1)
const SEMI_X = 0.26;
const SEMI_Y = 0.165;
const ALTURA_DIGITO = 0.17; // "10" ocupa 1.32 * 0.17 = 0.22 de largura
const ABERTURA_RABINHO = 0.32; // rad: meia-abertura da base do rabinho na elipse

/** Centro do balao no espaco da tela: a direita e acima da cabeca, sem cobrir orelhas. */
export const POSICAO_BALAO_PADRAO: Vec3 = [0.6, 0.47, Z_BALAO];
/** Ponta do rabinho no espaco da tela: logo a direita da cabeca, na altura da boca. */
export const PONTA_RABINHO_PADRAO: Vec2 = [0.27, 0.16];

const formaElipse = (rx: number, ry: number): Shape => {
  const s = new Shape();
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
};

const pontoElipse = (ang: number, rx: number, ry: number): Vec2 => [
  Math.cos(ang) * rx,
  Math.sin(ang) * ry,
];

// Desloca um poligono convexo (anti-horario) para fora, com cantos em quina.
const expandir = (pts: Vec2[], d: number): Vec2[] => {
  const n = pts.length;
  const linhas = pts.map((p, i) => {
    const q = pts[(i + 1) % n];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = dy / len; // normal para fora (poligono anti-horario)
    const ny = -dx / len;
    return { p: [p[0] + nx * d, p[1] + ny * d] as Vec2, dir: [dx, dy] as Vec2 };
  });
  return linhas.map((_, i) => {
    const a = linhas[(i + n - 1) % n];
    const b = linhas[i];
    const det = a.dir[0] * b.dir[1] - a.dir[1] * b.dir[0];
    if (Math.abs(det) < 1e-9) return b.p;
    const t = ((b.p[0] - a.p[0]) * b.dir[1] - (b.p[1] - a.p[1]) * b.dir[0]) / det;
    return [a.p[0] + a.dir[0] * t, a.p[1] + a.dir[1] * t];
  });
};

const formaPoligono = (pts: Vec2[]): Shape => {
  const s = new Shape();
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
};

const Mat: React.FC<{ cor: string }> = ({ cor }) => (
  <meshBasicMaterial color={cor} toneMapped={false} />
);

export const BaloFala: React.FC<{
  texto: string;
  /** Centro do balao no espaco da tela. Padrao: POSICAO_BALAO_PADRAO. */
  position?: Vec3;
  escala?: number;
  /** Ponta do rabinho, no espaco da tela (mesmo espaco de `position`). */
  pontaRabinho?: Vec2;
}> = ({
  texto,
  position = POSICAO_BALAO_PADRAO,
  escala = 1,
  pontaRabinho = PONTA_RABINHO_PADRAO,
}) => {
  const [px, py, pz] = position;
  // Ponta no espaco local do balao (antes da escala).
  const pontaX = (pontaRabinho[0] - px) / escala;
  const pontaY = (pontaRabinho[1] - py) / escala;

  const formas = useMemo(() => {
    const ang = Math.atan2(pontaY / SEMI_Y, pontaX / SEMI_X);
    // base do rabinho um pouco para dentro da elipse, para emendar sem fresta
    const dentro = 0.85;
    const b1 = pontoElipse(ang - ABERTURA_RABINHO, SEMI_X * dentro, SEMI_Y * dentro);
    const b2 = pontoElipse(ang + ABERTURA_RABINHO, SEMI_X * dentro, SEMI_Y * dentro);
    // anti-horario: b1 -> ponta -> b2 ? confere pelo sinal da area
    let tri: Vec2[] = [b1, [pontaX, pontaY], b2];
    const area =
      (tri[1][0] - tri[0][0]) * (tri[2][1] - tri[0][1]) -
      (tri[2][0] - tri[0][0]) * (tri[1][1] - tri[0][1]);
    if (area < 0) tri = [tri[0], tri[2], tri[1]];
    return {
      elipse: formaElipse(SEMI_X, SEMI_Y),
      elipseContorno: formaElipse(SEMI_X + CONTORNO, SEMI_Y + CONTORNO),
      rabinho: formaPoligono(tri),
      rabinhoContorno: formaPoligono(expandir(tri, CONTORNO)),
    };
  }, [pontaX, pontaY]);

  return (
    <group position={[px, py, pz]} scale={[escala, escala, 1]}>
      {/* contornos pretos (elipse + rabinho) */}
      <mesh>
        <shapeGeometry args={[formas.elipseContorno, 48]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      <mesh>
        <shapeGeometry args={[formas.rabinhoContorno]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      {/* preenchimento creme */}
      <mesh position={[0, 0, PASSO]}>
        <shapeGeometry args={[formas.elipse, 48]} />
        <Mat cor={PALETA_PROGRAMA.balao} />
      </mesh>
      <mesh position={[0, 0, PASSO]}>
        <shapeGeometry args={[formas.rabinho]} />
        <Mat cor={PALETA_PROGRAMA.balao} />
      </mesh>
      {/* numero */}
      <group position={[0, 0, PASSO * 2]}>
        <NumeroSeteSegmentos texto={texto} altura={ALTURA_DIGITO} cor={PALETA.preto} />
      </group>
    </group>
  );
};
