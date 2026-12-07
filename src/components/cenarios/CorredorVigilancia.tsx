import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "../../animacao/tempo";
import { FONTES } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { CameraSalas, cameraSalas, Projetado } from "./SalasOliva";

// Corredor do laboratorio visto por uma CAMERA DE VIGILANCIA (ep. 4): uma
// caixa em perspectiva (chao, parede do fundo, teto, parede de perto) vista do
// alto, de um canto. Mundo comum: papel e grafite, contornos a lapis, nada
// treme. Metros: x ao longo do corredor, y para cima, z para o fundo (parede
// de perto em z = 0, parede do fundo em z = `larguraM`).
//
// Na parede do fundo: portas (abrem girando na dobradica, para o corredor),
// uma fileira de ARMARIOS de metal (venezianas, cadeados, numeros; um deles
// pode abrir e fechar), extintor, placas e aberturas (um corredor que sai para
// o fundo: o cruzamento em T). No teto, luminarias.
//
// A projecao e a da camera das salas (`cameraSalas`). As folhas das portas
// abertas saem da parede: a cena as desenha junto com os atores, em ordem de
// profundidade (`folhasDoCorredor`). Quem esta ATRAS da parede (entrando ou
// saindo de um vao) a cena recorta pelo vao (`vaoNoX`).

type V3 = { x: number; y: number; z: number };

/** Giro de uma folha (graus; 0 = fechada, 90 = perpendicular a parede, para o corredor). */
export type MovimentoFolha = {
  em: number;
  graus: number;
  segundos: number;
  /** Passa do ponto e volta (fracao do giro): batida de supetao. Padrao 0. */
  tranco?: number;
};

export type PortaCorredor = {
  /** Borda esquerda do vao (m, ao longo do corredor). */
  x: number;
  larguraM: number;
  alturaM: number;
  dobradica: "esquerda" | "direita";
  movimentos?: MovimentoFolha[];
  /** Plaquinha acima da porta (texto curto). */
  placa?: string;
  /** Visor de vidro na folha. Padrao: sim. */
  visor?: boolean;
};

export type FileiraArmarios = {
  /** Borda esquerda do primeiro armario (m). */
  x: number;
  quantos: number;
  larguraM: number;
  alturaM: number;
  /** Altura do rodape escuro embaixo da fileira (m). */
  rodapeM: number;
  numeroInicial: number;
  /** Armarios com cadeado (indices). */
  cadeados: number[];
  /** O armario que abre e fecha (indice), o lado da dobradica (padrao "direita") e os giros da porta dele. */
  abre?: { indice: number; dobradica?: "esquerda" | "direita"; movimentos: MovimentoFolha[] };
};

export type CorredorStoryboard = {
  semente: string;
  camera: CameraSalas;
  xMin: number;
  xMax: number;
  larguraM: number;
  alturaM: number;
  /** Lado do ladrilho do chao (m). 0 = sem. */
  ladrilhoM: number;
  /** Altura do rodape (m). */
  rodapeM: number;
  /** Luminarias no teto: centro (x) e comprimento (m). */
  luminarias: { x: number; comprimentoM: number }[];
  portas?: PortaCorredor[];
  armarios?: FileiraArmarios;
  extintores?: { x: number }[];
  /**
   * Placas na parede do fundo: centro (x), altura do centro (m), tamanho (m),
   * texto e uma seta opcional (+1 aponta para +x, -1 para -x).
   */
  placas?: {
    x: number;
    alturaM: number;
    larguraM: number;
    alturaPlacaM: number;
    texto: string;
    seta?: 1 | -1;
  }[];
  /** Corredores que saem pelo fundo (vao do chao ao teto, de x0 a x1, com `fundoM` de comprimento). */
  aberturas?: { x0: number; x1: number; fundoM: number }[];
  /** Pecas soltas no chao, encostadas na parede do fundo: carrinho, lixeira. */
  lixeiras?: { x: number }[];
  traco: EstiloLinha;
  tracoLeve: EstiloLinha;
};

// ---------- tempo das folhas ----------

const voltaDoTranco = (u: number, tranco: number) => {
  // sai rapido (cubica), passa do ponto `tranco` e volta (meia onda amortecida)
  const base = 1 - Math.pow(1 - u, 3);
  return base + tranco * Math.sin(Math.PI * u) * (1 - u) * 2.2;
};

/** Giro da folha no instante t (graus). */
export const giroFolha = (movimentos: MovimentoFolha[] | undefined, t: number) => {
  let g = 0;
  for (const m of movimentos ?? []) {
    if (t < m.em) break;
    const u = clamp01((t - m.em) / Math.max(1e-3, m.segundos));
    g = g + (m.graus - g) * voltaDoTranco(u, m.tranco ?? 0);
  }
  return g;
};

// ---------- projecao ----------

const pts = (l: { x: number; y: number }[]) =>
  l.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");

export const projecaoCorredor = (c: CorredorStoryboard) => cameraSalas(c.camera);
type Cam = ReturnType<typeof cameraSalas>;

/** Segmento 3D na tela (recortado no plano perto). */
const segmento = (cam: Cam, a: V3, b: V3): [Projetado, Projetado] | null => {
  const p = cam.poligono([a, b]);
  return p.length >= 2 ? [p[0], p[1]] : null;
};

/**
 * Transform SVG de um plano 3D para desenhar detalhes em 2D: origem em `o`,
 * eixo `u` para a direita e `v` para cima (vetores unitarios no mundo).
 * Unidade local = 1 cm, y local para BAIXO. Aproximacao afim (boa para pecas
 * pequenas): use o centro da peca como origem.
 */
export const noPlano = (cam: Cam, o: V3, u: V3, v: V3, meiaM = 0.2): string | null => {
  const s = meiaM;
  const po = cam.P(o.x, o.y, o.z);
  const pu = cam.P(o.x + u.x * s, o.y + u.y * s, o.z + u.z * s);
  const pv = cam.P(o.x + v.x * s, o.y + v.y * s, o.z + v.z * s);
  if (!po || !pu || !pv) return null;
  const L = s * 100;
  const a = (pu.x - po.x) / L;
  const b = (pu.y - po.y) / L;
  const cc = -(pv.x - po.x) / L;
  const d = -(pv.y - po.y) / L;
  return `matrix(${a.toFixed(4)} ${b.toFixed(4)} ${cc.toFixed(4)} ${d.toFixed(4)} ${po.x.toFixed(1)} ${po.y.toFixed(1)})`;
};

const X: V3 = { x: 1, y: 0, z: 0 };
const Y: V3 = { x: 0, y: 1, z: 0 };

/** Retangulo da parede do fundo (x0..x1, y0..y1) como poligono 3D. */
const naParedeFundo = (W: number, x0: number, x1: number, y0: number, y1: number): V3[] => [
  { x: x0, y: y0, z: W },
  { x: x1, y: y0, z: W },
  { x: x1, y: y1, z: W },
  { x: x0, y: y1, z: W },
];

/**
 * Vao (abertura) na tela para quem esta ATRAS da parede do fundo em x, no
 * instante t: o vao da porta ou do armario ABERTO, ou de um corredor do fundo.
 * null = la nao ha vao aberto (quem esta atras nao aparece).
 */
export const vaoNoX = (c: CorredorStoryboard, x: number, t: number): Projetado[] | null => {
  const cam = projecaoCorredor(c);
  const W = c.larguraM;
  for (const p of c.portas ?? []) {
    if (x >= p.x && x <= p.x + p.larguraM)
      return giroFolha(p.movimentos, t) > 0.5
        ? cam.poligono(naParedeFundo(W, p.x, p.x + p.larguraM, -0.4, p.alturaM))
        : null;
  }
  const a = c.armarios;
  if (a) {
    for (let i = 0; i < a.quantos; i++) {
      const x0 = a.x + i * a.larguraM;
      const aberto = !!a.abre && a.abre.indice === i && giroFolha(a.abre.movimentos, t) > 0.5;
      if (x >= x0 && x <= x0 + a.larguraM && !aberto) return null;
      if (x >= x0 && x <= x0 + a.larguraM)
        return cam.poligono(
          naParedeFundo(W, x0 + 0.03, x0 + a.larguraM - 0.03, Math.max(-0.4, a.rodapeM - 0.6), a.rodapeM + a.alturaM - 0.03),
        );
    }
  }
  for (const ab of c.aberturas ?? []) {
    if (x >= ab.x0 && x <= ab.x1) return cam.poligono(naParedeFundo(W, ab.x0, ab.x1, -0.4, c.alturaM));
  }
  return null;
};

// ---------- pecas ----------

type Linha = (a: V3, b: V3, chave: string, cor: string, leve?: boolean) => React.ReactNode;

/** Contorno a lapis de um poligono 3D: um traco por lado. */
const contorno = (linha: Linha, vs: V3[], chave: string, cor: string, leve = false) =>
  vs.map((a, i) => linha(a, vs[(i + 1) % vs.length], `${chave}-${i}`, cor, leve));

/** Folha de porta/armario girando: os 4 cantos no mundo. */
const cantosFolha = (W: number, x0: number, x1: number, y0: number, y1: number, dobradica: "esquerda" | "direita", graus: number) => {
  const a = (graus * Math.PI) / 180;
  const w = x1 - x0;
  const h = dobradica === "esquerda" ? x0 : x1;
  const livre = dobradica === "esquerda" ? h + w * Math.cos(a) : h - w * Math.cos(a);
  const zl = W - w * Math.sin(a);
  // da esquerda para a direita como vista fechada
  const e = dobradica === "esquerda" ? { x: h, z: W } : { x: livre, z: zl };
  const d = dobradica === "esquerda" ? { x: livre, z: zl } : { x: h, z: W };
  return {
    poli: [
      { x: e.x, y: y0, z: e.z },
      { x: d.x, y: y0, z: d.z },
      { x: d.x, y: y1, z: d.z },
      { x: e.x, y: y1, z: e.z },
    ] as V3[],
    /** Eixo da folha (da borda esquerda para a direita, unitario). */
    u: { x: (d.x - e.x) / w, y: 0, z: (d.z - e.z) / w } as V3,
    centro: { x: (e.x + d.x) / 2, y: (y0 + y1) / 2, z: (e.z + d.z) / 2 } as V3,
    esquerda: e,
  };
};

const FolhaPorta: React.FC<{
  c: CorredorStoryboard;
  p: PortaCorredor;
  graus: number;
  linha: Linha;
  chave: string;
}> = ({ c, p, graus, linha, chave }) => {
  const cam = projecaoCorredor(c);
  const W = c.larguraM;
  const f = cantosFolha(W, p.x, p.x + p.larguraM, 0, p.alturaM, p.dobradica, graus);
  const poli = cam.poligono(f.poli);
  if (poli.length < 3) return null;
  // detalhes no plano da folha (cm, origem no centro)
  const tr = noPlano(cam, f.centro, f.u, Y, 0.3);
  const lado = p.dobradica === "esquerda" ? 1 : -1;
  const L = p.larguraM * 100;
  const H = p.alturaM * 100;
  return (
    <g>
      <polygon points={pts(poli)} fill={PALETA.papel} />
      {tr ? (
        <g transform={tr}>
          {p.visor !== false ? (
            <rect x={-L * 0.22} y={-H * 0.36} width={L * 0.44} height={H * 0.2} fill={PALETA.grafiteClaro} />
          ) : null}
          {/* barra de empurrar e macaneta do lado livre */}
          <rect x={lado * L * 0.3 - 4} y={-4} width={8} height={14} fill={PALETA.grafiteEscuro} />
          <rect x={-L * 0.38} y={H * 0.36} width={L * 0.76} height={H * 0.1} fill={PALETA.papelSombra} />
        </g>
      ) : null}
      {contorno(linha, f.poli, `${chave}-folha`, PALETA.grafite)}
    </g>
  );
};

/** Distancia do puxador ate o centro da folha (fracao da largura). */
const L_PUXADOR = 0.4;

const FolhaArmario: React.FC<{
  c: CorredorStoryboard;
  x0: number;
  y0: number;
  y1: number;
  largura: number;
  graus: number;
  dobradica: "esquerda" | "direita";
  numero: number;
  cadeado: boolean;
  linha: Linha;
  chave: string;
}> = ({ c, x0, y0, y1, largura, graus, dobradica, numero, cadeado, linha, chave }) => {
  const cam = projecaoCorredor(c);
  const W = c.larguraM;
  const f = cantosFolha(W, x0, x0 + largura, y0, y1, dobradica, graus);
  // puxador e cadeado do lado livre
  const px = dobradica === "direita" ? -L_PUXADOR : L_PUXADOR;
  const poli = cam.poligono(f.poli);
  if (poli.length < 3) return null;
  const tr = noPlano(cam, f.centro, f.u, Y, 0.3);
  const L = largura * 100;
  const H = (y1 - y0) * 100;
  // venezianas: frestas horizontais no alto e embaixo
  const frestas: number[] = [];
  for (let k = 0; k < 5; k++) frestas.push(-H * 0.42 + k * 7);
  for (let k = 0; k < 4; k++) frestas.push(H * 0.3 + k * 7);
  return (
    <g>
      <polygon points={pts(poli)} fill={PALETA.grafiteClaro} />
      {tr ? (
        <g transform={tr}>
          {frestas.map((y, k) => (
            <rect key={k} x={-L * 0.3} y={y} width={L * 0.6} height={3.2} rx={1.5} fill={PALETA.grafiteEscuro} />
          ))}
          {/* plaquinha do numero */}
          <rect x={-L * 0.16} y={-H * 0.2} width={L * 0.32} height={12} fill={PALETA.papel} />
          <text
            x={0}
            y={-H * 0.2 + 9.6}
            textAnchor="middle"
            fontFamily={FONTES.nunito.familia}
            fontWeight={FONTES.nunito.peso}
            fontSize={10}
            fill={PALETA.grafiteEscuro}
          >
            {numero}
          </text>
          {/* puxador do lado livre */}
          <rect x={px * L - 2.5} y={-10} width={5} height={22} rx={2} fill={PALETA.grafiteEscuro} />
          {cadeado ? (
            <g>
              <path d={`M ${px * L - 6} 16 L ${px * L - 6} 10 Q ${px * L} 2 ${px * L + 6} 10 L ${px * L + 6} 16`} fill="none" stroke={PALETA.grafite} strokeWidth={2.4} />
              <rect x={px * L - 8} y={16} width={16} height={13} rx={2} fill={PALETA.grafite} />
            </g>
          ) : null}
        </g>
      ) : null}
      {contorno(linha, f.poli, `${chave}-folha`, PALETA.grafite)}
    </g>
  );
};

export type FolhaNoCorredor = { d: number; no: React.ReactNode };

/**
 * Folhas ABERTAS (saem da parede): a cena desenha junto com os atores, em
 * ordem de profundidade. Folhas fechadas ficam no fundo (Corredor).
 */
export const useFolhasDoCorredor = (c: CorredorStoryboard): FolhaNoCorredor[] => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return folhas(c, t).filter((f) => f.aberta).map(({ d, no }) => ({ d, no }));
};

const fazLinha = (c: CorredorStoryboard): Linha => {
  const cam = projecaoCorredor(c);
  return (a, b, chave, cor, leve = false) => {
    const s = segmento(cam, a, b);
    if (!s) return null;
    return (
      <LinhaLapis
        key={chave}
        d={`M ${s[0].x.toFixed(1)} ${s[0].y.toFixed(1)} L ${s[1].x.toFixed(1)} ${s[1].y.toFixed(1)}`}
        semente={`${c.semente}-${chave}`}
        estilo={leve ? c.tracoLeve : c.traco}
        cor={cor}
      />
    );
  };
};

const folhas = (c: CorredorStoryboard, t: number) => {
  const cam = projecaoCorredor(c);
  const linha = fazLinha(c);
  const W = c.larguraM;
  const out: { d: number; no: React.ReactNode; aberta: boolean; graus: number }[] = [];
  (c.portas ?? []).forEach((p, i) => {
    const g = giroFolha(p.movimentos, t);
    const f = cantosFolha(W, p.x, p.x + p.larguraM, 0, p.alturaM, p.dobradica, g);
    const pc = cam.P(f.centro.x, 0, f.centro.z);
    out.push({
      d: pc?.d ?? 0,
      aberta: g > 0.5,
      graus: g,
      no: <FolhaPorta key={`porta-${i}`} c={c} p={p} graus={g} linha={linha} chave={`porta-${i}`} />,
    });
  });
  const a = c.armarios;
  if (a) {
    for (let i = 0; i < a.quantos; i++) {
      const g = a.abre && a.abre.indice === i ? giroFolha(a.abre.movimentos, t) : 0;
      const dob = (a.abre && a.abre.indice === i ? a.abre.dobradica : undefined) ?? "direita";
      const x0 = a.x + i * a.larguraM;
      const f = cantosFolha(W, x0, x0 + a.larguraM, a.rodapeM, a.rodapeM + a.alturaM, dob, g);
      const pc = cam.P(f.centro.x, 0, f.centro.z);
      out.push({
        d: pc?.d ?? 0,
        aberta: g > 0.5,
        graus: g,
        no: (
          <FolhaArmario
            key={`armario-${i}`}
            c={c}
            x0={x0}
            y0={a.rodapeM}
            y1={a.rodapeM + a.alturaM}
            largura={a.larguraM}
            graus={g}
            dobradica={dob}
            numero={a.numeroInicial + i}
            cadeado={a.cadeados.includes(i)}
            linha={linha}
            chave={`armario-${i}`}
          />
        ),
      });
    }
  }
  return out;
};

const Extintor: React.FC<{ c: CorredorStoryboard; x: number }> = ({ c, x }) => {
  const cam = projecaoCorredor(c);
  const W = c.larguraM - 0.01;
  const tr = noPlano(cam, { x, y: 0.75, z: W }, X, Y, 0.3);
  const trPlaca = noPlano(cam, { x, y: 1.55, z: W }, X, Y, 0.2);
  if (!tr || !trPlaca) return null;
  return (
    <g>
      <g transform={tr}>
        {/* suporte na parede */}
        <rect x={-11} y={-34} width={22} height={6} fill={PALETA.grafite} />
        {/* cilindro: corpo escuro, faixa clara do rotulo, gatilho e mangueira */}
        <rect x={-10} y={-30} width={20} height={56} rx={8} fill={PALETA.grafiteEscuro} />
        <rect x={-10} y={-8} width={20} height={14} fill={PALETA.grafiteClaro} />
        <rect x={-4} y={-40} width={8} height={10} fill={PALETA.grafite} />
        <path d="M -2 -40 L -12 -44 L -14 -40" fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={2.5} />
        <path d="M 4 -38 Q 18 -36 16 -10 L 15 10" fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={3} />
      </g>
      {/* placa EXTINTOR acima */}
      <g transform={trPlaca}>
        <rect x={-22} y={-14} width={44} height={28} fill={PALETA.grafiteEscuro} />
        <path d="M -6 8 L -6 -4 Q 0 -10 6 -4 L 6 8 Z" fill={PALETA.papel} />
      </g>
    </g>
  );
};

const Placa: React.FC<{ c: CorredorStoryboard; p: NonNullable<CorredorStoryboard["placas"]>[number] }> = ({ c, p }) => {
  const cam = projecaoCorredor(c);
  const tr = noPlano(cam, { x: p.x, y: p.alturaM, z: c.larguraM - 0.01 }, X, Y, Math.max(0.2, p.larguraM / 2));
  if (!tr) return null;
  const L = p.larguraM * 100;
  const H = p.alturaPlacaM * 100;
  const fs = H * 0.5;
  const seta = p.seta ?? 0;
  const xt = seta ? -seta * H * 0.35 : 0;
  return (
    <g transform={tr}>
      <rect x={-L / 2} y={-H / 2} width={L} height={H} fill={PALETA.grafiteEscuro} />
      <rect x={-L / 2 + 3} y={-H / 2 + 3} width={L - 6} height={H - 6} fill="none" stroke={PALETA.papel} strokeWidth={1.5} />
      <text
        x={xt}
        y={fs * 0.36}
        textAnchor="middle"
        fontFamily={FONTES.nunito.familia}
        fontWeight={FONTES.nunito.peso}
        fontSize={fs}
        fill={PALETA.papel}
      >
        {p.texto}
      </text>
      {seta ? (
        <path
          d={`M ${seta * (L / 2 - H * 0.75)} 0 L ${seta * (L / 2 - H * 0.2)} 0`}
          fill="none"
          stroke={PALETA.papel}
          strokeWidth={H * 0.12}
        />
      ) : null}
      {seta ? (
        <path
          d={`M ${seta * (L / 2 - H * 0.42)} ${-H * 0.2} L ${seta * (L / 2 - H * 0.16)} 0 L ${seta * (L / 2 - H * 0.42)} ${H * 0.2} Z`}
          fill={PALETA.papel}
        />
      ) : null}
    </g>
  );
};

const Lixeira: React.FC<{ c: CorredorStoryboard; x: number; linha: Linha; chave: string }> = ({ c, x, linha, chave }) => {
  const cam = projecaoCorredor(c);
  const W = c.larguraM;
  const r = 0.2;
  const z0 = W - 2 * r - 0.02;
  const z1 = W - 0.02;
  const h = 0.6;
  // caixa: tampa (de cima) e frente (para o corredor)
  const frente: V3[] = [
    { x: x - r, y: 0, z: z0 },
    { x: x + r, y: 0, z: z0 },
    { x: x + r, y: h, z: z0 },
    { x: x - r, y: h, z: z0 },
  ];
  const tampa: V3[] = [
    { x: x - r, y: h, z: z0 },
    { x: x + r, y: h, z: z0 },
    { x: x + r, y: h, z: z1 },
    { x: x - r, y: h, z: z1 },
  ];
  const lado: V3[] = [
    { x: x - r, y: 0, z: z0 },
    { x: x - r, y: 0, z: z1 },
    { x: x - r, y: h, z: z1 },
    { x: x - r, y: h, z: z0 },
  ];
  return (
    <g>
      <polygon points={pts(cam.poligono(lado))} fill={PALETA.grafite} />
      <polygon points={pts(cam.poligono(frente))} fill={PALETA.grafiteClaro} />
      <polygon points={pts(cam.poligono(tampa))} fill={PALETA.grafite} />
      {contorno(linha, frente, `${chave}-frente`, PALETA.grafiteEscuro)}
      {contorno(linha, tampa, `${chave}-tampa`, PALETA.grafiteEscuro)}
    </g>
  );
};

// ---------- o corredor ----------

/**
 * Planos do corredor onde ficam as pecas paradas. Com a camera so andando em x
 * (travelling, yaw e pitch fixos), a imagem de um PLANO muda por uma transformacao
 * AFIM: as pecas sao desenhadas uma vez com a camera de referencia e, por quadro,
 * so ganham um `transform` (ver `afimDoPlano`).
 */
type PlanoCorredor = { eixo: "y" | "z"; valor: number };

/**
 * Afim (matrix SVG) que leva o desenho de um plano visto pela camera `de` para o
 * mesmo plano visto pela camera `para`: resolvida por 3 pontos do plano perto da
 * camera e conferida num 4o ponto e em mais um longe (erro < 0,5 px). null = nao e
 * afim para este plano (ex.: a camera girou): o plano volta a ser reprojetado.
 */
const afimDoPlano = (de: CorredorStoryboard, para: CorredorStoryboard, pl: PlanoCorredor): string | null => {
  const ca = projecaoCorredor(de);
  const cb = projecaoCorredor(para);
  const cx = para.camera.x;
  const W = para.larguraM;
  const H = para.alturaM;
  const ponto = (u: number, v: number): V3 =>
    pl.eixo === "y" ? { x: cx + u, y: pl.valor, z: v * W } : { x: cx + u, y: v * H, z: pl.valor };
  const amostras: [number, number][] = [
    [-1, 0.2],
    [1, 0.2],
    [0, 0.9],
    [0.5, 0.55],
    [-6, 0.6],
    [7, 0.3],
  ];
  const pa: Projetado[] = [];
  const pb: Projetado[] = [];
  for (const [u, v] of amostras) {
    const q = ponto(u, v);
    const a = ca.P(q.x, q.y, q.z);
    const b = cb.P(q.x, q.y, q.z);
    if (!a || !b) return null;
    pa.push(a);
    pb.push(b);
  }
  // x' = m0 x + m2 y + m4 ; y' = m1 x + m3 y + m5 (3 primeiros pontos)
  const [p0, p1, p2] = pa;
  const det = (p1.x - p0.x) * (p2.y - p0.y) - (p2.x - p0.x) * (p1.y - p0.y);
  if (Math.abs(det) < 1e-6) return null;
  const resolve = (k: "x" | "y") => {
    const d1 = pb[1][k] - pb[0][k];
    const d2 = pb[2][k] - pb[0][k];
    const a = (d1 * (p2.y - p0.y) - d2 * (p1.y - p0.y)) / det;
    const c = ((p1.x - p0.x) * d2 - (p2.x - p0.x) * d1) / det;
    return { a, c, e: pb[0][k] - a * p0.x - c * p0.y };
  };
  const mx = resolve("x");
  const my = resolve("y");
  for (let i = 3; i < pa.length; i++) {
    const ex = mx.a * pa[i].x + mx.c * pa[i].y + mx.e - pb[i].x;
    const ey = my.a * pa[i].x + my.c * pa[i].y + my.e - pb[i].y;
    if (Math.hypot(ex, ey) > 0.5) return null;
  }
  return `matrix(${mx.a} ${my.a} ${mx.c} ${my.c} ${mx.e} ${my.e})`;
};

/** As pecas paradas do corredor, por plano, projetadas pela camera de `c`. */
const partesParadas = (c: CorredorStoryboard) => {
  const cam = projecaoCorredor(c);
  const linha = fazLinha(c);
  const W = c.larguraM;
  const H = c.alturaM;
  const { xMin, xMax } = c;
  const poli = (vs: V3[], cor: string, chave: string) => {
    const p = cam.poligono(vs);
    return p.length >= 3 ? <polygon key={chave} points={pts(p)} fill={cor} /> : null;
  };

  // pedacos da parede do fundo (as aberturas sao vaos do chao ao teto)
  const abs = [...(c.aberturas ?? [])].sort((a, b) => a.x0 - b.x0);
  const pedacos: [number, number][] = [];
  let x = xMin;
  for (const a of abs) {
    pedacos.push([x, a.x0]);
    x = a.x1;
  }
  pedacos.push([x, xMax]);

  // ladrilho do chao
  const ladrilho: React.ReactNode[] = [];
  if (c.ladrilhoM > 0) {
    const L = c.ladrilhoM;
    for (let z = L, k = 0; z < W - 1e-3; z += L, k++)
      ladrilho.push(linha({ x: xMin, y: 0, z }, { x: xMax, y: 0, z }, `chao-z-${k}`, PALETA.grafiteClaro, true));
    for (let xx = Math.ceil(xMin / L) * L, k = 0; xx < xMax; xx += L, k++)
      ladrilho.push(linha({ x: xx, y: 0, z: 0 }, { x: xx, y: 0, z: W }, `chao-x-${k}`, PALETA.grafiteClaro, true));
  }
  const a = c.armarios;

  /* corredores do fundo (o T): por tras da parede, vistos pelo vao (varios planos) */
  const aberturas = abs.map((ab, i) => {
    const z1 = W + ab.fundoM;
    return (
      <g key={`ab-${i}`}>
        {poli([{ x: ab.x0, y: H, z: W }, { x: ab.x1, y: H, z: W }, { x: ab.x1, y: H, z: z1 }, { x: ab.x0, y: H, z: z1 }], PALETA.papelSombra, `ab-teto-${i}`)}
        {poli([{ x: ab.x0, y: 0, z: W }, { x: ab.x1, y: 0, z: W }, { x: ab.x1, y: 0, z: z1 }, { x: ab.x0, y: 0, z: z1 }], PALETA.papel, `ab-chao-${i}`)}
        {poli([{ x: ab.x0, y: 0, z: W }, { x: ab.x0, y: 0, z: z1 }, { x: ab.x0, y: H, z: z1 }, { x: ab.x0, y: H, z: W }], PALETA.papel, `ab-esq-${i}`)}
        {poli([{ x: ab.x1, y: 0, z: W }, { x: ab.x1, y: 0, z: z1 }, { x: ab.x1, y: H, z: z1 }, { x: ab.x1, y: H, z: W }], PALETA.papel, `ab-dir-${i}`)}
        {poli(naParedeFundo(z1, ab.x0, ab.x1, 0, H), PALETA.grafiteClaro, `ab-fim-${i}`)}
        {/* porta escura la no fim */}
        {poli(naParedeFundo(z1 - 0.01, (ab.x0 + ab.x1) / 2 - 0.45, (ab.x0 + ab.x1) / 2 + 0.45, 0, 2.05), PALETA.grafite, `ab-porta-${i}`)}
        {linha({ x: ab.x0, y: 0, z: W }, { x: ab.x0, y: 0, z: z1 }, `ab-${i}-pe-e`, PALETA.grafite)}
        {linha({ x: ab.x1, y: 0, z: W }, { x: ab.x1, y: 0, z: z1 }, `ab-${i}-pe-d`, PALETA.grafite)}
        {linha({ x: ab.x0, y: H, z: W }, { x: ab.x0, y: H, z: z1 }, `ab-${i}-teto-e`, PALETA.grafite, true)}
        {linha({ x: ab.x1, y: H, z: W }, { x: ab.x1, y: H, z: z1 }, `ab-${i}-teto-d`, PALETA.grafite, true)}
        {contorno(linha, naParedeFundo(z1, ab.x0, ab.x1, 0, H), `ab-${i}-fim`, PALETA.grafite, true)}
        {/* uma luminaria no meio do corredor do fundo */}
        {poli(
          [
            { x: (ab.x0 + ab.x1) / 2 - 0.15, y: H - 0.01, z: W + ab.fundoM * 0.35 },
            { x: (ab.x0 + ab.x1) / 2 + 0.15, y: H - 0.01, z: W + ab.fundoM * 0.35 },
            { x: (ab.x0 + ab.x1) / 2 + 0.15, y: H - 0.01, z: W + ab.fundoM * 0.65 },
            { x: (ab.x0 + ab.x1) / 2 - 0.15, y: H - 0.01, z: W + ab.fundoM * 0.65 },
          ],
          PALETA.branco,
          `ab-luz-${i}`,
        )}
      </g>
    );
  });

  const teto = poli([{ x: xMin, y: H, z: 0 }, { x: xMax, y: H, z: 0 }, { x: xMax, y: H, z: W }, { x: xMin, y: H, z: W }], PALETA.papelSombra, "teto");
  const perto = poli([{ x: xMin, y: 0, z: 0 }, { x: xMax, y: 0, z: 0 }, { x: xMax, y: H, z: 0 }, { x: xMin, y: H, z: 0 }], PALETA.papelSombra, "perto");
  const chao = (
    <>
      {poli([{ x: xMin, y: 0, z: 0 }, { x: xMax, y: 0, z: 0 }, { x: xMax, y: 0, z: W }, { x: xMin, y: 0, z: W }], PALETA.papel, "chao")}
      {ladrilho}
    </>
  );
  const fundo = pedacos.map(([x0, x1], i) =>
    x1 - x0 > 1e-3 ? (
      <g key={`fundo-${i}`}>
        {poli(naParedeFundo(W, x0, x1, 0, H), PALETA.papelSombra, `fundo-${i}`)}
        {/* rodape */}
        {poli(naParedeFundo(W - 0.005, x0, x1, 0, c.rodapeM), PALETA.grafiteClaro, `rodape-${i}`)}
        {linha({ x: x0, y: c.rodapeM, z: W }, { x: x1, y: c.rodapeM, z: W }, `rodape-${i}`, PALETA.grafite, true)}
        {linha({ x: x0, y: 0, z: W }, { x: x1, y: 0, z: W }, `pe-fundo-${i}`, PALETA.grafite)}
        {linha({ x: x0, y: H, z: W }, { x: x1, y: H, z: W }, `topo-fundo-${i}`, PALETA.grafite)}
        {/* quinas do vao */}
        {i > 0 ? linha({ x: x0, y: 0, z: W }, { x: x0, y: H, z: W }, `quina-e-${i}`, PALETA.grafite) : null}
        {i < pedacos.length - 1 ? linha({ x: x1, y: 0, z: W }, { x: x1, y: H, z: W }, `quina-d-${i}`, PALETA.grafite) : null}
      </g>
    ) : null,
  );
  /* rodape e quinas da parede de perto (quando aparece) */
  const pertoLinhas = (
    <>
      {linha({ x: xMin, y: 0, z: 0 }, { x: xMax, y: 0, z: 0 }, "pe-perto", PALETA.grafite)}
      {linha({ x: xMin, y: H, z: 0 }, { x: xMax, y: H, z: 0 }, "topo-perto", PALETA.grafite)}
    </>
  );
  /* luminarias no teto */
  const luminarias = c.luminarias.map((l, i) => {
    const vs: V3[] = [
      { x: l.x - l.comprimentoM / 2, y: H - 0.005, z: W / 2 - 0.18 },
      { x: l.x + l.comprimentoM / 2, y: H - 0.005, z: W / 2 - 0.18 },
      { x: l.x + l.comprimentoM / 2, y: H - 0.005, z: W / 2 + 0.18 },
      { x: l.x - l.comprimentoM / 2, y: H - 0.005, z: W / 2 + 0.18 },
    ];
    return (
      <g key={`luz-${i}`}>
        {poli(vs, PALETA.branco, `luz-${i}`)}
        {contorno(linha, vs, `luz-${i}`, PALETA.grafite, true)}
        {linha(
          { x: l.x - l.comprimentoM / 2, y: H - 0.005, z: W / 2 },
          { x: l.x + l.comprimentoM / 2, y: H - 0.005, z: W / 2 },
          `luz-meio-${i}`,
          PALETA.grafiteClaro,
          true,
        )}
      </g>
    );
  });
  /* portas (batente, vao escuro e plaquinha) e armarios (corpo, rodape, vaos e cabides) */
  const naParede = (
    <>
      {(c.portas ?? []).map((p, i) => {
        const vao = naParedeFundo(W, p.x, p.x + p.larguraM, 0, p.alturaM);
        const bat = naParedeFundo(W, p.x - 0.07, p.x + p.larguraM + 0.07, 0, p.alturaM + 0.07);
        const trPlaca = p.placa ? noPlano(cam, { x: p.x + p.larguraM / 2, y: p.alturaM + 0.25, z: W - 0.005 }, X, Y, 0.25) : null;
        return (
          <g key={`vao-${i}`}>
            {poli(bat, PALETA.grafiteClaro, `bat-${i}`)}
            {poli(vao, PALETA.grafiteEscuro, `vao-${i}`)}
            {contorno(linha, bat.slice(0, 4), `bat-${i}`, PALETA.grafite)}
            {trPlaca ? (
              <g transform={trPlaca}>
                <rect x={-26} y={-9} width={52} height={18} fill={PALETA.papel} stroke={PALETA.grafite} strokeWidth={1.5} />
                <text
                  x={0}
                  y={5}
                  textAnchor="middle"
                  fontFamily={FONTES.nunito.familia}
                  fontWeight={FONTES.nunito.peso}
                  fontSize={13}
                  fill={PALETA.grafiteEscuro}
                >
                  {p.placa}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      {a ? (
        <g>
          {poli(naParedeFundo(W - 0.004, a.x - 0.03, a.x + a.quantos * a.larguraM + 0.03, 0, a.rodapeM + a.alturaM + 0.03), PALETA.grafite, "arm-corpo")}
          {poli(naParedeFundo(W - 0.006, a.x, a.x + a.quantos * a.larguraM, 0, a.rodapeM), PALETA.grafiteEscuro, "arm-rodape")}
          {Array.from({ length: a.quantos }, (_, i) => {
            const x0 = a.x + i * a.larguraM;
            const vao = naParedeFundo(W - 0.008, x0 + 0.02, x0 + a.larguraM - 0.02, a.rodapeM, a.rodapeM + a.alturaM - 0.02);
            const cabide = linha(
              { x: x0 + a.larguraM * 0.3, y: a.rodapeM + a.alturaM * 0.8, z: W - 0.01 },
              { x: x0 + a.larguraM * 0.7, y: a.rodapeM + a.alturaM * 0.8, z: W - 0.01 },
              `arm-cabide-${i}`,
              PALETA.grafite,
              true,
            );
            return (
              <g key={`arm-${i}`}>
                {poli(vao, PALETA.grafiteEscuro, `arm-vao-${i}`)}
                {cabide}
              </g>
            );
          })}
          {contorno(linha, naParedeFundo(W - 0.004, a.x - 0.03, a.x + a.quantos * a.larguraM + 0.03, 0, a.rodapeM + a.alturaM + 0.03), "arm-corpo", PALETA.grafiteEscuro)}
        </g>
      ) : null}
    </>
  );
  /* extintores e placas (na parede do fundo, por cima das folhas fechadas) */
  const naParedeFrente = (
    <>
      {(c.extintores ?? []).map((e, i) => (
        <Extintor key={`ext-${i}`} c={c} x={e.x} />
      ))}
      {(c.placas ?? []).map((p, i) => (
        <Placa key={`placa-${i}`} c={c} p={p} />
      ))}
    </>
  );
  /* lixeiras (caixas: varios planos) */
  const lixeiras = (c.lixeiras ?? []).map((l, i) => (
    <Lixeira key={`lixo-${i}`} c={c} x={l.x} linha={linha} chave={`lixo-${i}`} />
  ));
  return { aberturas, teto, perto, chao, fundo, pertoLinhas, luminarias, naParede, naParedeFrente, lixeiras };
};
type PartesParadas = ReturnType<typeof partesParadas>;
type GrupoPlano = Exclude<keyof PartesParadas, "aberturas" | "lixeiras">;
const PLANOS: Record<GrupoPlano, (c: CorredorStoryboard) => PlanoCorredor> = {
  teto: (c) => ({ eixo: "y", valor: c.alturaM }),
  luminarias: (c) => ({ eixo: "y", valor: c.alturaM - 0.005 }),
  perto: () => ({ eixo: "z", valor: 0 }),
  pertoLinhas: () => ({ eixo: "z", valor: 0 }),
  chao: () => ({ eixo: "y", valor: 0 }),
  fundo: (c) => ({ eixo: "z", valor: c.larguraM }),
  naParede: (c) => ({ eixo: "z", valor: c.larguraM }),
  naParedeFrente: (c) => ({ eixo: "z", valor: c.larguraM }),
};

/**
 * Corredor (tudo o que fica parado na parede, no chao e no teto) + folhas FECHADAS.
 * `referencia` (opcional, travelling): o mesmo corredor com a camera de referencia.
 * As pecas paradas sao desenhadas UMA vez com ela (memo) e cada plano ganha por
 * quadro so a afim da referencia para a camera atual; o que nao for afim (planos
 * de lado, lixeiras, o T) e reprojetado como antes. Sem `referencia`, tudo e
 * projetado direto pela camera do corredor (camera fixa: o mesmo de sempre).
 */
export const Corredor: React.FC<{ corredor: CorredorStoryboard; referencia?: CorredorStoryboard }> = ({
  corredor: c,
  referencia,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ref = referencia ?? c;
  const paradas = useMemo(() => partesParadas(ref), [ref]);
  const mesmaCamera = !referencia || referencia.camera === c.camera;
  const transformacoes = useMemo(() => {
    const out = {} as Record<GrupoPlano, string | null>;
    for (const k of Object.keys(PLANOS) as GrupoPlano[])
      out[k] = mesmaCamera ? "" : afimDoPlano(ref, c, PLANOS[k](c));
    return out;
  }, [ref, c, mesmaCamera]);
  const precisaDiretas =
    !mesmaCamera &&
    ((Object.values(transformacoes).some((v) => v === null)) ||
      (c.aberturas ?? []).length > 0 ||
      (c.lixeiras ?? []).length > 0);
  const diretas = useMemo(() => (precisaDiretas ? partesParadas(c) : null), [precisaDiretas, c]);
  const grupo = (k: GrupoPlano) => {
    const tr = transformacoes[k];
    if (tr === "") return paradas[k];
    if (tr === null) return diretas ? diretas[k] : null;
    return <g transform={tr}>{paradas[k]}</g>;
  };
  const semPlano = (k: "aberturas" | "lixeiras") => (mesmaCamera ? paradas[k] : diretas ? diretas[k] : null);

  // folhas: as que estao rente a parede (0 grau) tambem sao pecas paradas do plano
  // do fundo; so as que estao girando sao reprojetadas por quadro
  const folhasParadas = useMemo(
    () =>
      folhas(
        {
          ...ref,
          portas: (ref.portas ?? []).map((p) => ({ ...p, movimentos: [] })),
          armarios: ref.armarios && ref.armarios.abre ? { ...ref.armarios, abre: { ...ref.armarios.abre, movimentos: [] } } : ref.armarios,
        },
        0,
      ),
    [ref],
  );
  const trFundo = transformacoes.naParede;
  const fechadas = folhas(c, t)
    .map((f, i) => ({ ...f, i }))
    .filter((f) => !f.aberta)
    .map((f) => {
      if (f.graus !== 0 || trFundo === null) return f.no;
      const parada = folhasParadas[f.i].no;
      return trFundo === "" ? parada : (
        <g key={`fp-${f.i}`} transform={trFundo}>
          {parada}
        </g>
      );
    });

  return (
    <g>
      {semPlano("aberturas")}
      {/* teto, parede de perto, chao e parede do fundo */}
      {grupo("teto")}
      {grupo("perto")}
      {grupo("chao")}
      {grupo("fundo")}
      {grupo("pertoLinhas")}
      {grupo("luminarias")}
      {grupo("naParede")}
      {/* folhas fechadas (rente a parede) */}
      {fechadas}
      {grupo("naParedeFrente")}
      {semPlano("lixeiras")}
    </g>
  );
};
