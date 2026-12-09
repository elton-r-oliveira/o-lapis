import React from "react";
import { lerp } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";

// A borracha (eps. 5 a 7): objeto UNICO do mundo comum, como o lapis. Bloco
// retangular `branco` com contorno `grafite`, o lado (espessura, embaixo) em
// `papelSombra` e as pontas gastas e arredondadas. Nada de `magico` nem `real*`.
// `tamanho` de 100 (nova) a 0 (acabou): ela encolhe no comprimento e as pontas
// arredondam mais. Opcional: a etiqueta de papel "NAO USAR" presa por um
// barbante, que pende sempre para baixo no mundo (`rotMundoGraus`).
// Pivo no centro do bloco; eixo comprido na horizontal; px do objeto.

/** Medidas da borracha nova (px do objeto). */
export const BORRACHA = {
  comprimento: 120,
  /** Comprimento que sobra no tamanho 0 (so para a forma nao sumir num ponto). */
  comprimentoMinimo: 30,
  altura: 40,
  lado: 14,
  contorno: 4,
} as const;

/** Tamanho da borracha (0..100) no instante t: linear entre as chaves; antes da primeira, a primeira. */
export const tamanhoBorracha = (
  chaves: { em: number; valor: number }[],
  t: number,
): number => {
  if (chaves.length === 0) return 100;
  if (t <= chaves[0].em) return chaves[0].valor;
  for (let i = 1; i < chaves.length; i++) {
    const a = chaves[i - 1];
    const b = chaves[i];
    if (t < b.em) {
      const u = (t - a.em) / Math.max(1e-6, b.em - a.em);
      return lerp(a.valor, b.valor, u);
    }
  }
  return chaves[chaves.length - 1].valor;
};

/** Comprimento (px do objeto) da borracha com esse tamanho. */
export const comprimentoBorracha = (tamanho: number) =>
  lerp(
    BORRACHA.comprimentoMinimo,
    BORRACHA.comprimento,
    Math.max(0, Math.min(100, tamanho)) / 100,
  );

const retArredondado = (x: number, y: number, w: number, h: number, r: number) => {
  const rr = Math.min(r, w / 2, h / 2);
  return `M ${x + rr} ${y} L ${x + w - rr} ${y} Q ${x + w} ${y} ${x + w} ${y + rr} L ${x + w} ${y + h - rr} Q ${x + w} ${y + h} ${x + w - rr} ${y + h} L ${x + rr} ${y + h} Q ${x} ${y + h} ${x} ${y + h - rr} L ${x} ${y + rr} Q ${x} ${y} ${x + rr} ${y} Z`;
};

// "NAO" / "USAR" escritos a mao na etiqueta (cartao: x -40..40, y 0..50; centro x -2)
const LETREIRO: string[] = [
  "M -20 22 L -20 8 L -10 22 L -10 8",
  "M -7 22 L -2 8 L 3 22",
  "M -4.6 17 L 0.6 17",
  "M -6 4.5 Q -4 1.5 -2 4 Q 0 6.5 2 3.5",
  "M 11 8 C 17.5 8 17.5 22 11 22 C 4.5 22 4.5 8 11 8",
  "M -26.5 28 L -26.5 37 Q -26.5 42 -21.5 42 Q -16.5 42 -16.5 37 L -16.5 28",
  "M -4 30 Q -5.5 28 -8.5 28 Q -13 28 -13 31.5 Q -13 35 -8.5 35 Q -3.7 35 -3.7 38.5 Q -3.7 42 -8.5 42 Q -11.7 42 -13.5 39.8",
  "M -0.5 42 L 4.5 28 L 9.5 42",
  "M 1.9 37 L 7.1 37",
  "M 12.5 42 L 12.5 28 L 18.5 28 Q 22.5 28 22.5 31.5 Q 22.5 35 18.5 35 L 12.5 35",
  "M 17.5 35 L 22.5 42",
];

/**
 * A etiqueta de papel "NAO USAR" com o barbante (o barbante sai da origem e
 * pende para baixo). Serve para a borracha e para o pedestal da redoma.
 */
export const EtiquetaNaoUsar: React.FC<{ espelhado?: boolean }> = ({ espelhado = false }) => (
  <g>
    {/* barbante: pende para baixo e um pouco para fora */}
    <path
      d="M 0 0 Q 18 30 10 62"
      fill="none"
      stroke={PALETA.grafite}
      strokeWidth={3}
      strokeLinecap="round"
    />
    {/* etiqueta de papel (cartaozinho com furo), escrita a mao */}
    <g transform="translate(10 62) rotate(-8)">
      <path
        d="M -40 0 L 28 0 L 40 14 L 40 50 L -40 50 Z"
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeLinejoin="round"
        strokeWidth={3}
      />
      <circle cx={30} cy={12} r={4} fill={PALETA.papelSombra} stroke={PALETA.grafite} strokeWidth={2} />
      {/* "NAO USAR" a mao: tracos (nao <text>), para o texto nao ganhar franjas de cor */}
      <g transform={espelhado ? "translate(-4 0) scale(-1 1)" : undefined}>
        {LETREIRO.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={PALETA.grafiteEscuro}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </g>
  </g>
);

export const Borracha: React.FC<{
  tamanho: number;
  /** Etiqueta "NAO USAR" presa por barbante na ponta direita. */
  etiqueta?: boolean;
  /** Giro do objeto no mundo (graus): a etiqueta pende para baixo no mundo. */
  rotMundoGraus?: number;
  /** Balanco da etiqueta (graus, somado ao pender). */
  balancoGraus?: number;
  /** O boneco que segura esta espelhado: desespelha o letreiro da etiqueta. */
  espelhado?: boolean;
  /** Escala so da etiqueta (barbante e cartao). */
  escalaEtiqueta?: number;
  /** "tudo" (padrao), so o "corpo" ou so a "etiqueta" (para desenhar a etiqueta por cima de uma mao). */
  partes?: "tudo" | "corpo" | "etiqueta";
}> = ({
  tamanho,
  etiqueta = false,
  rotMundoGraus = 0,
  balancoGraus = 0,
  espelhado = false,
  escalaEtiqueta = 1,
  partes = "tudo",
}) => {
  const B = BORRACHA;
  const L = comprimentoBorracha(tamanho);
  const gasto = 1 - Math.max(0, Math.min(100, tamanho)) / 100;
  // pontas gastas: o raio do canto cresce com o uso
  const raio = lerp(9, 17, gasto);
  const x0 = -L / 2;
  const y0 = -B.altura / 2;
  const contorno = {
    stroke: PALETA.grafite,
    strokeWidth: B.contorno,
    strokeLinejoin: "round" as const,
  };
  const frente = retArredondado(x0, y0, L, B.altura, raio);
  const lado = retArredondado(x0, y0 + B.lado, L, B.altura, raio);
  // ponta direita (onde o barbante amarra)
  const amarra = { x: L / 2 - 12, y: y0 + B.altura * 0.35 };
  const tag = etiqueta && partes !== "corpo" ? (
    <g
      transform={`translate(${amarra.x} ${amarra.y}) rotate(${-rotMundoGraus + balancoGraus}) scale(${escalaEtiqueta})`}
    >
      <EtiquetaNaoUsar espelhado={espelhado} />
    </g>
  ) : null;
  if (partes === "etiqueta") return <g>{tag}</g>;
  return (
    <g>
      {/* o lado (espessura), aparecendo embaixo */}
      <path d={lado} fill={PALETA.papelSombra} {...contorno} />
      {/* a face de cima */}
      <path d={frente} fill={PALETA.branco} {...contorno} />
      {/* a ponta usada (esquerda): marca de grafite gasta, cresce com o uso */}
      {gasto > 0.01 ? (
        <path
          d={`M ${x0 + 6} ${y0 + 10} Q ${x0 + 4} ${y0 + B.altura / 2} ${x0 + 8} ${y0 + B.altura - 8}`}
          fill="none"
          stroke={PALETA.grafiteClaro}
          strokeWidth={lerp(3, 9, Math.min(1, gasto * 2))}
          strokeLinecap="round"
        />
      ) : null}
      {tag}
    </g>
  );
};
