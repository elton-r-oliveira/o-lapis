import React, { useLayoutEffect } from "react";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "three";
import { Vec3 } from "../../storyboard";

// Aproximacao de camera de `de` ate `para`, olhando de `alvo` ate `alvoPara`.
// Garantias usadas para cortes continuos entre cenas:
//   - no primeiro frame a camera esta EXATAMENTE em `de`/`alvo`;
//   - no ultimo frame esta EXATAMENTE em `para`/`alvoPara` (o balanco zera nas pontas).

export type EasingCamera =
  // Padrao antigo: mistura linear (70%) + smoothstep (30%).
  | { tipo: "suave" }
  // Lenta no inicio e acelerando no final: m*t + (1-m)*t^potencia.
  // `velocidadeMinima` (m > 0) evita que a camera fique parada no comeco (regra 7).
  | { tipo: "aceleracao"; potencia: number; velocidadeMinima: number };

export type BalancoCamera = {
  /** Deslocamento lateral maximo, em unidades do mundo. */
  amplitude: number;
  /** Numero de meios-ciclos de seno na cena (inteiro, para zerar no fim). */
  meiosCiclos: number;
};

const EASING_PADRAO: EasingCamera = { tipo: "suave" };

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

const aplicarEasing = (t: number, easing: EasingCamera): number => {
  const c = clamp01(t);
  if (easing.tipo === "aceleracao") {
    const m = clamp01(easing.velocidadeMinima);
    return m * c + (1 - m) * Math.pow(c, Math.max(1, easing.potencia));
  }
  const smooth = c * c * (3 - 2 * c);
  return 0.7 * c + 0.3 * smooth;
};

const lerp3 = (a: Vec3, b: Vec3, p: number): Vec3 => [
  a[0] + (b[0] - a[0]) * p,
  a[1] + (b[1] - a[1]) * p,
  a[2] + (b[2] - a[2]) * p,
];

export const CameraAproximacao: React.FC<{
  de: Vec3;
  para: Vec3;
  alvo: Vec3;
  alvoPara?: Vec3;
  duracaoFrames: number;
  fov?: number;
  easing?: EasingCamera;
  /** Sem balanco informado: deriva sutil proporcional a distancia (comportamento antigo). */
  balanco?: BalancoCamera;
  /** Frame (relativo a cena) em que a aproximacao comeca; antes disso a camera
   *  fica em `de`/`alvo`, so com o balanco (que cobre a cena inteira, regra 7). */
  inicioFrames?: number;
}> = ({ de, para, alvo, alvoPara, duracaoFrames, fov, easing, balanco, inicioFrames = 0 }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const total = Math.max(1, duracaoFrames - 1);
    const t = frame / total;
    const inicio = Math.min(Math.max(0, inicioFrames), total - 1);
    const tAprox = (frame - inicio) / Math.max(1, total - inicio);
    const p = aplicarEasing(tAprox, easing ?? EASING_PADRAO);

    const dist = Math.hypot(para[0] - de[0], para[1] - de[1], para[2] - de[2]);
    const amplitude = balanco ? balanco.amplitude : dist * 0.035;
    const meiosCiclos = balanco ? Math.round(balanco.meiosCiclos) : 1;
    // Seno de meios-ciclos inteiros: zero no primeiro e no ultimo frame.
    const fase = clamp01(t) * Math.PI * meiosCiclos;
    const balancoX = Math.sin(fase) * amplitude;
    const balancoY = Math.sin(fase * 2) * amplitude * 0.4;

    const pos = lerp3(de, para, p);
    const olhar = lerp3(alvo, alvoPara ?? alvo, p);

    if (fov !== undefined && camera instanceof PerspectiveCamera) camera.fov = fov;
    camera.position.set(pos[0] + balancoX, pos[1] + balancoY, pos[2]);
    camera.lookAt(olhar[0], olhar[1], olhar[2]);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    invalidate();
  }, [
    frame,
    camera,
    invalidate,
    de,
    para,
    alvo,
    alvoPara,
    duracaoFrames,
    fov,
    easing,
    balanco,
    inicioFrames,
  ]);

  return null;
};
