import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { LinhaLapis } from "../traco/LinhaLapis";
import { LAPIS, PontaLapis } from "../traco/PontaLapis";
import type { DesenhoDados, DesenhoStoryboard } from "../traco/Desenho";
import type { Pt } from "../traco/geometria";
import type { BecoStoryboard } from "./Beco";

// Porta riscada na PAREDE QUE FECHA O BECO (ep. 3, cena 3), vista em
// perspectiva como a parede: as bordas verticais ficam verticais e as
// horizontais fogem para o ponto de fuga do beco. A mesma geometria da:
//  - o desenho a lapis (batente, folha, painel de cima, painel de baixo, nessa
//    ordem; a folha e o que ganha cor na magia);
//  - a porta REAL vermelha que aparece no lugar (chapada, sem traco), com um
//    estalo de esticar/achatar a partir da soleira;
//  - a MACANETA, riscada depois com o ultimo grafite (a ponta quebra no fim),
//    que tambem vira real (latao) e gira;
//  - a folha abrindo para dentro (o vao mostra as salas amarelas) e batendo de volta.
// A porta real sai SEM macaneta (o roteiro pede).

export type PortaParedeStoryboard = {
  /** x (palco) das bordas da porta NA PAREDE do fundo: esquerda = mais perto do canto. */
  xEsquerda: number;
  xDireita: number;
  /** Altura da porta medida no canto do beco (px; mais perto da camera fica maior). */
  alturaPx: number;
  /** O risco a lapis. `x`/`y` = 0 e `escala` = 1: o desenho ja vem em coords do palco. */
  desenho: DesenhoStoryboard;
  /** A porta real (vermelha) aparece em `em` (use o `someEm` do desenho). */
  real: {
    em: number;
    estalo: { limite: number; frequencia: number; amortecimento: number };
  };
  /** A macaneta riscada depois (alavanca de latao, do lado solto da folha). */
  macaneta?: MacanetaStoryboard;
  /**
   * A folha abre para dentro (dobradica a direita) ate `graus`. `devagar` =
   * suspense: primeiro so uma fresta (`fracao` dos graus) em `segundos`,
   * rangendo; depois o resto em `abrir.segundos`.
   */
  abrir?: {
    em: number;
    segundos: number;
    graus: number;
    devagar?: { segundos: number; fracao: number };
  };
  /** A folha bate de volta (acelerando). */
  fechar?: { em: number; segundos: number };
  /**
   * O Teo entra pelo vao: entre `inicio` e `fim` os pes sobem ate a soleira e
   * ele diminui ate `escala` (vai para o fundo). Desde `inicio` ele so aparece
   * fora da parede ou dentro do vao; depois que a folha fecha, some.
   */
  entrada?: { inicio: number; fim: number; escala: number };
  /** Plano em primeira pessoa do Teo girando a macaneta (coordenadas da tela). */
  povMacaneta?: PovMacanetaStoryboard;
};

export type PovMacanetaStoryboard = {
  /** Janela do plano (segundos da cena); cobre o quadro inteiro. */
  de: number;
  ate: number;
  /** A folha de frente na tela: bordas x, pe da porta (y) e altura da porta (px). */
  folha: { x0: number; x1: number; baseY: number; alturaPx: number };
  tijolo: { larguraPx: number; alturaPx: number };
  /** Braco do Teo (moletom): ombro fora do quadro; raio da mao (px da tela). */
  ombro: Pt;
  maoRaioPx: number;
  /** A outra mao, no canto, segurando o toco sem ponta. */
  toco?: {
    ombro: Pt;
    mao: Pt;
    maoRaioPx: number;
    anguloGraus: number;
    escala: number;
    comprimento: number;
  };
};

export type MacanetaStoryboard = {
  /** Posicao na folha: s = 0..1 da largura da porta, h = fracao da altura. */
  s: number;
  h: number;
  /** O risco (o desenho vem em coords do palco: x/y = 0, escala = 1). */
  desenho: DesenhoStoryboard;
  /** A ponta do lapis quebra: a ponta voa e caem lascas de madeira. */
  quebraPonta: {
    em: number;
    semente: string;
    lascas: number;
    pontaVoaPx: { dx: number; alturaPx: number };
    segundos: number;
  };
  /** Vira real (latao) em `em`, com estalo. */
  real: {
    em: number;
    estalo: { limite: number; frequencia: number; amortecimento: number };
  };
  /** A alavanca gira para baixo em `em` e volta em `voltaEm`. */
  gira: { em: number; graus: number; segundos: number; voltaEm: number };
  /**
   * A mao direita do Teo segura a alavanca (em `fracao` do comprimento) e
   * acompanha o giro: chega em `chegaSegundos`, solta em `soltaEm`.
   */
  mao?: {
    em: number;
    chegaSegundos: number;
    soltaEm: number;
    soltaSegundos: number;
    fracao: number;
  };
};

type Geo = {
  /** Ponto da porta: s = 0..1 ao longo da largura (perspectiva correta), h = altura (px no canto). */
  P: (s: number, h: number) => Pt;
  H: number;
};

const geometria = (beco: BecoStoryboard, p: PortaParedeStoryboard): Geo => {
  const F = beco.fuga;
  const k = (x: number) => (x - F.x) / (beco.fundoX - F.x);
  const ka = k(p.xEsquerda);
  const kb = k(p.xDireita);
  const P = (s: number, h: number): Pt => {
    // profundidade linear em 1/k (perspectiva de um ponto)
    const kk = 1 / ((1 - s) / ka + s / kb);
    return {
      x: F.x + (beco.fundoX - F.x) * kk,
      y: F.y + (beco.paredeBaseY - h - F.y) * kk,
    };
  };
  return { P, H: p.alturaPx };
};

/** Escala da perspectiva no ponto s da porta (1 = no canto do beco). */
const escalaEm = (beco: BecoStoryboard, p: PortaParedeStoryboard, s: number) => {
  const F = beco.fuga;
  const k = (x: number) => (x - F.x) / (beco.fundoX - F.x);
  return 1 / ((1 - s) / k(p.xEsquerda) + s / k(p.xDireita));
};

/** Ponto da porta no palco: s = 0..1 da largura, h = fracao da altura. */
export const pontoPorta = (
  beco: BecoStoryboard,
  p: PortaParedeStoryboard,
  s: number,
  h: number,
): Pt => {
  const g = geometria(beco, p);
  return g.P(s, h * g.H);
};

/** y do pe da parede (linha do chao) no x do palco. */
export const chaoDaParede = (beco: BecoStoryboard, x: number) => {
  const F = beco.fuga;
  return F.y + ((beco.paredeBaseY - F.y) * (x - F.x)) / (beco.fundoX - F.x);
};

const FOLHA = { s0: 0.08, s1: 0.92, topo: 0.95 };
const PAINEIS = [
  { s0: 0.2, s1: 0.8, h0: 0.55, h1: 0.86 },
  { s0: 0.2, s1: 0.8, h0: 0.1, h1: 0.45 },
];

/** Abertura da folha no instante t: 0 = fechada, 1 = aberta em `abrir.graus`. */
export const aberturaPorta = (p: PortaParedeStoryboard, t: number) => {
  if (!p.abrir || t < p.abrir.em) return 0;
  const dv = p.abrir.devagar;
  let a: number;
  if (dv) {
    const t1 = p.abrir.em + dv.segundos;
    a =
      t < t1
        ? // fresta lenta: comeca quase parada e vai cedendo
          dv.fracao * Math.pow(suave((t - p.abrir.em) / dv.segundos), 1.6)
        : dv.fracao +
          (1 - dv.fracao) *
            suave((t - t1) / Math.max(1e-3, p.abrir.segundos));
  } else {
    a = suave((t - p.abrir.em) / Math.max(1e-3, p.abrir.segundos));
  }
  if (p.fechar && t >= p.fechar.em) {
    const u = Math.min(1, (t - p.fechar.em) / Math.max(1e-3, p.fechar.segundos));
    a *= 1 - u * u;
  }
  return a;
};

/** true = a folha ja bateu e o Teo ficou do outro lado. */
export const portaFechouAtras = (p: PortaParedeStoryboard, t: number) =>
  !!p.entrada && !!p.fechar && t >= p.fechar.em + p.fechar.segundos;

/** Medidas da macaneta (px no canto do beco, antes da perspectiva). */
const MAC = { espelhoRx: 9, espelhoRy: 24, alavanca: 50, grossura: 7 };

/** Contorno da macaneta em coords locais (centro no eixo, +x para a dobradica). */
const espelhoLocal = (): Pt[] =>
  Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return { x: Math.sin(a) * MAC.espelhoRx, y: -Math.cos(a) * MAC.espelhoRy };
  });
const alavancaLocal = (): Pt[] => {
  const r = MAC.grossura;
  const pts: Pt[] = [{ x: 0, y: -r }, { x: MAC.alavanca, y: -r }];
  for (let i = 1; i < 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    pts.push({ x: MAC.alavanca + Math.cos(a) * r, y: Math.sin(a) * r });
  }
  pts.push({ x: MAC.alavanca, y: r }, { x: 0, y: r });
  return pts;
};
const transformar = (pts: Pt[], c: Pt, sx: number, sy: number, graus: number) => {
  const r = (graus * Math.PI) / 180;
  return pts.map((q) => {
    const x = q.x * Math.cos(r) - q.y * Math.sin(r);
    const y = q.x * Math.sin(r) + q.y * Math.cos(r);
    return { x: c.x + x * sx, y: c.y + y * sy };
  });
};

/** Onde fica a ponta da alavanca (para a mao do Teo segurar). */
/** Giro da alavanca no instante t (graus, + = para baixo). */
export const giroMacaneta = (m: MacanetaStoryboard, t: number) =>
  m.gira.graus *
  (t < m.gira.em
    ? 0
    : t < m.gira.voltaEm
      ? suave((t - m.gira.em) / Math.max(1e-3, m.gira.segundos))
      : 1 - suave((t - m.gira.voltaEm) / Math.max(1e-3, m.gira.segundos)));

/**
 * A mao do Teo na alavanca (palco) e o peso do alcance, no instante t; null
 * fora do intervalo. A mao gira junto com a alavanca. (A porta esta fechada
 * enquanto ele segura: sem a conta da folha aberta.)
 */
export const maoNaMacaneta = (
  beco: BecoStoryboard,
  p: PortaParedeStoryboard,
  t: number,
): { alvo: Pt; peso: number } | null => {
  const m = p.macaneta;
  if (!m || !m.mao || t < m.mao.em) return null;
  const a = m.mao;
  const peso = Math.min(
    suave((t - a.em) / Math.max(1e-3, a.chegaSegundos)),
    1 - suave((t - a.soltaEm) / Math.max(1e-3, a.soltaSegundos)),
  );
  if (peso <= 0) return null;
  const c = pontoPorta(beco, p, m.s, m.h);
  const e = escalaEm(beco, p, m.s);
  const [alvo] = transformar(
    [{ x: MAC.alavanca * a.fracao, y: 0 }],
    c,
    e * 0.8,
    e,
    giroMacaneta(m, t),
  );
  return { alvo, peso };
};

/** O desenho a lapis da macaneta (espelho, depois a alavanca). */
export const desenhoMacaneta = (
  beco: BecoStoryboard,
  p: PortaParedeStoryboard,
): DesenhoDados => {
  const m = p.macaneta!;
  const c = pontoPorta(beco, p, m.s, m.h);
  const e = escalaEm(beco, p, m.s);
  const sx = e * 0.8;
  const fechar = (pts: Pt[]) => dFechado(transformar(pts, c, sx, e, 0));
  return {
    tracos: [
      { d: fechar(espelhoLocal()), preencher: true },
      { d: fechar(alavancaLocal()), preencher: true },
    ],
    centroCor: { x: c.x + MAC.alavanca * 0.4 * sx, y: c.y },
    pivoEstalo: c,
    raioCor: MAC.alavanca * e,
  };
};

const quad = (g: Geo, s0: number, s1: number, h0: number, h1: number) => [
  g.P(s0, h0),
  g.P(s0, h1),
  g.P(s1, h1),
  g.P(s1, h0),
];
const dAberto = (pts: Pt[]) =>
  `M ${pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L ")}`;
const dFechado = (pts: Pt[]) =>
  `${dAberto(pts)} L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
const pontos = (pts: Pt[]) => pts.map((q) => `${q.x},${q.y}`).join(" ");

/** O desenho a lapis da porta (coords do palco). */
export const desenhoPortaParede = (
  beco: BecoStoryboard,
  p: PortaParedeStoryboard,
): DesenhoDados => {
  const g = geometria(beco, p);
  const H = g.H;
  const meio = g.P(0.5, H / 2);
  const cantos = [g.P(0, 0), g.P(1, H)];
  return {
    tracos: [
      // batente: sobe pela esquerda, cruza o topo, desce pela direita
      { d: dAberto(quad(g, 0, 1, 0, H)) },
      // folha (e o que ganha cor)
      {
        d: dAberto(quad(g, FOLHA.s0, FOLHA.s1, 0, H * FOLHA.topo)),
        preencher: true,
      },
      ...PAINEIS.map((q) => ({
        d: dFechado(quad(g, q.s0, q.s1, H * q.h0, H * q.h1)),
      })),
    ],
    centroCor: meio,
    pivoEstalo: g.P(0.5, 0),
    raioCor:
      Math.hypot(cantos[1].x - cantos[0].x, cantos[1].y - cantos[0].y) * 0.6,
  };
};

/**
 * A porta real, vermelha, no lugar do desenho. `parte`: "fundo" = batente e o
 * vao aberto; "folha" = a folha com a macaneta; "tudo" = as duas.
 */
export const PortaParedeReal: React.FC<{
  beco: BecoStoryboard;
  porta: PortaParedeStoryboard;
  parte?: "fundo" | "folha" | "tudo";
}> = ({ beco, porta: p, parte = "tudo" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < p.real.em) return null;
  const g = geometria(beco, p);
  const H = g.H;
  const e = p.real.estalo;
  const [sx, sy] = escalaDeformacao(
    pulsoElastico(t - p.real.em, e.limite, e.frequencia, e.amortecimento),
  );
  const piv = g.P(0.5, 0);
  // folha abrindo para dentro: a borda solta corre para a dobradica (direita)
  const ab = aberturaPorta(p, t);
  const graus = (p.abrir?.graus ?? 0) * ab;
  const cosA = Math.cos((graus * Math.PI) / 180);
  const sSolta = FOLHA.s1 - (FOLHA.s1 - FOLHA.s0) * cosA;
  // posicao na folha (s da porta fechada) -> s na folha girada
  const naFolha = (sv: number) =>
    sSolta + ((sv - FOLHA.s0) / (FOLHA.s1 - FOLHA.s0)) * (FOLHA.s1 - sSolta);
  const fx = (FOLHA.s1 - sSolta) / (FOLHA.s1 - FOLHA.s0);
  const mostraFundo = parte !== "folha";
  const mostraFolha = parte !== "fundo";
  const vao = quad(g, FOLHA.s0, FOLHA.s1, 0, H * FOLHA.topo);
  // as salas amarelas vistas pelo vao (o outro lado): carpete, parede, teto
  // com uma luz fluorescente e a quina de uma parede
  const hv = H * FOLHA.topo;
  const salasVao = [
    { pts: quad(g, FOLHA.s0, FOLHA.s1, 0, H * 0.14), cor: PALETA.salasOlivaCarpete },
    { pts: quad(g, FOLHA.s0, FOLHA.s1, hv * 0.86, hv), cor: PALETA.salasOlivaTeto },
    { pts: quad(g, 0.3, 0.62, hv * 0.9, hv * 0.96), cor: PALETA.salasOlivaLuz },
    { pts: quad(g, FOLHA.s0, 0.34, H * 0.14, hv * 0.86), cor: PALETA.salasOlivaParedeLado },
  ];
  const linhasVao = [
    [g.P(0.34, H * 0.14), g.P(0.34, hv * 0.86)],
    [g.P(FOLHA.s0, H * 0.14), g.P(FOLHA.s1, H * 0.14)],
  ];
  const m = p.macaneta;
  let macaneta: React.ReactNode = null;
  if (m && t >= m.real.em) {
    const c = g.P(naFolha(m.s), H * m.h);
    const es = escalaEm(beco, p, m.s);
    const [ex, ey] = escalaDeformacao(
      pulsoElastico(
        t - m.real.em,
        m.real.estalo.limite,
        m.real.estalo.frequencia,
        m.real.estalo.amortecimento,
      ),
    );
    const giro = giroMacaneta(m, t);
    const msx = es * 0.8 * fx * ex;
    const msy = es * ey;
    const luz = alavancaLocal().map((q) => ({
      x: q.x,
      y: Math.min(q.y, -MAC.grossura * 0.35),
    }));
    macaneta = (
      <g>
        <polygon
          points={pontos(transformar(espelhoLocal(), c, msx, msy, 0))}
          fill={PALETA.realAmareloEscuro}
        />
        <polygon
          points={pontos(transformar(alavancaLocal(), c, msx, msy, giro))}
          fill={PALETA.realAmarelo}
        />
        <polygon
          points={pontos(transformar(luz, c, msx, msy, giro))}
          fill={PALETA.realAmareloClaro}
        />
      </g>
    );
  }
  return (
    <g
      transform={`translate(${piv.x} ${piv.y}) scale(${sx} ${sy}) translate(${-piv.x} ${-piv.y})`}
    >
      {mostraFundo ? (
        <>
          {/* batente */}
          <polygon
            points={pontos(quad(g, 0, 1, 0, H))}
            fill={PALETA.realVermelhoEscuro}
          />
          {ab > 0 ? (
            <>
              <polygon points={pontos(vao)} fill={PALETA.salasOlivaParede} />
              {salasVao.map((q, i) => (
                <polygon key={`s${i}`} points={pontos(q.pts)} fill={q.cor} />
              ))}
              {linhasVao.map(([a, b], i) => (
                <line
                  key={i}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={PALETA.salasOlivaRejunte}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              ))}
            </>
          ) : null}
        </>
      ) : null}
      {mostraFolha ? (
        <>
          {/* folha */}
          <polygon
            points={pontos(quad(g, sSolta, FOLHA.s1, 0, H * FOLHA.topo))}
            fill={PALETA.realVermelho}
          />
          {/* luz na borda de cima da folha */}
          <polygon
            points={pontos(
              quad(g, sSolta, FOLHA.s1, H * (FOLHA.topo - 0.035), H * FOLHA.topo),
            )}
            fill={PALETA.realVermelhoClaro}
          />
          {/* paineis: rebaixo escuro com a almofada do meio em vermelho */}
          {PAINEIS.map((q, i) => {
            const ds = (q.s1 - q.s0) * 0.12;
            const dh = (q.h1 - q.h0) * 0.12;
            const a0 = naFolha(q.s0);
            const a1 = naFolha(q.s1);
            const b0 = naFolha(q.s0 + ds);
            const b1 = naFolha(q.s1 - ds);
            return (
              <g key={i}>
                <polygon
                  points={pontos(quad(g, a0, a1, H * q.h0, H * q.h1))}
                  fill={PALETA.realVermelhoEscuro}
                />
                <polygon
                  points={pontos(
                    quad(g, b0, b1, H * (q.h0 + dh), H * (q.h1 - dh)),
                  )}
                  fill={PALETA.realVermelho}
                />
                <polygon
                  points={pontos(
                    quad(g, b0, b1, H * (q.h1 - dh * 1.6), H * (q.h1 - dh)),
                  )}
                  fill={PALETA.realVermelhoClaro}
                />
              </g>
            );
          })}
          {/* folha virada para dentro: passado de 45 graus a face fica na
              sombra (tom chapado, sem transparencia) */}
          {graus > 45 ? (
            <polygon
              points={pontos(quad(g, sSolta, FOLHA.s1, 0, H * FOLHA.topo))}
              fill={PALETA.realVermelhoEscuro}
            />
          ) : null}
          {macaneta}
        </>
      ) : null}
    </g>
  );
};

/**
 * A ponta do lapis quebrando: o cone de grafite voa girando e caem lascas de
 * madeira. `de` = onde estava a ponta, `anguloGraus` e `escala` do lapis.
 */
export const PontaQuebrando: React.FC<{
  quebra: MacanetaStoryboard["quebraPonta"];
  de: Pt;
  anguloGraus: number;
  escala: number;
}> = ({ quebra: q, de, anguloGraus, escala }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < q.em || t >= q.em + q.segundos) return null;
  const u = (t - q.em) / q.segundos;
  // parabola: sobe ate alturaPx e cai abaixo do ponto de partida
  const voo = (dx: number, h: number) => ({
    x: de.x + dx * u,
    y: de.y - h * (4 * u - 3 * u * u),
  });
  const w = (LAPIS.largura / 2) * 0.38;
  const gr = LAPIS.grafite;
  const contorno = {
    stroke: PALETA.grafiteEscuro,
    strokeWidth: LAPIS.contorno,
    strokeLinejoin: "round" as const,
  };
  const ponta = voo(q.pontaVoaPx.dx, q.pontaVoaPx.alturaPx);
  return (
    <g opacity={1 - Math.pow(u, 6)}>
      <g
        transform={`translate(${ponta.x} ${ponta.y}) rotate(${anguloGraus - 620 * u}) scale(${escala})`}
      >
        <path
          d={`M ${-w} ${-gr} L ${w} ${-gr} L 0 0 Z`}
          fill={PALETA.grafiteEscuro}
          {...contorno}
        />
      </g>
      {Array.from({ length: q.lascas }, (_, i) => {
        const r = (k: string) => random(`${q.semente}-${i}-${k}`);
        const dx = (r("dx") - 0.3) * q.pontaVoaPx.dx * 1.6 + 20 * (r("s") - 0.5);
        const h = q.pontaVoaPx.alturaPx * (0.4 + 0.6 * r("h"));
        const c = voo(dx, h);
        const giro = (r("g") - 0.5) * 900 * u + r("a") * 360;
        const tam = (6 + 5 * r("t")) * escala * 1.6;
        return (
          <polygon
            key={i}
            points={`${-tam},${-tam * 0.4} ${tam},${-tam * 0.1} ${-tam * 0.2},${tam * 0.5}`}
            transform={`translate(${c.x} ${c.y}) rotate(${giro})`}
            fill={PALETA.papelSombra}
            stroke={PALETA.grafiteEscuro}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Primeira pessoa do Teo (ep. 3): a porta vermelha de frente, quase enchendo o
 * quadro, na parede de tijolos; o braco dele (traco grosso de moletom, mao
 * redonda branca com contorno) entra pelo canto de baixo, segura a ponta da
 * alavanca e gira junto; a outra mao, no outro canto, segura o toco sem
 * ponta. No fim a folha comeca a abrir para dentro e aparece a fresta das
 * salas amarelas. Mesmas proporcoes do boneco (braco 16 / mao 15 / contorno 5).
 */
export const PovMacaneta: React.FC<{
  beco: BecoStoryboard;
  porta: PortaParedeStoryboard;
}> = ({ beco, porta: p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const v = p.povMacaneta;
  const m = p.macaneta;
  if (!v || !m || t < v.de || t >= v.ate) return null;
  const { x0, x1, baseY, alturaPx: Hd } = v.folha;
  // a porta inteira (batente) em coords da tela a partir da folha (s 0.08..0.92)
  const larg = (x1 - x0) / (FOLHA.s1 - FOLHA.s0);
  const X = (sv: number) => x0 + (sv - FOLHA.s0) * larg;
  const Y = (h: number) => baseY - h * Hd;
  // abertura: a borda solta (esquerda) corre para a dobradica
  const ab = aberturaPorta(p, t);
  const graus = (p.abrir?.graus ?? 0) * ab;
  const cosA = Math.cos((graus * Math.PI) / 180);
  const sSolta = FOLHA.s1 - (FOLHA.s1 - FOLHA.s0) * cosA;
  const naFolha = (sv: number) =>
    sSolta + ((sv - FOLHA.s0) / (FOLHA.s1 - FOLHA.s0)) * (FOLHA.s1 - sSolta);
  const fx = (FOLHA.s1 - sSolta) / (FOLHA.s1 - FOLHA.s0);
  const ret = (s0: number, s1: number, h0: number, h1: number) =>
    `${X(s0)},${Y(h0)} ${X(s0)},${Y(h1)} ${X(s1)},${Y(h1)} ${X(s1)},${Y(h0)}`;
  // escala da tela em relacao ao mundo (a macaneta e as medidas da porta)
  const k = Hd / p.alturaPx;
  const c = { x: X(naFolha(m.s)), y: Y(m.h) };
  const giro = giroMacaneta(m, t);
  const msx = k * 0.95 * fx;
  const msy = k;
  const [mao] = transformar([{ x: MAC.alavanca * 1.0, y: 0 }], c, msx, msy, giro);
  const luz = alavancaLocal().map((q) => ({ x: q.x, y: Math.min(q.y, -MAC.grossura * 0.35) }));

  // ---- tijolos da parede ao redor ----
  const W = v.tijolo.larguraPx;
  const H = v.tijolo.alturaPx;
  const tijolos: React.ReactNode[] = [];
  for (let f = 0, y = baseY + H * 2; y > -H * 2; f++, y -= H) {
    tijolos.push(
      <LinhaLapis
        key={`f${f}`}
        d={`M -200 ${y} L 1280 ${y}`}
        semente={`pov-porta-f${f}`}
        estilo={beco.tracoTijolo}
        cor={PALETA.grafite}
      />,
    );
    for (let x = (f % 2 ? W / 2 : 0) - 200; x < 1280; x += W) {
      if (random(`pov-porta-j-${f}-${x}`) < 0.25) continue;
      tijolos.push(
        <LinhaLapis
          key={`j${f}-${x}`}
          d={`M ${x} ${y - 4} L ${x} ${y - H + 4}`}
          semente={`pov-porta-j${f}-${x}`}
          estilo={beco.tracoTijolo}
          cor={PALETA.grafite}
        />,
      );
    }
  }

  // ---- braco do Teo: traco grosso de moletom, mais grosso perto da camera ----
  const braco = (ombro: Pt, ponta: Pt, raio: number, chave: string) => {
    const meio = {
      x: (ombro.x + ponta.x) / 2 + (ponta.y - ombro.y) * 0.12,
      y: (ombro.y + ponta.y) / 2 - (ponta.x - ombro.x) * 0.12,
    };
    // traco do braco (16/15 da mao), mais grosso perto da camera
    const wMao = raio * (16 / 15) * 1.25;
    const wOmbro = wMao * 2.3;
    const N = 16;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N;
      const a = (1 - u) * (1 - u);
      const b = 2 * u * (1 - u);
      const cc = u * u;
      const q = {
        x: a * ombro.x + b * meio.x + cc * ponta.x,
        y: a * ombro.y + b * meio.y + cc * ponta.y,
      };
      const tx = 2 * (1 - u) * (meio.x - ombro.x) + 2 * u * (ponta.x - meio.x);
      const ty = 2 * (1 - u) * (meio.y - ombro.y) + 2 * u * (ponta.y - meio.y);
      const L = Math.hypot(tx, ty) || 1;
      const w = ((1 - u) * wOmbro + u * wMao) / 2;
      return { q, nx: (-ty / L) * w, ny: (tx / L) * w, w };
    });
    const ida = pts.map((e) => `${e.q.x + e.nx},${e.q.y + e.ny}`);
    const volta = pts.map((e) => `${e.q.x - e.nx},${e.q.y - e.ny}`).reverse();
    return (
      <g key={chave}>
        <polygon points={[...ida, ...volta].join(" ")} fill={PALETA.grafite} />
        <circle cx={ponta.x} cy={ponta.y} r={wMao / 2} fill={PALETA.grafite} />
      </g>
    );
  };
  const maoRedonda = (q: Pt, raio: number) => (
    <circle
      cx={q.x}
      cy={q.y}
      r={raio}
      fill={PALETA.branco}
      stroke={PALETA.grafite}
      strokeWidth={raio * (5 / 15)}
    />
  );
  // a fresta mostra as salas amarelas: carpete, parede, teto com luz
  const tv = FOLHA.topo;
  const salasVao = [
    { pts: ret(FOLHA.s0, FOLHA.s1, 0, 0.14), cor: PALETA.salasOlivaCarpete },
    { pts: ret(FOLHA.s0, FOLHA.s1, tv * 0.86, tv), cor: PALETA.salasOlivaTeto },
    { pts: ret(0.3, 0.62, tv * 0.9, tv * 0.96), cor: PALETA.salasOlivaLuz },
    { pts: ret(FOLHA.s0, 0.34, 0.14, tv * 0.86), cor: PALETA.salasOlivaParedeLado },
  ];
  const linhasVao = [
    [X(0.34), Y(0.14), X(0.34), Y(tv * 0.86)],
    [X(FOLHA.s0), Y(0.14), X(FOLHA.s1), Y(0.14)],
  ];
  const T = v.toco;
  // o olhar dele: a porta reta, so a respiracao
  const resp = Math.sin(((t - v.de) * 2 * Math.PI) / 1.6);
  return (
    <g
      transform={`translate(0 ${resp * 4})`}
    >
      <rect x={-200} y={-200} width={1480} height={2320} fill={PALETA.papelSombra} />
      {tijolos}
      {/* batente */}
      <polygon points={ret(0, 1, 0, 1)} fill={PALETA.realVermelhoEscuro} />
      {/* a fresta do outro lado (as salas amarelas) quando a folha abre */}
      {ab > 0 ? (
        <>
          <polygon points={ret(FOLHA.s0, FOLHA.s1, 0, FOLHA.topo)} fill={PALETA.salasOlivaParede} />
          {salasVao.map((q, i) => (
            <polygon key={`s${i}`} points={q.pts} fill={q.cor} />
          ))}
          {linhasVao.map(([a, b, cc, d], i) => (
            <line
              key={i}
              x1={a}
              y1={b}
              x2={cc}
              y2={d}
              stroke={PALETA.salasOlivaRejunte}
              strokeWidth={8}
              strokeLinecap="round"
            />
          ))}
        </>
      ) : null}
      {/* folha */}
      <polygon points={ret(sSolta, FOLHA.s1, 0, FOLHA.topo)} fill={PALETA.realVermelho} />
      <polygon
        points={ret(sSolta, FOLHA.s1, FOLHA.topo - 0.035, FOLHA.topo)}
        fill={PALETA.realVermelhoClaro}
      />
      {PAINEIS.map((q, i) => {
        const ds = (q.s1 - q.s0) * 0.12;
        const dh = (q.h1 - q.h0) * 0.12;
        const b0 = naFolha(q.s0 + ds);
        const b1 = naFolha(q.s1 - ds);
        return (
          <g key={i}>
            <polygon
              points={ret(naFolha(q.s0), naFolha(q.s1), q.h0, q.h1)}
              fill={PALETA.realVermelhoEscuro}
            />
            <polygon points={ret(b0, b1, q.h0 + dh, q.h1 - dh)} fill={PALETA.realVermelho} />
            <polygon
              points={ret(b0, b1, q.h1 - dh * 1.6, q.h1 - dh)}
              fill={PALETA.realVermelhoClaro}
            />
          </g>
        );
      })}
      {graus > 45 ? (
        <polygon points={ret(sSolta, FOLHA.s1, 0, FOLHA.topo)} fill={PALETA.realVermelhoEscuro} />
      ) : null}
      {/* macaneta de latao */}
      <polygon
        points={pontos(transformar(espelhoLocal(), c, msx, msy, 0))}
        fill={PALETA.realAmareloEscuro}
      />
      <polygon
        points={pontos(transformar(alavancaLocal(), c, msx, msy, giro))}
        fill={PALETA.realAmarelo}
      />
      <polygon
        points={pontos(transformar(luz, c, msx, msy, giro))}
        fill={PALETA.realAmareloClaro}
      />
      {/* a outra mao com o toco sem ponta */}
      {T ? (
        <>
          {braco(T.ombro, T.mao, T.maoRaioPx, "braco-toco")}
          <PontaLapis
            x={T.mao.x + Math.sin((T.anguloGraus * Math.PI) / 180) * -T.maoRaioPx * 0.2}
            y={T.mao.y + T.maoRaioPx * 0.9}
            anguloGraus={T.anguloGraus}
            comprimento={T.comprimento}
            escala={T.escala}
            semPonta
          />
          {maoRedonda(T.mao, T.maoRaioPx)}
        </>
      ) : null}
      {/* o braco que gira a macaneta */}
      {braco(v.ombro, mao, v.maoRaioPx, "braco-mao")}
      {maoRedonda(mao, v.maoRaioPx)}
    </g>
  );
};
