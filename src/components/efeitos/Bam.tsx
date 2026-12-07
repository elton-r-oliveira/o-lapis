import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../../estilo/paleta";

// "BAM!" de HQ (ep. 4, cena 6; o texto pode ser outro, ex.: "TÓIN!"): o UNICO efeito grafico fora do mundo de grafite
// que nao foi criado pelo lapis (excecao em HISTORIA.md, tokens `hq*`).
// Painel de quadrinho animado: explosao recortada vermelha com reticula de
// pontinhos, linhas de impacto, letras grossas amarelas inclinadas com contorno
// grafite. Animacao "nos dois": troca de desenho a 12 por segundo (poses fixas,
// pequenas variacoes por pose com random(semente)). Cores desalinhadas: as
// chapas de cor (amarelo, vermelho, reticula) saem deslocadas do contorno preto.
// Entra num estalo (achata largo, estica, assenta), fica e sai rapido.
// Letras desenhadas a mao aqui (paths originais), sem fonte.

export type BamStoryboard = {
  /** Instante do golpe (segundos da cena). */
  em: number;
  /** Quanto fica na tela (s); menos de 1 s. */
  duracao: number;
  /** Centro (palco, px) e escala (1 = ~900 px de largura com a explosao). */
  x: number;
  y: number;
  escala: number;
  semente: string;
  /** Inclinacao das letras (graus); padrao -9. */
  anguloGraus?: number;
  /** Desalinhamento das chapas de cor (px locais); padrao 9. */
  registroPx?: number;
  /** O texto (padrao "BAM!"). Letras desenhadas: B A M T O Ó I N ! e espaco. */
  texto?: string;
};

const POSES_POR_SEGUNDO = 12;

// ---- letras (caixa: x de 0 a `w`, y de -110 a 110) ----
type Letra = { d: string; w: number; dy: number; giro: number; escala: number };
const O_OCO =
  "M 90 -110 C 150 -110 180 -60 180 0 C 180 60 150 110 90 110 C 30 110 0 60 0 0 C 0 -60 30 -110 90 -110 Z " +
  "M 90 -56 C 72 -56 56 -34 56 0 C 56 34 72 56 90 56 C 108 56 124 34 124 0 C 124 -34 108 -56 90 -56 Z";
/** Letras desenhadas (as que os textos usam). Novas letras entram aqui. */
const FORMAS: Record<string, Letra> = {
  B: {
    d:
      "M 0 -110 L 104 -110 Q 152 -110 152 -62 Q 152 -24 124 -8 Q 162 8 162 54 Q 162 110 102 110 L 0 110 Z " +
      "M 50 -68 L 88 -68 Q 104 -68 104 -48 Q 104 -26 88 -26 L 50 -26 Z " +
      "M 50 14 L 94 14 Q 112 14 112 42 Q 112 70 94 70 L 50 70 Z",
    w: 162,
    dy: -8,
    giro: -5,
    escala: 1,
  },
  A: {
    d: "M 56 -110 L 120 -110 L 178 110 L 124 110 L 114 70 L 62 70 L 52 110 L 0 110 Z M 72 30 L 104 30 L 88 -36 Z",
    w: 178,
    dy: 10,
    giro: 4,
    escala: 1.06,
  },
  M: {
    d: "M 0 -110 L 58 -110 L 98 -18 L 138 -110 L 196 -110 L 196 110 L 148 110 L 148 -22 L 112 62 L 84 62 L 48 -22 L 48 110 L 0 110 Z",
    w: 196,
    dy: -4,
    giro: -3,
    escala: 1,
  },
  "!": {
    d: "M 4 -122 L 66 -122 L 52 48 L 18 48 Z M 12 66 L 58 66 L 56 112 L 14 112 Z",
    w: 66,
    dy: 6,
    giro: 9,
    escala: 1.12,
  },
  T: {
    d: "M 0 -110 L 170 -110 L 170 -58 L 112 -58 L 112 110 L 58 110 L 58 -58 L 0 -58 Z",
    w: 170,
    dy: -6,
    giro: -6,
    escala: 1,
  },
  O: { d: O_OCO, w: 180, dy: 8, giro: 3, escala: 1.04 },
  Ó: { d: `${O_OCO} M 98 -178 L 154 -178 L 106 -126 L 66 -126 Z`, w: 180, dy: 8, giro: 3, escala: 1.04 },
  I: { d: "M 0 -110 L 58 -110 L 58 110 L 0 110 Z", w: 58, dy: -10, giro: -4, escala: 1.08 },
  N: {
    d: "M 0 -110 L 52 -110 L 120 12 L 120 -110 L 170 -110 L 170 110 L 120 110 L 50 -12 L 50 110 L 0 110 Z",
    w: 170,
    dy: 4,
    giro: 5,
    escala: 1,
  },
};
const ESPACO = 18;
/** Largura de um espaco entre palavras (px locais). */
const ESPACO_PALAVRA = 70;

/** Letras do texto (as que nao tem desenho ficam de fora) e o x de cada uma, centradas. */
const montarTexto = (texto: string) => {
  const chars = Array.from(texto.toUpperCase());
  const itens: { letra: Letra | null }[] = chars
    .map((c) => (c === " " ? { letra: null } : FORMAS[c] ? { letra: FORMAS[c] } : undefined))
    .filter((x): x is { letra: Letra | null } => x !== undefined);
  const largura = itens.reduce(
    (s, it, k) => s + (it.letra ? it.letra.w * it.letra.escala : ESPACO_PALAVRA) + (k > 0 ? ESPACO : 0),
    0,
  );
  let x = -largura / 2;
  const letras: Letra[] = [];
  const xs: number[] = [];
  itens.forEach((it) => {
    if (it.letra) {
      letras.push(it.letra);
      xs.push(x);
      x += it.letra.w * it.letra.escala + ESPACO;
    } else x += ESPACO_PALAVRA + ESPACO;
  });
  return { letras, xs };
};

// ---- explosao ----
const PONTAS = 13;
const RAIO_X = 470;
const RAIO_Y = 360;

type P = { x: number; y: number };

const estrela = (semente: string, pose: number): P[] => {
  const pts: P[] = [];
  for (let k = 0; k < PONTAS * 2; k++) {
    const fora = k % 2 === 0;
    const a = (k * Math.PI) / PONTAS + (random(`${semente}-a-${k}`) - 0.5) * 0.16;
    const r = fora
      ? 0.86 + 0.3 * random(`${semente}-r-${k}`)
      : 0.6 + 0.08 * random(`${semente}-r-${k}`);
    // pequena variacao por pose (o desenho "redesenhado" a cada pose)
    const j = 1 + (random(`${semente}-p${pose}-${k}`) - 0.5) * 0.07;
    pts.push({ x: Math.cos(a) * r * j * RAIO_X, y: Math.sin(a) * r * j * RAIO_Y });
  }
  return pts;
};

const caminho = (pts: P[]) =>
  `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`;

/** Linhas de impacto: cunhas finas saindo da explosao (sorteadas de novo a cada pose). */
const linhasImpacto = (semente: string, pose: number) => {
  const n = 20;
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const s = `${semente}-l${pose}-${k}`;
    const a = ((k + random(`${s}-a`) * 0.7) / n) * Math.PI * 2;
    const r0 = 1.1 + 0.08 * random(`${s}-r0`);
    const r1 = r0 + 0.18 + 0.3 * random(`${s}-r1`);
    const w = 0.012 + 0.016 * random(`${s}-w`);
    const pt = (r: number, da: number) =>
      `${(Math.cos(a + da) * r * RAIO_X).toFixed(1)} ${(Math.sin(a + da) * r * RAIO_Y).toFixed(1)}`;
    out.push(`M ${pt(r0, -w)} L ${pt(r1, 0)} L ${pt(r0, w)} Z`);
  }
  return out;
};

/** Pontinhos da reticula (fixos, como impressos): maiores perto da borda. */
const RETICULA = (() => {
  const passo = 24;
  const pts: { x: number; y: number; r: number }[] = [];
  for (let y = -RAIO_Y * 1.2; y <= RAIO_Y * 1.2; y += passo) {
    const linha = Math.round(y / passo);
    for (let x = -RAIO_X * 1.2; x <= RAIO_X * 1.2; x += passo) {
      const xx = x + (linha % 2 === 0 ? 0 : passo / 2);
      const dist = Math.hypot(xx / RAIO_X, y / RAIO_Y);
      if (dist < 0.38) continue;
      const r = Math.min(9, 1.5 + (dist - 0.38) * 14);
      pts.push({ x: xx, y, r });
    }
  }
  return pts;
})();

/** Escala [sx, sy] de cada pose: estalo na entrada, saida rapida. */
const escalaDaPose = (p: number, total: number, semente: string): [number, number] => {
  if (p >= total - 1) return [0.42, 0.42];
  if (p === total - 2) return [1.08, 1.08];
  const entrada: [number, number][] = [
    [1.5, 0.5],
    [0.8, 1.28],
    [1.1, 0.93],
    [0.97, 1.03],
  ];
  if (p < entrada.length) return entrada[p];
  const j = 1 + (random(`${semente}-e${p}`) - 0.5) * 0.03;
  return [j, j];
};

export const Bam: React.FC<{ bam: BamStoryboard }> = ({ bam: b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const d = t - b.em;
  const total = Math.max(3, Math.round(b.duracao * POSES_POR_SEGUNDO));
  const pose = Math.floor(d * POSES_POR_SEGUNDO);
  const forma = useMemo(() => estrela(b.semente, Math.max(0, pose)), [b.semente, pose]);
  const { letras: LETRAS, xs: X_LETRAS } = useMemo(() => montarTexto(b.texto ?? "BAM!"), [b.texto]);
  if (d < 0 || pose >= total) return null;

  const [sx, sy] = escalaDaPose(pose, total, b.semente);
  const giroPose = (random(`${b.semente}-g${pose}`) - 0.5) * 3;
  const reg = b.registroPx ?? 9;
  // o desalinhamento muda um pouco a cada pose (a chapa "escorrega")
  const rx = reg * (0.75 + 0.5 * random(`${b.semente}-rx${pose}`));
  const ry = -reg * 0.6 * (0.6 + 0.8 * random(`${b.semente}-ry${pose}`));
  const ang = b.anguloGraus ?? -9;
  const dEstrela = caminho(forma);
  const linhas = linhasImpacto(b.semente, pose);
  const idEstrela = `bam-estrela-${uid}`;

  const letraTransform = (i: number) => {
    const l = LETRAS[i];
    const jy = (random(`${b.semente}-ly${pose}-${i}`) - 0.5) * 8;
    const jg = (random(`${b.semente}-lg${pose}-${i}`) - 0.5) * 4;
    const cx = l.w / 2;
    return `translate(${X_LETRAS[i]} ${l.dy + jy}) rotate(${l.giro + jg} ${cx * l.escala} 0) scale(${l.escala})`;
  };

  return (
    <g transform={`translate(${b.x} ${b.y}) scale(${b.escala}) rotate(${giroPose}) scale(${sx} ${sy})`}>
      <defs>
        <clipPath id={idEstrela}>
          <path d={dEstrela} />
        </clipPath>
      </defs>
      {/* linhas de impacto */}
      {linhas.map((l, k) => (
        <path key={k} d={l} fill={PALETA.grafiteEscuro} />
      ))}
      {/* explosao: contorno preto no lugar, chapa vermelha e reticula deslocadas */}
      <path d={dEstrela} fill={PALETA.grafiteEscuro} stroke={PALETA.grafiteEscuro} strokeWidth={34} strokeLinejoin="round" />
      <g transform={`translate(${rx} ${ry})`}>
        <path d={dEstrela} fill={PALETA.hqVermelho} />
        <g clipPath={`url(#${idEstrela})`}>
          {RETICULA.map((p, k) => (
            <circle key={k} cx={p.x} cy={p.y} r={p.r} fill={PALETA.hqReticula} />
          ))}
        </g>
      </g>
      <path d={dEstrela} fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={14} strokeLinejoin="round" />
      {/* letras */}
      <g transform={`rotate(${ang})`}>
        {/* sombra solida (profundidade) */}
        {LETRAS.map((l, i) => (
          <g key={`s${i}`} transform={letraTransform(i)}>
            <path
              d={l.d}
              transform="translate(12 16)"
              fill={PALETA.grafiteEscuro}
              stroke={PALETA.grafiteEscuro}
              strokeWidth={22}
              strokeLinejoin="round"
              fillRule="evenodd"
            />
          </g>
        ))}
        {/* fundo das letras (o que aparece no vao do desalinhamento) */}
        {LETRAS.map((l, i) => (
          <g key={`f${i}`} transform={letraTransform(i)}>
            <path d={l.d} fill={PALETA.grafiteEscuro} fillRule="evenodd" />
          </g>
        ))}
        {/* chapa amarela deslocada: base amarela, metade de baixo no amarelo escuro */}
        {LETRAS.map((l, i) => {
          const idL = `bam-letra-${uid}-${i}`;
          return (
            <g key={`a${i}`} transform={letraTransform(i)}>
              <g transform={`translate(${rx / l.escala} ${ry / l.escala})`}>
                <clipPath id={idL}>
                  <path d={l.d} fillRule="evenodd" clipRule="evenodd" />
                </clipPath>
                <path d={l.d} fill={PALETA.hqAmarelo} fillRule="evenodd" />
                <g clipPath={`url(#${idL})`}>
                  <rect x={-20} y={38} width={l.w + 40} height={100} fill={PALETA.hqAmareloEscuro} />
                  <rect x={8} y={-102} width={l.w * 0.28} height={14} fill={PALETA.branco} />
                </g>
              </g>
            </g>
          );
        })}
        {/* contorno preto grosso, no lugar (a chapa preta) */}
        {LETRAS.map((l, i) => (
          <g key={`c${i}`} transform={letraTransform(i)}>
            <path
              d={l.d}
              fill="none"
              stroke={PALETA.grafiteEscuro}
              strokeWidth={14}
              strokeLinejoin="round"
            />
          </g>
        ))}
      </g>
    </g>
  );
};
