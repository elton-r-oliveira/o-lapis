import React, { useMemo } from "react";
import { Shape } from "three";
import { PALETA, PALETA_PROGRAMA } from "../paleta";

// Formas chapadas do "programa infantil" (conteudo DENTRO da tela da TV).
// Compartilhadas por ProgramaInfantil e CenarioTela. Plano XY voltado para +Z;
// cada forma tem contorno preto em `z` e o preenchimento em `z + passoZ`.
// Cores pasteis (PALETA_PROGRAMA) so valem dentro da tela.

export const CONTORNO_PROGRAMA = 0.014;

export const MatChapado: React.FC<{ cor: string }> = ({ cor }) => (
  <meshBasicMaterial color={cor} toneMapped={false} />
);

export const formaEstrela = (raio: number): Shape => {
  const s = new Shape();
  const pontas = 5;
  const interno = raio * 0.45;
  for (let i = 0; i < pontas * 2; i++) {
    const r = i % 2 === 0 ? raio : interno;
    const ang = Math.PI / 2 + (i * Math.PI) / pontas;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
};

export const EstrelaPrograma: React.FC<{
  x: number;
  y: number;
  raio: number;
  giro?: number;
  z: number;
  /** Distancia em Z entre o contorno e o preenchimento. */
  passoZ?: number;
}> = ({ x, y, raio, giro = 0, z, passoZ = 0.001 }) => {
  const forma = useMemo(() => formaEstrela(raio), [raio]);
  const contorno = useMemo(() => formaEstrela(raio + CONTORNO_PROGRAMA * 2.2), [raio]);
  return (
    <group position={[x, y, z]} rotation={[0, 0, giro]}>
      <mesh>
        <shapeGeometry args={[contorno]} />
        <MatChapado cor={PALETA.preto} />
      </mesh>
      <mesh position={[0, 0, passoZ]}>
        <shapeGeometry args={[forma]} />
        <MatChapado cor={PALETA_PROGRAMA.estrela} />
      </mesh>
    </group>
  );
};

export const CORES_ARCO = [
  PALETA_PROGRAMA.arcoRosa,
  PALETA_PROGRAMA.arcoPessego,
  PALETA_PROGRAMA.arcoAmarelo,
  PALETA_PROGRAMA.arcoMenta,
  PALETA_PROGRAMA.arcoAzul,
];

// Meia-coroa concentrica chapada (arco-iris), de fora para dentro.
// A base reta fica em y (nada abaixo dela).
export const ArcoIrisPrograma: React.FC<{
  x: number;
  y: number;
  raioExterno: number;
  faixa: number;
  z: number;
  passoZ?: number;
}> = ({ x, y, raioExterno, faixa, z, passoZ = 0.001 }) => {
  const raioInterno = raioExterno - faixa * CORES_ARCO.length;
  return (
    <group position={[x, y, z]}>
      <mesh>
        <ringGeometry
          args={[
            raioInterno - CONTORNO_PROGRAMA,
            raioExterno + CONTORNO_PROGRAMA,
            64,
            1,
            0,
            Math.PI,
          ]}
        />
        <MatChapado cor={PALETA.preto} />
      </mesh>
      {CORES_ARCO.map((cor, i) => {
        const externo = raioExterno - i * faixa;
        return (
          <mesh key={cor} position={[0, 0, passoZ]}>
            <ringGeometry args={[externo - faixa, externo, 64, 1, 0, Math.PI]} />
            <MatChapado cor={cor} />
          </mesh>
        );
      })}
    </group>
  );
};
