import React from "react";
import {
  continueRender,
  delayRender,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { PALETA } from "../../estilo/paleta";
import { PROPORCOES } from "../boneco/proporcoes";
import { LinhaLapis } from "../traco/LinhaLapis";

// As salas amarelas, versao "foto" (ep. 3). Referencia:
// public/referencias/backrooms-referencia.png.
//
// EXCECAO DELIBERADA as regras de estilo (HISTORIA.md, Paleta): este e o unico
// lugar da serie que NAO parece desenhado a lapis. Aqui pode: degrade (escuro
// com a distancia, sombras suaves no pe das paredes), granulado e vinheta de
// VHS. Nao ha contorno de lapis no cenario. As cores continuam sendo so tokens
// da paleta (`salasOliva*`); os degrades sao a mesma cor com opacidade
// diferente. O unico vermelho e a porta.
//
// Modelo: camera 3D simples (posicao, giro para os lados `yawGraus`, inclinacao
// `pitchGraus`). Mundo em METROS: x para a direita, y para cima (0 = carpete),
// z para o fundo. As paredes sao BLOCOS (caixas do chao ao teto) que avancam e
// recuam; um padrao de blocos se repete em x (salas sem fim para o lado).
// Cada poligono e recortado no plano perto da camera. O escuro da distancia e
// um degrade EXATO em cada superficie (numa superficie plana, 1/profundidade
// varia linearmente na tela: o degrade segue essa direcao).
// Pintura: chao e teto, depois blocos e "atores" (o Teo) do mais longe para o
// mais perto. De cima (`semTeto`), o teto some e aparece o topo das paredes.
//
// Tudo e funcao do frame: as luzes falham com random(semente) e o granulado usa
// o numero do frame como semente.

type Pt = { x: number; y: number };
type V3 = { x: number; y: number; z: number };

export type CameraSalas = {
  /** Posicao da camera (m). `olhoM` = altura. */
  x: number;
  z: number;
  olhoM: number;
  /** Giro para a direita (graus; 0 = olhando para o fundo, +z). */
  yawGraus?: number;
  /** Inclinacao (graus; negativo = olhando para baixo, -90 = de cima). */
  pitchGraus?: number;
  /** Distancia focal (px do palco) e o centro da imagem na tela. */
  focoPx: number;
  centro: Pt;
};

export type BlocoSalas = { x0: number; x1: number; z0: number; z1: number };

/** Uma face de um bloco fixo: frente (z0), fundo (z1), esquerda (x0), direita (x1). */
export type FaceSalas = {
  bloco: number;
  face: "frente" | "fundo" | "esquerda" | "direita";
};

export type SalasOlivaStoryboard = {
  semente: string;
  camera: CameraSalas;
  /** Altura do teto (m). */
  tetoM: number;
  /** Ate onde o chao e o teto vao (m). */
  limites: { xMin: number; xMax: number; zMin: number; zMax: number };
  /** Blocos fixos (os indices valem para buracos e marcas). */
  blocos: BlocoSalas[];
  /** Salas sem fim para o lado: estes blocos se repetem a cada `aCadaM` metros em x. */
  padrao?: { blocos: BlocoSalas[]; aCadaM: number; xDe: number; xAte: number };
  /** So o que esta ate esta distancia (m, em x e z) da camera e desenhado. */
  janelaM: number;
  /**
   * Escuro com a distancia: opacidade = max * (1 - e^(-profundidade / distanciaM)).
   * `exata`: o degrade segue a profundidade de verdade com a camera girada ou
   * inclinada. O calculo padrao (antigo) tem o sinal do componente vertical
   * trocado: com a camera alinhada a um eixo e pitch 0 da o mesmo quadro, mas
   * fora disso clareia o chao e o teto (e PULA quando a camera sai do eixo).
   * Opcional para nao mudar os planos ja aprovados; use em camera que gira.
   */
  nevoa: { distanciaM: number; max: number; exata?: boolean };
  /** Escuro geral do cenario (0 = normal, 1 = preto). */
  escuro: number;
  /** De cima: sem teto (e sem os paineis); o topo das paredes aparece. */
  semTeto?: boolean;
  teto: { placaM: { x: number; z: number }; rejunteOpacidade: number };
  luzes: {
    fileiras?: { x: number; zDe: number; zAte: number; passoM: number }[];
    grade?: {
      xDe: number;
      xAte: number;
      passoX: number;
      zDe: number;
      zAte: number;
      passoZ: number;
    };
    painelM: { x: number; z: number };
    apagadas?: number[];
    instaveis?: number[];
    fracaoApagadas?: number;
    fracaoInstaveis?: number;
    /**
     * Falhas aleatorias das instaveis. `relogioSegundos`: somado ao relogio das
     * falhas (com a duracao da cena anterior, o mesmo lugar continua igual no corte).
     */
    zumbido?: { porSegundo: number; chance: number; relogioSegundos?: number };
    /**
     * Janelas em que as luzes instaveis piscam forte. `escurecer`: nas piscadas
     * o lugar inteiro escurece junto (0 = so os paineis).
     */
    piscadas?: {
      em: number;
      segundos: number;
      porSegundo: number;
      chance: number;
      escurecer?: number;
    }[];
    /** Luz amarelada no carpete embaixo de cada luz acesa. */
    brilho: { raioM: number; opacidade: number };
  };
  /** Sombra no pe da parede (na parede e no carpete). */
  sombras: { peM: number; peOpacidade: number };
  /** Textura bem sutil do papel de parede (faixas verticais quase invisiveis). */
  papel: { faixaM: number; opacidade: number };
  /** A porta vermelha numa parede de frente (z), sem macaneta deste lado. */
  porta?: PortaSalasOliva;
  /** Buracos baixos na parede (para o Teo se esconder). `u` = metros ao longo da face. */
  buracos?: (FaceSalas & {
    u: number;
    larguraM: number;
    alturaM: number;
    semente: string;
    /** Olhos de alguem escondido la dentro (a partir de `de`, segundos da cena). */
    olhos?: {
      de: number;
      semente: string;
      /** Tempo para aparecer (s). */
      apareceSegundos: number;
      /** Sorteios de piscada por segundo e a chance de cada um. */
      piscadas: { porSegundo: number; chance: number };
      /** Somem a partir daqui (ele sai do buraco), segundos da cena. */
      ate?: number;
      /** Altura dos olhos (m, do chao). */
      alturaM: number;
      /** Janelas em que ele aperta os olhos (fechados), segundos da cena. */
      fechadosEntre?: { de: number; ate: number }[];
      /** A cada quantos segundos o olhar muda de lado. */
      trocaOlharSegundos: number;
      /** Tamanho de cada olho (raios, m) e distancia do centro ate cada olho (m). */
      tamanhoM: { rx: number; ry: number; afastamento: number };
    };
  })[];
  /** Sorrisos no escuro (a entidade de longe). */
  sorrisos?: SorrisoSalas[];
  /** X riscados a lapis. `idade` 0 = recente, 1 = velho (apagado, borrado). */
  marcas?: (FaceSalas & {
    u: number;
    v: number;
    tamanhoM: number;
    idade: number;
    semente: string;
    /**
     * "x" (padrao), "seta" (aponta ao longo da face: `sentido` 1 = +u, -1 = -u)
     * ou "contorno": retangulo de fita azul colada (centro em `u`, do chao ate
     * `alturaM`, `larguraM` de largura, fita de `fitaM`); `tamanhoM`/`idade` nao valem.
     */
    forma?: "x" | "seta" | "contorno";
    sentido?: 1 | -1;
    larguraM?: number;
    alturaM?: number;
    fitaM?: number;
  })[];
};

/**
 * Um sorriso no escuro (a entidade, de longe): dois olhos claros e uma fileira de
 * dentes, sem rosto em volta, sempre de frente para a camera, num ponto do mundo
 * (entra na ordem de pintura: parede na frente esconde). Brilha com um halo.
 */
export type SorrisoSalas = {
  semente: string;
  /** Centro (m) e largura do sorriso (m). */
  x: number;
  y: number;
  z: number;
  larguraM: number;
  /** Aparece devagar a partir de `de` (em `entraSegundos`) e some de uma vez em `ate` (segundos da cena). */
  de: number;
  ate: number;
  entraSegundos: number;
  opacidade: number;
  /** Halo (desfoque em fracao da largura) e quanto ele brilha. */
  halo: { desfoque: number; opacidade: number };
  /** Treme a luz: sorteios por segundo e a chance de cada um apagar um pouco. */
  tremula: { porSegundo: number; chance: number; baixa: number };
  /** Dentes em cima e embaixo. */
  dentes: { cima: number; baixo: number };
};

export type PortaSalasOliva = {
  x: number;
  z: number;
  larguraM: number;
  alturaM: number;
  batidas?: {
    em: number;
    limite: number;
    frequencia: number;
    amortecimento: number;
  }[];
};

/** Algo desenhado no meio do cenario, na ordem certa de profundidade (o Teo). */
export type AtorSalas = {
  x: number;
  y: number;
  z: number;
  no: React.ReactNode;
  /**
   * Entrando num buraco (indice em `buracos`): desenhado junto com a parede, so
   * aparece pela abertura (e embaixo dela), escurecendo (`escuro` 0-1) la dentro.
   */
  noBuraco?: { indice: number; escuro: number };
  /** Desenhado por cima de tudo (ex.: atravessando a parede, ja recortado por quem chama). */
  porCima?: boolean;
};

// ---------- camera ----------

const PERTO = 0.12;

export type Projetado = Pt & { d: number };

/** Base da camera: projeta pontos do mundo na tela (d = profundidade). */
export const cameraSalas = (c: CameraSalas) => {
  const yaw = ((c.yawGraus ?? 0) * Math.PI) / 180;
  const pit = ((c.pitchGraus ?? 0) * Math.PI) / 180;
  const f = {
    x: Math.sin(yaw) * Math.cos(pit),
    y: Math.sin(pit),
    z: Math.cos(yaw) * Math.cos(pit),
  };
  const r = { x: Math.cos(yaw), y: 0, z: -Math.sin(yaw) };
  const u = {
    x: -Math.sin(yaw) * Math.sin(pit),
    y: Math.cos(pit),
    z: -Math.cos(yaw) * Math.sin(pit),
  };
  const pos = { x: c.x, y: c.olhoM, z: c.z };
  const local = (p: V3): V3 => {
    const d = { x: p.x - pos.x, y: p.y - pos.y, z: p.z - pos.z };
    return {
      x: d.x * r.x + d.y * r.y + d.z * r.z,
      y: d.x * u.x + d.y * u.y + d.z * u.z,
      z: d.x * f.x + d.y * f.y + d.z * f.z,
    };
  };
  const tela = (l: V3): Projetado => ({
    x: c.centro.x + (c.focoPx * l.x) / l.z,
    y: c.centro.y - (c.focoPx * l.y) / l.z,
    d: l.z,
  });
  /** Ponto na tela (null = atras da camera). */
  const P = (x: number, y: number, z: number): Projetado | null => {
    const l = local({ x, y, z });
    return l.z > PERTO ? tela(l) : null;
  };
  /** Poligono recortado no plano perto (pode sumir). */
  const poligono = (vs: V3[]): Projetado[] => {
    const ls = vs.map(local);
    const out: V3[] = [];
    for (let i = 0; i < ls.length; i++) {
      const a = ls[i];
      const b = ls[(i + 1) % ls.length];
      const ina = a.z > PERTO;
      const inb = b.z > PERTO;
      if (ina) out.push(a);
      if (ina !== inb) {
        const k = (PERTO - a.z) / (b.z - a.z);
        out.push({
          x: a.x + (b.x - a.x) * k,
          y: a.y + (b.y - a.y) * k,
          z: PERTO,
        });
      }
    }
    return out.map(tela);
  };
  return { P, poligono, pos, foco: c.focoPx };
};

/** Altura do Teo em pe, da sola ao topo do cabelo, em px do boneco (escala 1), pelas proporcoes fixas. */
const PR = PROPORCOES;
export const ALTURA_TEO_PX =
  PR.quadrilAltura +
  PR.tronco.altura +
  PR.pescoco +
  PR.cabecaRaio -
  PR.cabecaSobrePescoco +
  Math.max(...PR.cabelo.pontas.map((q) => -q.y));

/** Onde fica um ponto do carpete na tela e quantos px vale um metro ali (de frente). */
export const pontoNoChao = (s: SalasOlivaStoryboard, x: number, z: number) => {
  const cam = cameraSalas(s.camera);
  const p = cam.P(x, 0, z) ?? { x: 0, y: 0, d: 1 };
  return { x: p.x, y: p.y, pxPorMetro: s.camera.focoPx / p.d };
};

/** Escala do boneco para o Teo ter `alturaM` metros pisando em (x, z). */
export const escalaTeoNoChao = (
  s: SalasOlivaStoryboard,
  z: number,
  alturaM = 1.75,
  x = s.camera.x,
) => (pontoNoChao(s, x, z).pxPorMetro * alturaM) / ALTURA_TEO_PX;

const pts = (l: Pt[]) =>
  l.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");

// ---------- cenario ----------

/** Papel de parede (faixas quase invisiveis): so nas faces a menos disto da camera (m). */
const PAPEL_ATE_M = 8;
/** Sombras do pe da parede: alem disto (m), em pedacos de 4 m em vez de 1 m. */
const PEDACO_LONGE_M = 8;

/** Margem (px) fora da tela antes de um bloco deixar de ser desenhado. */
const FOLGA_QUADRO_PX = 300;

/** VHS: o granulado e desenhado nesta fracao da resolucao e ampliado. */
const GRAO_REDUCAO = 2;
/**
 * VHS: textura de granulado pronta (cinza neutro com alfa, sem emenda, gerada uma
 * vez com semente). Cada quadro so a desloca para um ponto sorteado com
 * `random(quadro)`: o feTurbulence recalculado a cada quadro derrubava o fps.
 */
const GRAO_TEXTURA = staticFile("texturas/grao-vhs.png");
const GRAO_LADO = 512;

/** Espera a textura do granulado carregar antes de liberar o quadro (render). */
const useTexturaGrao = () => {
  const [handle] = React.useState(() => delayRender("textura do granulado"));
  React.useEffect(() => {
    const img = new Image();
    const pronto = () => continueRender(handle);
    img.onload = pronto;
    img.onerror = pronto;
    img.src = GRAO_TEXTURA;
  }, [handle]);
};

type MarcaSalas = NonNullable<SalasOlivaStoryboard["marcas"]>[number];

/** O "torto" de cada ponta da fita do contorno (m), pela semente da marca. */
const tortoFita = (m: MarcaSalas, k: string) =>
  (random(`${m.semente}-${k}`) - 0.5) * 0.04;

/** Origem e direcao (u) de uma face de bloco, no chao. */
const eixoDaFace = (
  b: BlocoSalas,
  face: FaceSalas["face"],
): { u0: V3; du: V3 } =>
  face === "frente"
    ? { u0: { x: b.x0, y: 0, z: b.z0 }, du: { x: 1, y: 0, z: 0 } }
    : face === "fundo"
      ? { u0: { x: b.x0, y: 0, z: b.z1 }, du: { x: 1, y: 0, z: 0 } }
      : face === "esquerda"
        ? { u0: { x: b.x0, y: 0, z: b.z0 }, du: { x: 0, y: 0, z: 1 } }
        : { u0: { x: b.x1, y: 0, z: b.z0 }, du: { x: 0, y: 0, z: 1 } };

/**
 * O FURO do contorno de fita (marca `forma: "contorno"`), no mundo: o
 * quadrilatero pelo meio das tiras (as pontas tortas da fita), do chao ate o
 * topo. Nao e um retangulo perfeito.
 */
export const furoDoContorno = (
  s: SalasOlivaStoryboard,
  indiceMarca: number,
): V3[] => {
  const m = (s.marcas ?? [])[indiceMarca];
  const { u0, du } = eixoDaFace(s.blocos[m.bloco], m.face);
  const L = m.larguraM ?? 1;
  const A = m.alturaM ?? 2;
  const ua = m.u - L / 2;
  const ub = m.u + L / 2;
  // topo: reta do lado esquerdo ao direito; lados: retas do chao ao topo
  const t0 = A + tortoFita(m, "t0");
  const t1 = A + tortoFita(m, "t1");
  const topo = (u: number) =>
    t0 + ((t1 - t0) * (u - (ua - 0.1))) / (ub + 0.14 - (ua - 0.1));
  const e0 = ua + tortoFita(m, "e0");
  const e1 = ua + tortoFita(m, "e1");
  const d0 = ub + tortoFita(m, "d0");
  const d1 = ub + tortoFita(m, "d1");
  const ponto = (u: number, v: number): V3 => ({
    x: u0.x + du.x * u,
    y: v,
    z: u0.z + du.z * u,
  });
  return [
    ponto(e0, -0.02),
    ponto(e1, topo(e1)),
    ponto(d1, topo(d1)),
    ponto(d0, -0.02),
  ];
};

/** Atravessando o contorno: o que fica do outro lado e onde (indice da marca). */
export type PortalSalas = {
  marca: number;
  atras: React.ReactNode;
  /** A "pele" da parede dentro do contorno (1 = parede lisa, 0 = furo aberto). */
  pele: number;
  /** A luz do outro lado vazando pelo contorno (halo e mancha no chao), 0 a 1. */
  brilho: number;
};

/** Para fora da face (o lado de onde se olha a parede). */
const NORMAL_FACE = {
  frente: { x: 0, z: -1 },
  fundo: { x: 0, z: 1 },
  esquerda: { x: -1, z: 0 },
  direita: { x: 1, z: 0 },
} as const;
/** A mancha de luz no chao, a partir do contorno (m para fora, m de abertura de cada lado). */
const LUZ_CHAO_M = 1.5;
const LUZ_ABRE_M = 0.45;

export const SalasOliva: React.FC<{
  salas: SalasOlivaStoryboard;
  atores?: AtorSalas[];
  /**
   * Portal: o cenario ganha um FURO no formato do contorno de fita; atras dele
   * aparece `atras` (o outro lugar). A fita e os atores `porCima` ficam por cima.
   */
  portal?: PortalSalas;
}> = ({ salas: s, atores = [], portal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraSalas(s.camera);
  const { P, poligono } = cam;
  const H = s.tetoM;
  const L = s.limites;
  const id = (k: string) => `${s.semente}-${k}`;
  // escuro da distancia; perto do fim da janela desenhada vai a preto total,
  // para o chao e o teto nunca "acabarem" no vazio
  const nevoa = (d: number) => {
    const base =
      s.nevoa.max * (1 - Math.exp(-Math.max(0, d) / s.nevoa.distanciaM));
    const u = Math.min(
      1,
      Math.max(0, (d - 0.6 * s.janelaM) / (0.3 * s.janelaM)),
    );
    return base + (1 - base) * u * u * (3 - 2 * u);
  };
  const ESC = PALETA.salasOlivaEscuro;
  const defs: React.ReactNode[] = [];
  let nGrad = 0;

  // escuro da distancia num poligono plano ja projetado: 1/d e linear na tela
  const nevoaPoligono = (
    q: Projetado[],
  ): { fill: string; opacity?: number } => {
    if (q.length < 3) return { fill: "none" };
    // plano w = a x + b y + c pelos 3 vertices de maior area
    let best = 0;
    let tri = [0, 1, 2];
    for (let i = 0; i < q.length; i++)
      for (let j = i + 1; j < q.length; j++)
        for (let k = j + 1; k < q.length; k++) {
          const area = Math.abs(
            (q[j].x - q[i].x) * (q[k].y - q[i].y) -
              (q[k].x - q[i].x) * (q[j].y - q[i].y),
          );
          if (area > best) {
            best = area;
            tri = [i, j, k];
          }
        }
    if (best < 1) return { fill: "none" };
    const [A, B, C] = tri.map((i) => q[i]);
    const wa = 1 / A.d;
    const wb = 1 / B.d;
    const wc = 1 / C.d;
    const det = (B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y);
    const a = ((wb - wa) * (C.y - A.y) - (wc - wa) * (B.y - A.y)) / det;
    const b =
      (s.nevoa.exata
        ? (B.x - A.x) * (wc - wa) - (C.x - A.x) * (wb - wa)
        : (C.x - A.x) * (wb - wa) - (B.x - A.x) * (wc - wa)) / det;
    const g = Math.hypot(a, b);
    const w = (p: Pt) => wa + a * (p.x - A.x) + b * (p.y - A.y);
    const ws = q.map(w);
    const w0 = Math.min(...ws);
    const w1 = Math.max(...ws);
    if (g < 1e-9 || w1 - w0 < 1e-6)
      return { fill: ESC, opacity: nevoa(1 / ((w0 + w1) / 2)) };
    // pontos da tela onde w = w0 e w = w1, na direcao do gradiente
    const dir = { x: a / g, y: b / g };
    const ini = q[ws.indexOf(w0)];
    const p0 = ini;
    const p1 = {
      x: ini.x + dir.x * ((w1 - w0) / g),
      y: ini.y + dir.y * ((w1 - w0) / g),
    };
    const N = 8;
    const k = `n${nGrad++}`;
    defs.push(
      <linearGradient
        key={k}
        id={id(k)}
        gradientUnits="userSpaceOnUse"
        x1={p0.x}
        y1={p0.y}
        x2={p1.x}
        y2={p1.y}
      >
        {Array.from({ length: N + 1 }, (_, i) => {
          const wi = w0 + ((w1 - w0) * i) / N;
          return (
            <stop
              key={i}
              offset={i / N}
              stopColor={ESC}
              stopOpacity={nevoa(1 / wi)}
            />
          );
        })}
      </linearGradient>,
    );
    return { fill: `url(#${id(k)})` };
  };
  // superficie: cor + escuro da distancia
  const superficie = (
    k: string,
    vs: V3[],
    cor: string,
    extra?: React.ReactNode,
  ) => {
    const q = poligono(vs);
    if (q.length < 3) return null;
    const n = nevoaPoligono(q);
    return (
      <g key={k}>
        <polygon points={pts(q)} fill={cor} />
        {extra}
        <polygon points={pts(q)} fill={n.fill} opacity={n.opacity} />
      </g>
    );
  };
  // degrade de sombra numa faixa: opacidade `de` na aresta de base (e0-e1) ate
  // 0 na direcao de `longe`. O degrade e PERPENDICULAR a aresta na tela (a
  // aresta e uma reta na tela), para a sombra acompanhar o pe da parede.
  const sombra = (
    k: string,
    vs: V3[],
    e0: V3,
    e1: V3,
    longe: V3,
    de: number,
  ) => {
    const q = poligono(vs);
    const b0 = P(e0.x, e0.y, e0.z);
    const b1 = P(e1.x, e1.y, e1.z);
    const meio = {
      x: (e0.x + e1.x) / 2,
      y: (e0.y + e1.y) / 2,
      z: (e0.z + e1.z) / 2,
    };
    const pa =
      b0 && b1
        ? { x: (b0.x + b1.x) / 2, y: (b0.y + b1.y) / 2 }
        : P(meio.x, meio.y, meio.z);
    const pl = P(longe.x, longe.y, longe.z);
    if (q.length < 3 || !pa || !pl) return null;
    let pb: Pt = pl;
    if (b0 && b1) {
      const ex = b1.x - b0.x;
      const ey = b1.y - b0.y;
      const n = Math.hypot(ex, ey);
      if (n > 1) {
        const nx = -ey / n;
        const ny = ex / n;
        const dd = (pl.x - pa.x) * nx + (pl.y - pa.y) * ny;
        pb = { x: pa.x + nx * dd, y: pa.y + ny * dd };
      }
    }
    const gk = `s${nGrad++}`;
    defs.push(
      <linearGradient
        key={gk}
        id={id(gk)}
        gradientUnits="userSpaceOnUse"
        x1={pa.x}
        y1={pa.y}
        x2={pb.x}
        y2={pb.y}
      >
        <stop offset={0} stopColor={ESC} stopOpacity={de} />
        <stop offset={1} stopColor={ESC} stopOpacity={0} />
      </linearGradient>,
    );
    return <polygon key={k} points={pts(q)} fill={`url(#${id(gk)})`} />;
  };

  // janela do que e desenhado
  const xa = Math.max(L.xMin, cam.pos.x - s.janelaM);
  const xb = Math.min(L.xMax, cam.pos.x + s.janelaM);
  const za = Math.max(L.zMin, cam.pos.z - s.janelaM);
  const zb = Math.min(L.zMax, cam.pos.z + s.janelaM);
  const retangulo = (y: number): V3[] => [
    { x: xa, y, z: za },
    { x: xb, y, z: za },
    { x: xb, y, z: zb },
    { x: xa, y, z: zb },
  ];

  // ---- luzes ----
  type Luz = { k: number; x: number; z: number };
  const luzes: Luz[] = [];
  for (const f of s.luzes.fileiras ?? []) {
    for (let z = f.zDe; z <= f.zAte + 1e-6; z += f.passoM)
      luzes.push({ k: luzes.length, x: f.x, z });
  }
  const G = s.luzes.grade;
  if (G) {
    const n0 = Math.max(0, Math.floor((xa - G.xDe) / G.passoX));
    for (let n = n0; G.xDe + n * G.passoX <= Math.min(G.xAte, xb); n++) {
      const x = G.xDe + n * G.passoX;
      let m = 0;
      for (let z = G.zDe; z <= G.zAte + 1e-6; z += G.passoZ, m++)
        if (z >= za && z <= zb) luzes.push({ k: 100000 + n * 1000 + m, x, z });
    }
  }
  const LZ = s.luzes;
  const acesa = (k: number) => {
    if ((LZ.apagadas ?? []).includes(k)) return false;
    if (random(id(`apagada-${k}`)) < (LZ.fracaoApagadas ?? 0)) return false;
    const instavel =
      (LZ.instaveis ?? []).includes(k) ||
      random(id(`instavel-${k}`)) < (LZ.fracaoInstaveis ?? 0);
    if (!instavel) return true;
    for (const p of LZ.piscadas ?? []) {
      if (t >= p.em && t < p.em + p.segundos)
        return (
          random(id(`pisca-${k}-${Math.floor(t * p.porSegundo)}`)) >= p.chance
        );
    }
    const zz = LZ.zumbido;
    if (
      zz &&
      random(
        id(
          `zum-${k}-${Math.floor((t + (zz.relogioSegundos ?? 0)) * zz.porSegundo)}`,
        ),
      ) < zz.chance
    )
      return false;
    return true;
  };
  const visiveis = luzes.filter((l) => l.x > xa && l.x < xb);
  // piscada forte: o lugar inteiro escurece junto, no mesmo ritmo
  let escuroPiscada = 0;
  for (const p of LZ.piscadas ?? []) {
    if (p.escurecer && t >= p.em && t < p.em + p.segundos)
      if (random(id(`piscaG-${Math.floor(t * p.porSegundo)}`)) < p.chance)
        escuroPiscada = p.escurecer;
  }
  const escuroTotal = Math.min(1, s.escuro + escuroPiscada);
  const brilhos = visiveis
    .filter((l) => acesa(l.k))
    .map((l) => {
      const N = 20;
      const circ: V3[] = Array.from({ length: N }, (_, i) => ({
        x: l.x + LZ.brilho.raioM * Math.cos((2 * Math.PI * i) / N),
        y: 0,
        z: l.z + LZ.brilho.raioM * Math.sin((2 * Math.PI * i) / N),
      }));
      const q = poligono(circ);
      if (q.length < 3) return null;
      const k = `brilho-${l.k}`;
      defs.push(
        <radialGradient key={k} id={id(k)}>
          <stop
            offset={0}
            stopColor={PALETA.salasOlivaBrilho}
            stopOpacity={LZ.brilho.opacidade}
          />
          <stop
            offset={1}
            stopColor={PALETA.salasOlivaBrilho}
            stopOpacity={0}
          />
        </radialGradient>,
      );
      return <polygon key={k} points={pts(q)} fill={`url(#${id(k)})`} />;
    });

  // ---- teto ----
  const comTeto = !s.semTeto && cam.pos.y < H;
  const rejunte: React.ReactNode[] = [];
  const paineis: React.ReactNode[] = [];
  if (comTeto) {
    const pl = s.teto.placaM;
    const linha = (a: V3, b: V3, k: string) => {
      const q = poligono([a, b]);
      if (q.length < 2) return;
      rejunte.push(
        <line key={k} x1={q[0].x} y1={q[0].y} x2={q[1].x} y2={q[1].y} />,
      );
    };
    for (let x = Math.ceil(xa / pl.x) * pl.x; x <= xb; x += pl.x)
      linha({ x, y: H, z: za }, { x, y: H, z: zb }, `rx${x.toFixed(2)}`);
    for (let z = Math.ceil(za / pl.z) * pl.z; z <= zb; z += pl.z)
      linha({ x: xa, y: H, z }, { x: xb, y: H, z }, `rz${z.toFixed(2)}`);
    for (const l of visiveis) {
      const w = LZ.painelM.x / 2;
      const dz = LZ.painelM.z / 2;
      const q = poligono([
        { x: l.x - w, y: H, z: l.z - dz },
        { x: l.x + w, y: H, z: l.z - dz },
        { x: l.x + w, y: H, z: l.z + dz },
        { x: l.x - w, y: H, z: l.z + dz },
      ]);
      if (q.length < 3) continue;
      const d = q.reduce((m, p) => Math.min(m, p.d), Infinity);
      // colado na camera (camera alta, perto do teto): viraria uma faixa enorme
      if (d < 0.9) continue;
      const ligada = acesa(l.k);
      paineis.push(
        <g key={`luz-${l.k}`}>
          <polygon
            points={pts(q)}
            fill={ligada ? PALETA.salasOlivaLuz : PALETA.salasOlivaLuzApagada}
          />
          <polygon
            points={pts(q)}
            fill={ESC}
            opacity={nevoa(d) * (ligada ? 0.55 : 1)}
          />
        </g>,
      );
    }
  }

  // ---- blocos (fixos + padrao repetido), na janela ----
  const todos: { b: BlocoSalas; i: number }[] = s.blocos.map((b, i) => ({
    b,
    i,
  }));
  const pd = s.padrao;
  if (pd) {
    const n0 = Math.max(0, Math.floor((xa - pd.xDe) / pd.aCadaM) - 2);
    for (let n = n0; pd.xDe + n * pd.aCadaM <= Math.min(pd.xAte, xb); n++) {
      const dx = pd.xDe + n * pd.aCadaM;
      pd.blocos.forEach((b, j) => {
        const c = { ...b, x0: b.x0 + dx, x1: b.x1 + dx };
        // um bloco fixo no mesmo lugar (ex.: a parede com o buraco) substitui a copia
        const cobre = s.blocos.some(
          (f) => f.x0 < c.x1 && f.x1 > c.x0 && f.z0 < c.z1 && f.z1 > c.z0,
        );
        if (!cobre) todos.push({ b: c, i: -1 - (n * pd.blocos.length + j) });
      });
    }
  }
  // fora do quadro (todos os cantos de um lado da tela, ou atras da camera): nao desenha
  const largura = 2 * s.camera.centro.x;
  const noQuadro = (b: BlocoSalas) => {
    let esq = 0;
    let dir = 0;
    let atras = 0;
    for (const x of [b.x0, b.x1])
      for (const z of [b.z0, b.z1])
        for (const y of [0, H]) {
          const q = cam.P(x, y, z);
          if (!q) atras++;
          else if (q.x < -FOLGA_QUADRO_PX) esq++;
          else if (q.x > largura + FOLGA_QUADRO_PX) dir++;
        }
    if (atras === 8) return false;
    return !(atras === 0 && (esq === 8 || dir === 8));
  };
  const caixas = todos.filter(
    ({ b }) => b.x1 > xa && b.x0 < xb && b.z1 > za && b.z0 < zb && noQuadro(b),
  );

  // distancia da camera ate a caixa (3D)
  const distCaixa = (b: BlocoSalas) => {
    const p = cam.pos;
    const dx = Math.max(b.x0 - p.x, 0, p.x - b.x1);
    const dy = Math.max(0 - p.y, 0, p.y - H);
    const dz = Math.max(b.z0 - p.z, 0, p.z - b.z1);
    return Math.hypot(dx, dy, dz);
  };

  const S = s.sombras;
  // a base de uma parede em pedacos de ~1 m: cada um com o proprio degrade de
  // sombra (numa parede que vai para o fundo a faixa estreita na tela)
  // distancia (no chao) da camera ate o segmento a-b
  const distSegmento = (a: V3, b: V3) => {
    const p = cam.pos;
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    const l2 = vx * vx + vz * vz || 1e-9;
    const u = Math.max(
      0,
      Math.min(1, ((p.x - a.x) * vx + (p.z - a.z) * vz) / l2),
    );
    return Math.hypot(a.x + vx * u - p.x, a.z + vz * u - p.z);
  };
  // pedacos de 1 m perto da camera (o degrade acompanha a perspectiva); longe,
  // pedacos maiores (na tela a diferenca some e pesa bem menos)
  const pedacos = (a: V3, b: V3): [V3, V3][] => {
    const passo = distSegmento(a, b) > PEDACO_LONGE_M ? 4.0 : 1.0;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / passo));
    return Array.from({ length: n }, (_, i) => {
      const u0 = i / n;
      const u1 = (i + 1) / n;
      return [
        { x: a.x + (b.x - a.x) * u0, y: a.y, z: a.z + (b.z - a.z) * u0 },
        { x: a.x + (b.x - a.x) * u1, y: a.y, z: a.z + (b.z - a.z) * u1 },
      ];
    });
  };
  type Face = {
    face: FaceSalas["face"];
    vs: V3[];
    base: [V3, V3];
    normal: V3;
    u0: V3;
    du: V3;
  };
  const facesDe = (b: BlocoSalas): Face[] => {
    const p = cam.pos;
    const f: Face[] = [];
    const vert = (x0: number, z0: number, x1: number, z1: number): V3[] => [
      { x: x0, y: 0, z: z0 },
      { x: x1, y: 0, z: z1 },
      { x: x1, y: H, z: z1 },
      { x: x0, y: H, z: z0 },
    ];
    if (p.z < b.z0)
      f.push({
        face: "frente",
        vs: vert(b.x0, b.z0, b.x1, b.z0),
        base: [
          { x: b.x0, y: 0, z: b.z0 },
          { x: b.x1, y: 0, z: b.z0 },
        ],
        normal: { x: 0, y: 0, z: -1 },
        u0: { x: b.x0, y: 0, z: b.z0 },
        du: { x: 1, y: 0, z: 0 },
      });
    if (p.z > b.z1)
      f.push({
        face: "fundo",
        vs: vert(b.x1, b.z1, b.x0, b.z1),
        base: [
          { x: b.x1, y: 0, z: b.z1 },
          { x: b.x0, y: 0, z: b.z1 },
        ],
        normal: { x: 0, y: 0, z: 1 },
        u0: { x: b.x0, y: 0, z: b.z1 },
        du: { x: 1, y: 0, z: 0 },
      });
    if (p.x < b.x0)
      f.push({
        face: "esquerda",
        vs: vert(b.x0, b.z1, b.x0, b.z0),
        base: [
          { x: b.x0, y: 0, z: b.z1 },
          { x: b.x0, y: 0, z: b.z0 },
        ],
        normal: { x: -1, y: 0, z: 0 },
        u0: { x: b.x0, y: 0, z: b.z0 },
        du: { x: 0, y: 0, z: 1 },
      });
    if (p.x > b.x1)
      f.push({
        face: "direita",
        vs: vert(b.x1, b.z0, b.x1, b.z1),
        base: [
          { x: b.x1, y: 0, z: b.z0 },
          { x: b.x1, y: 0, z: b.z1 },
        ],
        normal: { x: 1, y: 0, z: 0 },
        u0: { x: b.x1, y: 0, z: b.z0 },
        du: { x: 0, y: 0, z: 1 },
      });
    return f;
  };

  const desenharBloco = (b: BlocoSalas, i: number) => {
    const out: React.ReactNode[] = [];
    const faces = facesDe(b);
    // sombras no carpete, encostadas nas paredes visiveis
    for (const f of faces) {
      const n = f.normal;
      const o = (v: V3): V3 => ({
        x: v.x + n.x * S.peM,
        y: 0,
        z: v.z + n.z * S.peM,
      });
      for (const [j, [a0, a1]] of pedacos(f.base[0], f.base[1]).entries()) {
        const meio = { x: (a0.x + a1.x) / 2, y: 0, z: (a0.z + a1.z) / 2 };
        out.push(
          sombra(
            `b${i}-${f.face}-chao${j}`,
            [a0, a1, o(a1), o(a0)],
            a0,
            a1,
            o(meio),
            S.peOpacidade,
          ),
        );
      }
    }
    for (const f of faces) {
      const k = `b${i}-${f.face}`;
      const lado = f.face === "esquerda" || f.face === "direita";
      const cor = lado ? PALETA.salasOlivaParedeLado : PALETA.salasOlivaParede;
      // faixas do papel de parede
      const comp = Math.hypot(
        f.base[1].x - f.base[0].x,
        f.base[1].z - f.base[0].z,
      );
      // (um path so por face; longe as faixas nao aparecem e nao sao desenhadas)
      let faixas = "";
      const fm = s.papel.faixaM;
      const comPapel = distSegmento(f.base[0], f.base[1]) < PAPEL_ATE_M;
      for (let uu = 0; comPapel && uu < comp; uu += fm * 2) {
        const a = { x: f.u0.x + f.du.x * uu, z: f.u0.z + f.du.z * uu };
        const e = Math.min(comp, uu + fm);
        const c2 = { x: f.u0.x + f.du.x * e, z: f.u0.z + f.du.z * e };
        const q = poligono([
          { x: a.x, y: 0, z: a.z },
          { x: c2.x, y: 0, z: c2.z },
          { x: c2.x, y: H, z: c2.z },
          { x: a.x, y: H, z: a.z },
        ]);
        if (q.length >= 3) faixas += `M ${pts(q)} Z `;
      }
      const [a0, a1] = f.base;
      out.push(
        superficie(
          k,
          f.vs,
          cor,
          <>
            {faixas ? (
              <path
                d={faixas}
                fill={PALETA.salasOlivaParedeLado}
                fillOpacity={s.papel.opacidade}
              />
            ) : null}
            {pedacos(a0, a1).map(([p0, p1], j) =>
              sombra(
                `${k}-pe${j}`,
                [p0, p1, { ...p1, y: S.peM }, { ...p0, y: S.peM }],
                p0,
                p1,
                { x: (p0.x + p1.x) / 2, y: S.peM, z: (p0.z + p1.z) / 2 },
                S.peOpacidade,
              ),
            )}
          </>,
        ),
      );
      if (i >= 0) out.push(...detalhes({ bloco: i, face: f.face }, f));
      // a porta fica na frente deste bloco?
      const pt = s.porta;
      if (
        pt &&
        f.face === "frente" &&
        Math.abs(b.z0 - pt.z) < 1e-6 &&
        pt.x > b.x0 &&
        pt.x < b.x1
      )
        out.push(
          <PortaOliva
            key={`${k}-porta`}
            porta={pt}
            cam={cam}
            nevoa={nevoa}
            t={t}
          />,
        );
    }
    // topo (visto de cima)
    if (cam.pos.y > H) {
      out.push(
        superficie(
          `b${i}-topo`,
          [
            { x: b.x0, y: H, z: b.z0 },
            { x: b.x1, y: H, z: b.z0 },
            { x: b.x1, y: H, z: b.z1 },
            { x: b.x0, y: H, z: b.z1 },
          ],
          PALETA.salasOlivaRejunte,
        ),
      );
    }
    return <g key={`bloco-${i}`}>{out}</g>;
  };

  // um ponto na face (u = metros ao longo dela, v = altura)
  const naFace = (f: Face, u: number, v: number): Projetado | null =>
    P(f.u0.x + f.du.x * u, v, f.u0.z + f.du.z * u);

  // fita azul colada: tres tiras (dois lados e o topo), cada uma um pouco torta,
  // o topo passando dos lados e os lados passando do topo (fita cortada a mao)
  const contornoFita = (
    m: MarcaSalas,
    f: { u0: V3; du: V3 },
  ): React.ReactNode[] => {
    const L = m.larguraM ?? 1;
    const A = m.alturaM ?? 2;
    const w = m.fitaM ?? 0.05;
    const ponto = (u: number, v: number): V3 => ({
      x: f.u0.x + f.du.x * u,
      y: v,
      z: f.u0.z + f.du.z * u,
    });
    const torto = (k: string) => tortoFita(m, k);
    const u0 = m.u - L / 2;
    const u1 = m.u + L / 2;
    // tira de (ua, va) ate (ub, vb), com largura w perpendicular a ela (no plano da face)
    const tira = (
      k: string,
      ua: number,
      va: number,
      ub: number,
      vb: number,
    ) => {
      const du = ub - ua;
      const dv = vb - va;
      const l = Math.hypot(du, dv) || 1;
      const nu = (-dv / l) * (w / 2);
      const nv = (du / l) * (w / 2);
      const q = poligono([
        ponto(ua + nu, va + nv),
        ponto(ub + nu, vb + nv),
        ponto(ub - nu, vb - nv),
        ponto(ua - nu, va - nv),
      ]);
      if (q.length < 3) return null;
      const d = Math.min(...q.map((p) => p.d));
      return (
        <polygon
          key={k}
          points={pts(q)}
          fill={PALETA.salasOlivaFitaAzul}
          opacity={1 - nevoa(d)}
        />
      );
    };
    return [
      tira("e", u0 + torto("e0"), 0, u0 + torto("e1"), A + 0.06),
      tira("d", u1 + torto("d0"), 0, u1 + torto("d1"), A + 0.04),
      tira("t", u0 - 0.1, A + torto("t0"), u1 + 0.14, A + torto("t1")),
    ];
  };

  const detalhes = (fs: FaceSalas, f: Face): React.ReactNode[] => {
    const out: React.ReactNode[] = [];
    const mesma = (q: FaceSalas) => q.bloco === fs.bloco && q.face === fs.face;
    for (const [j, h] of (s.buracos ?? []).entries()) {
      if (!mesma(h)) continue;
      const n = 9;
      const borda: V3[] = [];
      const ponto = (u: number, v: number): V3 => ({
        x: f.u0.x + f.du.x * u,
        y: v,
        z: f.u0.z + f.du.z * u,
      });
      for (let i = 0; i <= n; i++) {
        const u = h.u + (h.larguraM * i) / n;
        const lado = i === 0 || i === n;
        const v = lado
          ? h.alturaM * (0.55 + 0.25 * random(`${h.semente}-l${i}`))
          : h.alturaM * (0.8 + 0.25 * random(`${h.semente}-t${i}`));
        borda.push(ponto(u, v));
      }
      const contorno = poligono([
        ponto(h.u, 0),
        ...borda,
        ponto(h.u + h.larguraM, 0),
      ]);
      if (contorno.length < 3) continue;
      const espessura = poligono([
        ponto(h.u + 0.04, 0),
        ponto(h.u + h.larguraM - 0.04, 0),
        ponto(h.u + h.larguraM - 0.1, 0.06),
        ponto(h.u + 0.1, 0.06),
      ]);
      const d = contorno.reduce((m, p) => Math.min(m, p.d), Infinity);
      const caidos = [0, 1, 2, 3].map((i) => {
        const u = h.u + h.larguraM * (0.1 + 0.8 * random(`${h.semente}-c${i}`));
        const sai = 0.08 + 0.25 * random(`${h.semente}-cz${i}`);
        const tam = 0.04 + 0.05 * random(`${h.semente}-ct${i}`);
        const base = ponto(u, 0);
        // sai da parede para o lado da camera (normal da face)
        const nx = f.normal.x * sai;
        const nz = f.normal.z * sai;
        const q = poligono([
          { x: base.x + nx - tam, y: 0, z: base.z + nz },
          { x: base.x + nx + tam, y: 0, z: base.z + nz },
          { x: base.x + nx + tam * 0.6, y: tam, z: base.z + nz },
          { x: base.x + nx - tam * 0.4, y: tam * 0.8, z: base.z + nz },
        ]);
        return q.length >= 3 ? (
          <polygon
            key={i}
            points={pts(q)}
            fill={PALETA.salasOlivaParede}
            opacity={1 - nevoa(d)}
          />
        ) : null;
      });
      // olhos de quem esta escondido: aparecem devagar, piscam, olham para os lados
      let olhos: React.ReactNode = null;
      if (h.olhos && t >= h.olhos.de && t < (h.olhos.ate ?? Infinity)) {
        const o = h.olhos;
        const c0 = naFace(f, h.u + h.larguraM / 2, o.alturaM);
        if (c0) {
          const pxM = cam.foco / c0.d;
          const aparece = Math.min(1, (t - o.de) / o.apareceSegundos);
          const tick = Math.floor((t - o.de) * o.piscadas.porSegundo);
          const fechado =
            (o.fechadosEntre ?? []).some((j) => t >= j.de && t < j.ate) ||
            (t - o.de > o.apareceSegundos &&
              random(`${o.semente}-pisca-${tick}`) < o.piscadas.chance);
          const passo = Math.floor((t - o.de) / o.trocaOlharSegundos);
          const olhar =
            passo === 0
              ? 0
              : [-1, 1, 0, -1, 1][
                  Math.floor(random(`${o.semente}-olha-${passo}`) * 5)
                ];
          const rx = o.tamanhoM.rx * pxM;
          const ry = o.tamanhoM.ry * pxM;
          olhos = (
            <g opacity={aparece}>
              {[-1, 1].map((lado) => {
                const cx = c0.x + lado * o.tamanhoM.afastamento * pxM;
                return fechado ? (
                  <line
                    key={lado}
                    x1={cx - rx}
                    x2={cx + rx}
                    y1={c0.y}
                    y2={c0.y}
                    stroke={PALETA.branco}
                    strokeWidth={0.012 * pxM}
                    strokeLinecap="round"
                  />
                ) : (
                  <g key={lado}>
                    <ellipse
                      cx={cx}
                      cy={c0.y}
                      rx={rx}
                      ry={ry}
                      fill={PALETA.branco}
                    />
                    <circle
                      cx={cx + olhar * rx * 0.45}
                      cy={c0.y}
                      r={rx * 0.42}
                      fill={PALETA.grafiteEscuro}
                    />
                  </g>
                );
              })}
            </g>
          );
        }
      }
      // quem esta entrando no buraco: so aparece pela abertura (e embaixo dela,
      // ainda do lado de fora), escurecendo la dentro
      const entrando = atores.filter((a) => a.noBuraco?.indice === j);
      const ck = `buraco-clip-${j}`;
      let aberto: Projetado[] = contorno;
      if (entrando.length) {
        // recorte pela abertura com o topo no ponto mais alto da borda (os
        // dentes da borda nao "mordem" a cabeca de quem entra)
        const topo = Math.max(...borda.map((p) => p.y));
        aberto = poligono([
          ponto(h.u, 0),
          ponto(h.u, topo),
          ponto(h.u + h.larguraM, topo),
          ponto(h.u + h.larguraM, 0),
        ]);
        const a0 = aberto[0];
        const a1 = aberto[aberto.length - 1];
        defs.push(
          <clipPath key={ck} id={id(ck)}>
            <polygon
              points={pts([
                ...aberto,
                { x: a1.x, y: a1.y + 4000 },
                { x: a0.x, y: a0.y + 4000 },
              ])}
            />
          </clipPath>,
        );
      }
      out.push(
        <g key={`buraco-${j}`}>
          <polygon points={pts(contorno)} fill={ESC} />
          {entrando.map((a, k) => (
            <g key={k} clipPath={`url(#${id(ck)})`}>
              {/* la dentro ele some no escuro (o fundo do buraco ja e escuro) */}
              <g opacity={1 - (a.noBuraco?.escuro ?? 0)}>{a.no}</g>
            </g>
          ))}
          {olhos}
          {espessura.length >= 3 ? (
            <polygon
              points={pts(espessura)}
              fill={PALETA.salasOlivaParedeLado}
              opacity={0.5 * (1 - nevoa(d))}
            />
          ) : null}
          {caidos}
        </g>,
      );
    }
    for (const [j, m] of (s.marcas ?? []).entries()) {
      if (!mesma(m)) continue;
      if (m.forma === "contorno") {
        out.push(<g key={`marca-${j}`}>{contornoFita(m, f)}</g>);
        continue;
      }
      const r = m.tamanhoM / 2;
      const c0 = naFace(f, m.u, m.v);
      if (!c0) continue;
      const pxM = cam.foco / c0.d;
      const velho = m.idade;
      const estilo = {
        pressao: {
          espessura: 0.022 * pxM * (1 - 0.25 * velho),
          pontas: 0.35,
          variacao: 0.25 + 0.2 * velho,
        },
        irregularidade: { amplitude: 0.004 * pxM, ondaPx: 0.15 * pxM },
      };
      const tortoA = (random(`${m.semente}-a`) - 0.5) * 0.25 * r;
      const tortoB = (random(`${m.semente}-b`) - 0.5) * 0.25 * r;
      const sd = m.sentido ?? 1;
      const tracos =
        m.forma === "seta"
          ? [
              // haste e as duas pernas da ponta
              [
                naFace(f, m.u - sd * r, m.v + tortoA * 0.4),
                naFace(f, m.u + sd * r, m.v),
              ],
              [
                naFace(f, m.u + sd * r, m.v),
                naFace(f, m.u + sd * r * 0.45, m.v + r * 0.4 + tortoB * 0.3),
              ],
              [
                naFace(f, m.u + sd * r, m.v),
                naFace(f, m.u + sd * r * 0.5, m.v - r * 0.42),
              ],
            ]
          : [
              [
                naFace(f, m.u - r, m.v + r + tortoA),
                naFace(f, m.u + r, m.v - r),
              ],
              [
                naFace(f, m.u + r * 0.9, m.v + r + tortoB),
                naFace(f, m.u - r * 1.05, m.v - r * 0.9),
              ],
            ];
      if (tracos.some(([a, b]) => !a || !b)) continue;
      const cor = velho > 0.5 ? PALETA.grafiteClaro : PALETA.grafite;
      const op = (1 - 0.55 * velho) * (1 - nevoa(c0.d));
      const borrao = naFace(f, m.u + 0.1 * r, m.v - 0.3 * r) ?? c0;
      out.push(
        <g key={`marca-${j}`} opacity={op}>
          {velho > 0 ? (
            <ellipse
              cx={borrao.x}
              cy={borrao.y}
              rx={r * 1.1 * pxM}
              ry={r * 0.7 * pxM}
              fill={PALETA.grafiteClaro}
              opacity={0.22 * velho}
            />
          ) : null}
          {tracos.map(([a, q], i) =>
            a && q ? (
              <LinhaLapis
                key={i}
                d={`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${q.x.toFixed(1)} ${q.y.toFixed(1)}`}
                semente={`${m.semente}-${i}`}
                estilo={estilo}
                cor={cor}
              />
            ) : null,
          )}
        </g>,
      );
    }
    return out;
  };

  // pintura: do mais longe para o mais perto (blocos e atores juntos)
  const itens: { dist: number; no: React.ReactNode }[] = [
    ...caixas.map(({ b, i }) => ({
      dist: distCaixa(b),
      no: desenharBloco(b, i),
    })),
    ...(s.sorrisos ?? []).map((so) => ({
      dist: Math.hypot(so.x - cam.pos.x, so.y - cam.pos.y, so.z - cam.pos.z),
      no: <Sorriso key={`sorriso-${so.semente}`} s={so} cam={cam} t={t} />,
    })),
    ...atores
      .filter((a) => !a.noBuraco && !(portal && a.porCima))
      .map((a, k) => ({
        dist: a.porCima
          ? -1
          : Math.hypot(a.x - cam.pos.x, a.y - cam.pos.y, a.z - cam.pos.z),
        no: <g key={`ator-${k}`}>{a.no}</g>,
      })),
  ].sort((a, b) => b.dist - a.dist);

  const chao =
    cam.pos.y > 0
      ? superficie(
          "chao",
          retangulo(0),
          PALETA.salasOlivaCarpete,
          <>{brilhos}</>,
        )
      : null;
  const teto = comTeto
    ? superficie(
        "teto",
        retangulo(H),
        PALETA.salasOlivaTeto,
        <g
          stroke={PALETA.salasOlivaRejunte}
          strokeWidth={2}
          opacity={s.teto.rejunteOpacidade}
        >
          {rejunte}
        </g>,
      )
    : null;

  const cenario = (
    <>
      <rect x={-4000} y={-4000} width={9000} height={10000} fill={ESC} />
      {chao}
      {teto}
      {paineis}
      {itens.map((it) => it.no)}
      {escuroTotal > 0 ? (
        <rect
          x={-4000}
          y={-4000}
          width={9000}
          height={10000}
          fill={ESC}
          opacity={escuroTotal}
        />
      ) : null}
    </>
  );
  if (!portal) {
    return (
      <g>
        <defs>{defs}</defs>
        {cenario}
      </g>
    );
  }
  // portal: o outro lugar so pelo furo; o cenario com o furo vazado; a fita de
  // novo por cima (inteira); por fim quem esta na frente da parede
  const furo = poligono(furoDoContorno(s, portal.marca));
  const mp = (s.marcas ?? [])[portal.marca];
  // a luz de B vazando: um halo desfocado em volta do contorno e uma mancha no
  // carpete na frente dele (tamanho do desfoque pelo tamanho do furo na tela)
  const brilhoDoFuro = (f: Projetado[], m: MarcaSalas) => {
    const xs = f.map((q) => q.x);
    const ys = f.map((q) => q.y);
    const larg = Math.max(...xs) - Math.min(...xs);
    const alt = Math.max(...ys) - Math.min(...ys);
    const tam = Math.max(4, Math.min(larg, alt));
    const vs = furoDoContorno(s, portal.marca);
    const n = NORMAL_FACE[m.face];
    const [a, , , d] = vs;
    const lx = (d.x - a.x) / (Math.hypot(d.x - a.x, d.z - a.z) || 1);
    const lz = (d.z - a.z) / (Math.hypot(d.x - a.x, d.z - a.z) || 1);
    const chao = poligono([
      { x: a.x, y: 0.003, z: a.z },
      { x: d.x, y: 0.003, z: d.z },
      {
        x: d.x + n.x * LUZ_CHAO_M + lx * LUZ_ABRE_M,
        y: 0.003,
        z: d.z + n.z * LUZ_CHAO_M + lz * LUZ_ABRE_M,
      },
      {
        x: a.x + n.x * LUZ_CHAO_M - lx * LUZ_ABRE_M,
        y: 0.003,
        z: a.z + n.z * LUZ_CHAO_M - lz * LUZ_ABRE_M,
      },
    ]);
    const idBlur = id("brilho");
    return (
      <g opacity={portal.brilho}>
        <filter id={idBlur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={tam * 0.12} />
        </filter>
        <g filter={`url(#${idBlur})`}>
          {chao.length >= 3 ? (
            <polygon
              points={pts(chao)}
              fill={PALETA.piscinaReflexo}
              opacity={0.4}
            />
          ) : null}
          <polygon
            points={pts(f)}
            fill="none"
            stroke={PALETA.piscinaReflexo}
            strokeWidth={tam * 0.22}
            strokeLinejoin="round"
            opacity={0.55}
          />
        </g>
      </g>
    );
  };
  const idFuro = id("furo");
  const idMascara = id("sem-furo");
  return (
    <g>
      <defs>
        {defs}
        <clipPath id={idFuro}>
          <polygon points={pts(furo)} />
        </clipPath>
        <mask
          id={idMascara}
          maskUnits="userSpaceOnUse"
          x={-4000}
          y={-4000}
          width={9000}
          height={10000}
        >
          <rect x={-4000} y={-4000} width={9000} height={10000} fill="white" />
          {furo.length >= 3 ? (
            <polygon points={pts(furo)} fill="black" />
          ) : null}
        </mask>
      </defs>
      {furo.length >= 3 ? (
        <g clipPath={`url(#${idFuro})`}>
          {portal.atras}
          {/* a parede ainda "fechada" por cima do outro lado (mesma cor e escuro de A) */}
          {portal.pele > 0 ? (
            <g opacity={portal.pele}>
              {superficie(
                "pele",
                furoDoContorno(s, portal.marca),
                PALETA.salasOlivaParede,
              )}
            </g>
          ) : null}
        </g>
      ) : null}
      <g mask={`url(#${idMascara})`}>{cenario}</g>
      {portal.brilho > 0 && furo.length >= 3 ? brilhoDoFuro(furo, mp) : null}
      {contornoFita(mp, eixoDaFace(s.blocos[mp.bloco], mp.face))}
      {atores
        .filter((a) => a.porCima)
        .map((a, k) => (
          <g key={`ator-cima-${k}`}>{a.no}</g>
        ))}
    </g>
  );
};

const Sorriso: React.FC<{
  s: SorrisoSalas;
  cam: ReturnType<typeof cameraSalas>;
  t: number;
}> = ({ s, cam, t }) => {
  if (t < s.de || t >= s.ate) return null;
  const c = cam.P(s.x, s.y, s.z);
  if (!c) return null;
  const W = (s.larguraM * cam.foco) / c.d;
  const entra = Math.min(1, (t - s.de) / s.entraSegundos);
  const tick = Math.floor(t * s.tremula.porSegundo);
  const treme =
    random(`${s.semente}-treme-${tick}`) < s.tremula.chance
      ? s.tremula.baixa
      : 1;
  const op = s.opacidade * entra * entra * treme;
  // boca: um crescente largo, as pontas sobem; dentes pontudos de cima e de baixo
  const meia = W / 2;
  const cima = (x: number) => 0.06 * W - 0.16 * W * (x / meia) ** 2;
  const baixo = (x: number) =>
    cima(x) + 0.03 * W + 0.24 * W * (1 - (x / meia) ** 2);
  const dentes = (n: number, deCima: boolean) =>
    Array.from({ length: n }, (_, i) => {
      const x0 = -meia * 0.95 + (1.9 * meia * i) / n;
      const x1 = -meia * 0.95 + (1.9 * meia * (i + 1)) / n;
      const xm = (x0 + x1) / 2;
      const torto =
        (random(`${s.semente}-d${deCima ? "c" : "b"}${i}`) - 0.5) * 0.25;
      const ponta = deCima
        ? cima(xm) + (baixo(xm) - cima(xm)) * (0.75 + torto)
        : baixo(xm) - (baixo(xm) - cima(xm)) * (0.7 + torto);
      const y0 = deCima ? cima(x0) : baixo(x0);
      const y1 = deCima ? cima(x1) : baixo(x1);
      return `M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${xm.toFixed(1)} ${ponta.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
    }).join(" ");
  const d = `${dentes(s.dentes.cima, true)} ${dentes(s.dentes.baixo, false)}`;
  const olho = (lado: number) => (
    <ellipse
      key={lado}
      cx={lado * 0.26 * W}
      cy={-0.2 * W}
      rx={0.075 * W}
      ry={0.06 * W}
    />
  );
  const fid = `${s.semente}-halo`;
  return (
    <g
      transform={`translate(${c.x} ${c.y})`}
      opacity={op}
      fill={PALETA.salasOlivaLuz}
    >
      <defs>
        <filter id={fid} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={Math.max(0.5, s.halo.desfoque * W)} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`} opacity={s.halo.opacidade}>
        {olho(-1)}
        {olho(1)}
        <path d={d} />
      </g>
      {olho(-1)}
      {olho(1)}
      <path d={d} />
    </g>
  );
};

// A porta vermelha (objeto real: 3 tons chapados, sem contorno, sem macaneta
// deste lado). Treme a cada pancada (estica e achata pela base).
const FOLHA = { s0: 0.08, s1: 0.92, topo: 0.95 };
const PAINEIS = [
  { s0: 0.2, s1: 0.8, h0: 0.55, h1: 0.86 },
  { s0: 0.2, s1: 0.8, h0: 0.1, h1: 0.47 },
];
const PortaOliva: React.FC<{
  porta: PortaSalasOliva;
  cam: ReturnType<typeof cameraSalas>;
  nevoa: (d: number) => number;
  t: number;
}> = ({ porta: p, cam, nevoa, t }) => {
  // a porta fica um fio na frente da parede (nao briga com ela)
  const z = p.z - 0.005;
  const ret = (s0: number, s1: number, h0: number, h1: number) => {
    const x0 = p.x - p.larguraM / 2 + s0 * p.larguraM;
    const x1 = p.x - p.larguraM / 2 + s1 * p.larguraM;
    return pts(
      cam.poligono([
        { x: x0, y: h0 * p.alturaM, z },
        { x: x1, y: h0 * p.alturaM, z },
        { x: x1, y: h1 * p.alturaM, z },
        { x: x0, y: h1 * p.alturaM, z },
      ]),
    );
  };
  const base = cam.P(p.x, 0, z);
  if (!base) return null;
  const pulso = (p.batidas ?? []).reduce(
    (acc, b) =>
      acc + pulsoElastico(t - b.em, b.limite, b.frequencia, b.amortecimento),
    0,
  );
  const [sx, sy] = escalaDeformacao(pulso);
  return (
    <g
      transform={`translate(${base.x} ${base.y}) scale(${sx} ${sy}) translate(${-base.x} ${-base.y})`}
    >
      <polygon points={ret(0, 1, 0, 1)} fill={PALETA.realVermelhoEscuro} />
      <polygon
        points={ret(FOLHA.s0, FOLHA.s1, 0, FOLHA.topo)}
        fill={PALETA.realVermelho}
      />
      <polygon
        points={ret(FOLHA.s0, FOLHA.s1, FOLHA.topo - 0.035, FOLHA.topo)}
        fill={PALETA.realVermelhoClaro}
      />
      {PAINEIS.map((q, i) => (
        <g key={i}>
          <polygon
            points={ret(q.s0, q.s1, q.h0, q.h1)}
            fill={PALETA.realVermelhoEscuro}
          />
          <polygon
            points={ret(q.s0 + 0.05, q.s1 - 0.05, q.h0 + 0.02, q.h1 - 0.02)}
            fill={PALETA.realVermelho}
          />
          <polygon
            points={ret(q.s0 + 0.05, q.s1 - 0.05, q.h1 - 0.035, q.h1 - 0.02)}
            fill={PALETA.realVermelhoClaro}
          />
        </g>
      ))}
      <polygon
        points={ret(0, 1, 0, 1)}
        fill={PALETA.salasOlivaEscuro}
        opacity={nevoa(base.d)}
      />
    </g>
  );
};

// ---------- VHS: granulado, linhas e vinheta (por cima de TUDO, inclusive o Teo) ----------

export type VhsStoryboard = {
  semente: string;
  granulado: number;
  linhas: number;
  vinheta: number;
  faixa: number;
  /** Quanto da altura da tela a faixa desce por segundo. */
  faixaVelocidade: number;
  /**
   * Somado ao relogio da faixa (s): com a duracao da cena anterior, a faixa
   * continua de onde estava atraves do corte (o mesmo plano continuando).
   */
  relogioSegundos?: number;
};

export const FiltroVhs: React.FC<{
  vhs: VhsStoryboard;
  largura: number;
  altura: number;
}> = ({ vhs: v, largura, altura }) => {
  useTexturaGrao();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const id = (k: string) => `${v.semente}-${k}`;
  const faixaY =
    (((t + (v.relogioSegundos ?? 0)) * v.faixaVelocidade) % 1.2) * altura -
    0.1 * altura;
  return (
    <g pointerEvents="none">
      <defs>
        <pattern
          id={id("grao")}
          width={GRAO_LADO}
          height={GRAO_LADO}
          patternUnits="userSpaceOnUse"
          x={Math.floor(random(`${v.semente}-grao-x-${frame}`) * GRAO_LADO)}
          y={Math.floor(random(`${v.semente}-grao-y-${frame}`) * GRAO_LADO)}
        >
          <image href={GRAO_TEXTURA} width={GRAO_LADO} height={GRAO_LADO} />
        </pattern>
        <pattern
          id={id("linhas")}
          width={4}
          height={4}
          patternUnits="userSpaceOnUse"
        >
          <rect width={4} height={1.5} fill={PALETA.salasOlivaEscuro} />
        </pattern>
        <radialGradient id={id("vinheta")} cx="50%" cy="48%" r="75%">
          <stop
            offset={0.55}
            stopColor={PALETA.salasOlivaEscuro}
            stopOpacity={0}
          />
          <stop
            offset={1}
            stopColor={PALETA.salasOlivaEscuro}
            stopOpacity={v.vinheta}
          />
        </radialGradient>
        <linearGradient id={id("faixa")} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={PALETA.salasOlivaLuz} stopOpacity={0} />
          <stop
            offset={0.5}
            stopColor={PALETA.salasOlivaLuz}
            stopOpacity={v.faixa}
          />
          <stop offset={1} stopColor={PALETA.salasOlivaLuz} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* o granulado e gerado em meia resolucao e ampliado (4x menos trabalho por quadro) */}
      <rect
        width={largura / GRAO_REDUCAO}
        height={altura / GRAO_REDUCAO}
        transform={`scale(${GRAO_REDUCAO})`}
        fill={`url(#${id("grao")})`}
        opacity={v.granulado}
      />
      <rect
        width={largura}
        height={altura}
        fill={`url(#${id("linhas")})`}
        opacity={v.linhas}
      />
      {v.faixa > 0 ? (
        <rect
          y={faixaY}
          width={largura}
          height={altura * 0.06}
          fill={`url(#${id("faixa")})`}
        />
      ) : null}
      <rect width={largura} height={altura} fill={`url(#${id("vinheta")})`} />
    </g>
  );
};
