import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import {
  Caminhada,
  caminhadaAtiva,
  caminhadaNoTempo,
  peCaminhada,
} from "../boneco/Boneco";

// Perseguidor (HISTORIA.md): figura de sobretudo e chapeu, SEM ROSTO. Um unico
// modelo repetido. Silhueta em grafite (cabeca lisa, sem nenhum traco de rosto).
// Sem rosto, a virada da cabeca se le pela copa do chapeu, pela aba e pela
// gola, que passam para um lado. Origem no chao, entre os pes.
// Opcionais (ep. 2): anda (`caminhadas`, mesmo formato do Teo), carrega a
// maleta preta e pode perder o chapeu. Sem esses campos o desenho e o do ep. 1.

export type PerseguidorStoryboard = {
  /** Identidade (todos sao o mesmo modelo); usada em ids e ruido. */
  semente?: string;
  x: number;
  y: number;
  escala: number;
  /** So aparece a partir deste instante (segundos da cena). */
  desde?: number;
  /**
   * Viradas de cabeca, em ordem: a partir de `em` (segundos da cena) a cabeca
   * vai para `para` (-1 esquerda da tela, 0 de frente, +1 direita) em `segundos`.
   */
  viradas?: { em: number; para: number; segundos: number }[];
  /**
   * Andar: `deX`/`paraX` somados a `x`, passos pela distancia (`passoPx` em px
   * do perseguidor). `bracosGraus` = balanco do braco com a maleta,
   * `troncoGraus` = inclinacao para a frente, `quiquePx` = sobe a cada passo.
   */
  caminhadas?: Caminhada[];
  /**
   * Presente = carrega a maleta preta (a mesma nos tres). `solta`: escapa da
   * mao, voa e cai deitada no chao; `abreEm`: a tampa abre (de costas para a
   * camera: o que tem dentro nunca aparece).
   */
  maleta?: { abreEm?: number; abrirSegundos?: number; solta?: VooObjeto };
  /**
   * Braco livre (lado direito da tela, sem maleta) esticando para pegar alguem:
   * `alcance` 0 = escondido atras do casaco (como sempre), 1 = esticado na
   * horizontal. Cada chave vai ao novo alcance em `segundos` (suave).
   */
  braco?: {
    comprimentoPx: number;
    chaves: { em: number; alcance: number; segundos: number }[];
  };
  /** false = sem chapeu (cabeca lisa). Padrao: com chapeu. */
  chapeu?: boolean;
  /** O chapeu sai da cabeca em `em` e voa ate o chao (fica la). */
  chapeuVoa?: VooObjeto;
  /** Tombo (ep. 2, casca de banana). */
  queda?: QuedaPerseguidor;
  /** true = na faixa da frente da calcada: a cena desenha por cima do Teo. */
  naFrente?: boolean;
};

/** Objeto que sai voando em arco ate o chao: `dx` e `alturaPx` em px do palco. */
export type VooObjeto = {
  em: number;
  dx: number;
  alturaPx: number;
  segundos: number;
  /** Voltas no ar (0.5 = cai de cabeca para baixo). */
  voltas: number;
  /** Pousa mais perto da camera que os pes (px do palco, + = mais para baixo na tela). */
  chaoDy?: number;
};

export type QuedaPerseguidor = {
  /**
   * Angulo do corpo (graus, pivo nos pes; negativo = cai para tras, o topo
   * vai para a esquerda da tela). Comeca em 0; entre duas chaves o corpo
   * acelera (cai). Varias chaves = encosta em alguem e continua (dominos).
   */
  chaves: { em: number; graus: number }[];
  /** Escorregao: os pes deslizam para a frente (px do palco) e as pernas chutam (graus). */
  escorrega?: { px: number; chuteGraus: number; segundos: number };
  /** Achatamento ao bater no chao (na ultima chave). */
  pouso: { limite: number; frequencia: number; amortecimento: number };
};

/** Angulo do tombo no instante t (0 antes da primeira chave). */
export const anguloQueda = (q: QuedaPerseguidor, t: number) => {
  const k = q.chaves;
  if (!k.length || t < k[0].em) return 0;
  let g0 = 0;
  let t0 = k[0].em;
  for (const c of k) {
    if (t < c.em) {
      const u = clamp01((t - t0) / Math.max(1e-3, c.em - t0));
      return lerp(g0, c.graus, u * u);
    }
    g0 = c.graus;
    t0 = c.em;
  }
  return g0;
};

/** Gira (x, y) em graus (sentido do SVG). */
const girar = (x: number, y: number, graus: number) => {
  const r = (graus * Math.PI) / 180;
  return {
    x: x * Math.cos(r) - y * Math.sin(r),
    y: x * Math.sin(r) + y * Math.cos(r),
  };
};

/** Posicao e giro de um objeto em voo (sai de `de`, pousa em `chaoY`). */
const emVoo = (
  v: VooObjeto,
  de: { x: number; y: number },
  chaoY: number,
  giro0: number,
  t: number,
) => {
  const u = clamp01((t - v.em) / Math.max(1e-3, v.segundos));
  return {
    x: de.x + v.dx * u,
    y: lerp(de.y, chaoY, u * u) - v.alturaPx * Math.sin(Math.PI * u),
    giro: giro0 + 360 * v.voltas * u,
    pousou: u >= 1,
    desdePouso: t - v.em - v.segundos,
  };
};

// Chapeu solto, centrado na origem (mesmo desenho do chapeu na cabeca, de frente).
const CHAPEU_MEIO = 44;
const ChapeuSolto: React.FC = () => (
  <g>
    <ellipse cx={0} cy={28} rx={76} ry={13} fill={PALETA.grafiteEscuro} />
    <path
      d="M -42 28 L -36 -34 Q 0 -46 36 -34 L 42 28 Z"
      fill={PALETA.grafiteEscuro}
    />
    <rect x={-41} y={12} width={82} height={10} fill={PALETA.grafite} />
  </g>
);

// Maleta deitada no chao (origem no meio da base): caixa baixa e tampa que abre
// para cima girando na dobradica de tras (esquerda). A abertura fica virada
// para longe da camera: dentro nunca aparece, so o forro da tampa (grafite).
const MaletaDeitada: React.FC<{ abertura: number }> = ({ abertura }) => {
  // Vista de tres quartos: a caixa escura no chao e, aberta, a tampa erguida
  // e inclinada para tras mostrando so o FORRO (grafite). Da caixa aparece so a
  // beirada escura: o que tem dentro nunca aparece. O fecho salta ao abrir.
  const a = abertura;
  const h = 64 * a; // altura da tampa erguida
  const inc = 22 * a; // inclinacao para tras
  return (
    <g>
      {a > 0.02 ? (
        <>
          {/* tampa erguida: borda escura e forro */}
          <path
            d={`M -48 -26 L 48 -26 L ${48 + inc} ${-26 - h} L ${-48 + inc} ${-26 - h} Z`}
            fill={PALETA.grafiteEscuro}
          />
          <path
            d={`M -40 -30 L 40 -30 L ${40 + inc * 0.9} ${-24 - h * 0.92} L ${-40 + inc * 0.9} ${-24 - h * 0.92} Z`}
            fill={PALETA.grafite}
          />
          {/* boca da caixa: so a beirada, escura */}
          <rect
            x={-48}
            y={-32}
            width={96}
            height={8}
            fill={PALETA.grafiteEscuro}
          />
        </>
      ) : null}
      {/* caixa (frente) */}
      <rect
        x={-48}
        y={-26}
        width={96}
        height={26}
        rx={4}
        fill={PALETA.grafiteEscuro}
      />
      <line
        x1={-44}
        y1={-22}
        x2={44}
        y2={-22}
        stroke={PALETA.grafite}
        strokeWidth={3}
      />
      {/* fecho: saltou para fora */}
      <g transform={`rotate(${-60 * a} -8 -22)`}>
        <rect x={-8} y={-22} width={16} height={9} fill={PALETA.grafite} />
      </g>
      {/* risquinhos do estalo enquanto abre */}
      {a > 0.05 && a < 0.999
        ? [-50, -90, -130].map((g, k) => {
            const r = (g * Math.PI) / 180;
            return (
              <line
                key={k}
                x1={60 * Math.cos(r)}
                y1={-40 + 60 * Math.sin(r)}
                x2={90 * Math.cos(r)}
                y2={-40 + 90 * Math.sin(r)}
                stroke={PALETA.grafite}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })
        : null}
    </g>
  );
};

const CASACO = "M -62 -330 L 62 -330 L 80 -100 L -80 -100 Z";
const MEIA_LARGURA_COSTAS = 72;
const ergueDeitado = (graus: number, escala: number) =>
  MEIA_LARGURA_COSTAS * escala * Math.abs(Math.sin((graus * Math.PI) / 180));
const QUADRIL_Y = -112;
const PERNA_X = 22;
// braco com a maleta: do ombro ate a mao, do lado esquerdo da tela
const OMBRO = { x: -64, y: -318 };
const MAO = { x: -94, y: -158 };
const MALETA = { largura: 96, altura: 66, alca: 18 };

export const Perseguidor: React.FC<{
  perseguidor: PerseguidorStoryboard;
  /**
   * "corpo": so o perseguidor; "soltos": so o chapeu e a maleta que voaram
   * (a cena desenha depois de todos, por cima da pilha). Padrao: tudo.
   */
  parte?: "corpo" | "soltos";
}> = ({ perseguidor: p, parte }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (p.desde !== undefined && t < p.desde) return null;
  let v = 0;
  for (const g of p.viradas ?? []) {
    if (t < g.em) break;
    v += (g.para - v) * suave((t - g.em) / Math.max(1e-3, g.segundos));
  }
  const av = Math.abs(v);
  const q = p.queda;
  const caindo = !!q && q.chaves.length > 0 && t >= q.chaves[0].em;
  const voa = p.chapeuVoa;
  const comChapeu = p.chapeu !== false && !(voa && t >= voa.em);
  const solta = p.maleta?.solta;
  const maletaNaMao = !!p.maleta && !(solta && t >= solta.em);

  // ---- andar ----
  const anda = caminhadaNoTempo(p, t);
  const c = caminhadaAtiva(p.caminhadas, t);
  let pes: { x: number; y: number }[] | null = null;
  let sobe = 0;
  let inclina = 0;
  let balanco = 0;
  if (c && anda.peso > 0 && !caindo) {
    const k = c.emenda
      ? 1
      : suave((t - c.inicio) / Math.max(1e-3, c.rampaSegundos));
    pes = [anda.fase, anda.fase + 0.5].map((f) => {
      const pe = peCaminhada(c, f);
      return { x: anda.sentido * pe.x * k, y: pe.y * k };
    });
    sobe =
      anda.peso * (0.5 - 0.5 * Math.cos(4 * Math.PI * anda.fase)) * c.quiquePx;
    inclina = anda.sentido * c.troncoGraus * anda.peso;
    balanco = Math.sin(2 * Math.PI * anda.fase) * c.bracosGraus * anda.peso;
  }

  const pernas = pes ? (
    pes.map((pe, i) => {
      const hx = i === 0 ? -PERNA_X : PERNA_X;
      return (
        <line
          key={i}
          x1={hx}
          y1={QUADRIL_Y - sobe}
          x2={hx + pe.x}
          y2={-pe.y}
          stroke={PALETA.grafiteEscuro}
          strokeWidth={24}
        />
      );
    })
  ) : (
    <>
      <rect
        x={-34}
        y={-112}
        width={24}
        height={112}
        fill={PALETA.grafiteEscuro}
      />
      <rect
        x={10}
        y={-112}
        width={24}
        height={112}
        fill={PALETA.grafiteEscuro}
      />
    </>
  );

  // escorregao: pernas chutando para a frente (giram no quadril)
  const esc = q?.escorrega;
  const uEsc =
    caindo && esc
      ? suave((t - q!.chaves[0].em) / Math.max(1e-3, esc.segundos))
      : 0;
  const chute = esc ? esc.chuteGraus * uEsc : 0;
  const pernasCaindo = (
    <g transform={`rotate(${-chute} 0 ${QUADRIL_Y})`}>
      <rect
        x={-34}
        y={-112}
        width={24}
        height={112}
        fill={PALETA.grafiteEscuro}
      />
      <rect
        x={10}
        y={-112}
        width={24}
        height={112}
        fill={PALETA.grafiteEscuro}
      />
    </g>
  );

  const maleta = maletaNaMao ? (
    <g transform={`rotate(${balanco} ${OMBRO.x} ${OMBRO.y})`}>
      <line
        x1={OMBRO.x}
        y1={OMBRO.y}
        x2={MAO.x}
        y2={MAO.y}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={26}
        strokeLinecap="round"
      />
      {/* a maleta fica pendurada na mao (sempre na vertical) */}
      <g transform={`rotate(${-balanco} ${MAO.x} ${MAO.y})`}>
        <path
          d={`M ${MAO.x - 14} ${MAO.y + 6 + MALETA.alca} L ${MAO.x - 14} ${MAO.y + 4} L ${MAO.x + 14} ${MAO.y + 4} L ${MAO.x + 14} ${MAO.y + 6 + MALETA.alca}`}
          fill="none"
          stroke={PALETA.grafiteEscuro}
          strokeWidth={7}
        />
        <rect
          x={MAO.x - MALETA.largura / 2}
          y={MAO.y + 4 + MALETA.alca}
          width={MALETA.largura}
          height={MALETA.altura}
          rx={6}
          fill={PALETA.grafiteEscuro}
        />
        {/* fecho */}
        <rect
          x={MAO.x - 8}
          y={MAO.y + 12 + MALETA.alca}
          width={16}
          height={9}
          fill={PALETA.grafite}
        />
      </g>
    </g>
  ) : null;

  // braco livre esticando (atras do casaco quando baixado)
  let alc = 0;
  for (const ch of p.braco?.chaves ?? []) {
    if (t < ch.em) break;
    alc +=
      (ch.alcance - alc) * suave((t - ch.em) / Math.max(1e-3, ch.segundos));
  }
  const bracoLivre =
    p.braco && alc > 0.001
      ? (() => {
          const a = ((10 + 68 * alc) * Math.PI) / 180;
          const L = p.braco.comprimentoPx * (0.6 + 0.4 * alc);
          const ox = 56;
          const oy = -312;
          const mx = ox + L * Math.sin(a);
          const my = oy + L * Math.cos(a);
          return (
            <g>
              <line
                x1={ox}
                y1={oy}
                x2={mx}
                y2={my}
                stroke={PALETA.grafiteEscuro}
                strokeWidth={26}
                strokeLinecap="round"
              />
              {/* mao aberta (dedos juntos), do mesmo cinza da cabeca */}
              <ellipse
                cx={mx + 10 * Math.sin(a)}
                cy={my + 10 * Math.cos(a)}
                rx={22}
                ry={15}
                transform={`rotate(${90 - (a * 180) / Math.PI} ${mx + 10 * Math.sin(a)} ${my + 10 * Math.cos(a)})`}
                fill={PALETA.grafite}
              />
            </g>
          );
        })()
      : null;

  const corpo = (
    <>
      {bracoLivre}
      {/* sobretudo */}
      <path d={CASACO} fill={PALETA.grafiteEscuro} />
      {/* abertura do casaco: linha mais clara, desloca um pouco ao virar */}
      <line
        x1={4 * v}
        y1={-300}
        x2={6 * v}
        y2={-104}
        stroke={PALETA.grafite}
        strokeWidth={5}
      />
      {/* pescoco/cabeca lisa, sem rosto (fica mais estreita de perfil) */}
      <ellipse
        cx={6 * v}
        cy={-382}
        rx={44 - 12 * av}
        ry={48}
        fill={PALETA.grafite}
      />
      {/* gola levantada: o lado para onde vira sobe */}
      <path
        d={`M -64 -330 L ${-40 + 6 * v} ${-372 - (v < 0 ? 14 * av : 0)} L -18 -330 Z`}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M 64 -330 L ${40 + 6 * v} ${-372 - (v > 0 ? 14 * av : 0)} L 18 -330 Z`}
        fill={PALETA.grafiteEscuro}
      />
      {comChapeu ? (
        <>
          {/* chapeu: aba e copa deslizam para o lado da virada */}
          <ellipse
            cx={16 * v}
            cy={-418}
            rx={76 - 10 * av}
            ry={13}
            fill={PALETA.grafiteEscuro}
          />
          <path
            d={`M ${-42 + 32 * v} -418 L ${-36 + 32 * v} -480 Q ${0 + 32 * v} -492 ${36 + 32 * v} -480 L ${42 + 32 * v} -418 Z`}
            fill={PALETA.grafiteEscuro}
          />
          {/* fita do chapeu */}
          <rect
            x={-41 + 32 * v}
            y={-434}
            width={82}
            height={10}
            fill={PALETA.grafite}
          />
        </>
      ) : null}
      {maleta}
    </>
  );

  const xPes = p.x + anda.dx + (esc ? esc.px * uEsc : 0);
  const ang = q ? anguloQueda(q, t) : 0;
  // deitando, as costas (meia largura do casaco) ficam apoiadas no chao, nao afundam
  const ergue = ergueDeitado(ang, p.escala);
  // achatamento ao bater no chao (ultima chave)
  let sx = 1;
  let sy = 1;
  if (q && caindo) {
    const ult = q.chaves[q.chaves.length - 1];
    [sx, sy] = escalaDeformacao(
      pulsoElastico(
        t - ult.em,
        -q.pouso.limite,
        q.pouso.frequencia,
        q.pouso.amortecimento,
      ),
    );
  }

  // chapeu e maleta voando (coordenadas do palco), saem de onde estavam no instante `em`
  const noPalco = (lx: number, ly: number, tt: number) => {
    const g = girar(lx * p.escala, ly * p.escala, q ? anguloQueda(q, tt) : 0);
    const ea =
      q?.escorrega && q.chaves.length && tt >= q.chaves[0].em
        ? q.escorrega.px *
          suave((tt - q.chaves[0].em) / Math.max(1e-3, q.escorrega.segundos))
        : 0;
    const er = ergueDeitado(q ? anguloQueda(q, tt) : 0, p.escala);
    return {
      x: p.x + caminhadaNoTempo(p, tt).dx + ea + g.x,
      y: p.y - er + g.y,
    };
  };
  let chapeuVoando: React.ReactNode = null;
  if (voa && p.chapeu !== false && t >= voa.em) {
    const de = noPalco(16 * v, -418 - 34, voa.em);
    const e = emVoo(
      voa,
      de,
      p.y + (voa.chaoDy ?? 0) - CHAPEU_MEIO * p.escala,
      q ? anguloQueda(q, voa.em) : 0,
      t,
    );
    const [cx, cy] = e.pousou
      ? escalaDeformacao(pulsoElastico(e.desdePouso, -0.2, 3, 7))
      : [1, 1];
    chapeuVoando = (
      <g
        transform={`translate(${e.x} ${e.y}) rotate(${e.giro}) scale(${p.escala * cx} ${p.escala * cy})`}
      >
        <ChapeuSolto />
      </g>
    );
  }
  let maletaVoando: React.ReactNode = null;
  if (solta && p.maleta && t >= solta.em) {
    const de = noPalco(
      MAO.x,
      MAO.y + 4 + MALETA.alca + MALETA.altura / 2,
      solta.em,
    );
    const chao = p.y + (solta.chaoDy ?? 0);
    const e = emVoo(solta, de, chao - (MALETA.altura / 2) * p.escala, 0, t);
    const ab = p.maleta.abreEm;
    const abertura =
      ab !== undefined && t >= ab
        ? suave((t - ab) / Math.max(1e-3, p.maleta.abrirSegundos ?? 0.15))
        : 0;
    maletaVoando = e.pousou ? (
      <g transform={`translate(${e.x} ${chao}) scale(${p.escala})`}>
        <MaletaDeitada abertura={abertura} />
      </g>
    ) : (
      <g
        transform={`translate(${e.x} ${e.y}) rotate(${e.giro}) scale(${p.escala})`}
      >
        <rect
          x={-MALETA.largura / 2}
          y={-MALETA.altura / 2}
          width={MALETA.largura}
          height={MALETA.altura}
          rx={6}
          fill={PALETA.grafiteEscuro}
        />
      </g>
    );
  }

  if (parte === "soltos")
    return (
      <g>
        {maletaVoando}
        {chapeuVoando}
      </g>
    );
  return (
    <g>
      <g
        transform={`translate(${xPes} ${p.y - ergue}) scale(${p.escala}) rotate(${ang}) scale(${sx} ${sy})`}
      >
        {caindo ? pernasCaindo : pernas}
        {sobe !== 0 || inclina !== 0 ? (
          <g
            transform={`translate(0 ${-sobe}) rotate(${inclina} 0 ${QUADRIL_Y})`}
          >
            {corpo}
          </g>
        ) : (
          corpo
        )}
      </g>
      {parte === "corpo" ? null : maletaVoando}
      {parte === "corpo" ? null : chapeuVoando}
    </g>
  );
};
