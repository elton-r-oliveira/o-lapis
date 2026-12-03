import React from "react";

// Numero em display de 7 segmentos, feito so de retangulos flat (sem fonte).
// Centralizado na origem, no plano XY, voltado para +Z.

//  aaa
// f   b
//  ggg
// e   c
//  ddd
const SEGMENTOS_POR_DIGITO: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
};

// Proporcoes do digito, em fracao da altura.
const LARGURA_DIGITO = 0.55;
const ESPESSURA = 0.13;
const ESPACO_ENTRE_DIGITOS = 0.22;

const Digito: React.FC<{ char: string; altura: number; cor: string; x: number }> = ({
  char,
  altura,
  cor,
  x,
}) => {
  const segs = SEGMENTOS_POR_DIGITO[char] ?? "";
  const w = LARGURA_DIGITO * altura;
  const t = ESPESSURA * altura;
  const h2 = altura / 2;
  const w2 = w / 2;
  // [centroX, centroY, largura, altura] de cada segmento
  const geo: Record<string, [number, number, number, number]> = {
    a: [0, h2 - t / 2, w, t],
    g: [0, 0, w, t],
    d: [0, -h2 + t / 2, w, t],
    f: [-w2 + t / 2, h2 / 2, t, h2 + t / 2],
    b: [w2 - t / 2, h2 / 2, t, h2 + t / 2],
    e: [-w2 + t / 2, -h2 / 2, t, h2 + t / 2],
    c: [w2 - t / 2, -h2 / 2, t, h2 + t / 2],
  };
  return (
    <group position={[x, 0, 0]}>
      {segs.split("").map((s) => {
        const [cx, cy, sw, sh] = geo[s];
        return (
          <mesh key={s} position={[cx, cy, 0]}>
            <planeGeometry args={[sw, sh]} />
            <meshBasicMaterial color={cor} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const NumeroSeteSegmentos: React.FC<{
  texto: string;
  /** Altura de cada digito, em unidades do mundo. */
  altura: number;
  cor: string;
}> = ({ texto, altura, cor }) => {
  const w = LARGURA_DIGITO * altura;
  const passo = w + ESPACO_ENTRE_DIGITOS * altura;
  const total = texto.length * w + (texto.length - 1) * ESPACO_ENTRE_DIGITOS * altura;
  const inicio = -total / 2 + w / 2;
  return (
    <group>
      {texto.split("").map((c, i) => (
        <Digito key={i} char={c} altura={altura} cor={cor} x={inicio + i * passo} />
      ))}
    </group>
  );
};
