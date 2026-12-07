import React from "react";
import { PALETA } from "../../estilo/paleta";
import { bracoFK, doisOssosIK, pathMembro, Ponto } from "./membros";
import { POSES, PoseValores } from "./poses";
import { PROPORCOES as PR } from "./proporcoes";
import { Cabeca } from "./rosto/Cabeca";
import { EstadoCabelo } from "./rosto/Cabelo";
import { ParamsRosto } from "./rosto/estados";

// Desenho do boneco a partir de valores JA resolvidos (pose, rosto, idle).
// Nenhuma animacao aqui: quem calcula os valores no frame e Boneco.tsx.
// Origem no chao, entre os pes.

export type EstadoBoneco = {
  pose: PoseValores;
  rosto: ParamsRosto | null;
  /** null = sem cabelo (perseguidores). */
  cabelo: EstadoCabelo | null;
  /** Visto de costas: sem rosto, calota de cabelo no alto e nuca branca. */
  costas?: boolean;
  /** Visto de frente andando para a camera: passo em profundidade. */
  frente?: boolean;
  /**
   * Engatinhando (0..1): os bracos sao da pose (maos no chao), sem o bombear da
   * corrida, e as pernas somem atras do corpo deitado.
   */
  engatinha?: number;
  /**
   * De costas: quanto do avanco do pe (px do boneco) vira subida na tela. Quem
   * ve a cena calcula pela projecao do chao (pe plantado fica parado no chao).
   */
  passoFundo?: number;
  /** Subida dos ombros/cabeca pela respiracao (px). */
  respiracao: number;
  /** Deformacao [sx, sy], pivo nos pes. */
  deformacao: [number, number];
  /**
   * Figurino (HISTORIA.md regra 5): perseguidores sao o mesmo boneco de
   * sobretudo e chapeu. `virar` (-1..1): sem rosto, a cabeca vira pela copa
   * e pela aba do chapeu e pela gola.
   */
  figurino?: { tipo: "sobretudo"; virar: number } | null;
  /**
   * Disfarce de cientista (ep. 5): JALECO branco de contorno grafite por cima
   * do moletom (comprido ate o joelho, aberto na frente, mangas brancas) e
   * OCULOS redondos sobre os olhos. O cabelo espetado continua aparecendo.
   */
  disfarce?: { jaleco: boolean; oculos: boolean } | null;
};

/** Jaleco do disfarce: barra abaixo do quadril e meia largura na barra (px do boneco). */
const JALECO = { barraAbaixoQuadril: 140, meiaLarguraBarra: 74, contorno: 5 };

const CORES = {
  moletom: PALETA.grafite,
  calca: PALETA.grafiteEscuro,
  sapato: PALETA.grafiteEscuro,
  pele: PALETA.branco,
  contorno: PALETA.grafite,
};

const T = PR.tronco;

/** De frente: lado para onde o cotovelo do braco esquerdo da tela dobra (o direito, espelhado). */
const DOBRA_FRENTE = 1;

/** Engatinhando de frente: a cabeca desce ate a linha dos ombros (px, no peso 1). */
const CABECA_BAIXA_ENGATINHANDO = 70;
/** Engatinhando: acima deste peso as pernas ficam escondidas atras do corpo (inteiras, sem transparencia). */
const PERNAS_SOMEM_ENGATINHANDO = 0.4;
/** De frente/de costas: acima deste quadrilY (px para baixo) conta como agachado. */
const AGACHADO_QUADRIL_Y = 40;
/** Agachado de frente/de costas: pes afastados (x a largura do quadril) e quanto o joelho abre. */
const PES_AFASTADOS_AGACHADO = 2.6;
const JOELHO_FORA_AGACHADO = 0.7;
/** Correndo de frente: o joelho levantado so abre um pouco (vem para a camera). */
const JOELHO_FORA_FRENTE = 0.3;

/** De costas, sem `passoFundo` dado pela cena. */
const PASSO_FUNDO_PADRAO = 0.3;

// Moletom: trapezio com ombros arredondados. Origem no quadril; base um pouco
// abaixo do quadril para cobrir o cos da calca.
const pathTronco = (
  altura: number,
  barraY: number = T.barraAbaixoQuadril,
  b: number = T.meiaLarguraBarra,
) => {
  const o = T.meiaLarguraOmbros;
  const r = T.raioOmbro;
  return [
    `M ${-b} ${barraY}`,
    `L ${b} ${barraY}`,
    `L ${o} ${-altura + r}`,
    `Q ${o} ${-altura} ${o - r} ${-altura}`,
    `L ${-o + r} ${-altura}`,
    `Q ${-o} ${-altura} ${-o} ${-altura + r}`,
    "Z",
  ].join(" ");
};

// Sobretudo e chapeu dos perseguidores (sobre o mesmo boneco).
const SOBRETUDO = { barraAbaixoQuadril: 150, meiaLarguraBarra: 80 };
const R_CAB = PR.cabecaRaio;

/** Gola levantada: o lado para onde a cabeca vira sobe mais. */
const Gola: React.FC<{ altura: number; virar: number }> = ({
  altura,
  virar: v,
}) => {
  const o = T.meiaLarguraOmbros;
  const y = -altura;
  const sobe = (lado: number) =>
    46 + (Math.sign(v) === lado ? 26 * Math.abs(v) : 0);
  return (
    <>
      <path
        d={`M ${-o + 4} ${y + 6} L ${-o * 0.55 + 10 * v} ${y - sobe(-1)} L ${-o * 0.15} ${y + 6} Z`}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M ${o - 4} ${y + 6} L ${o * 0.55 + 10 * v} ${y - sobe(1)} L ${o * 0.15} ${y + 6} Z`}
        fill={PALETA.grafiteEscuro}
      />
      {/* abertura do casaco */}
      <line
        x1={8 * v}
        y1={y + 30}
        x2={10 * v}
        y2={SOBRETUDO.barraAbaixoQuadril - 4}
        stroke={PALETA.grafite}
        strokeWidth={6}
      />
    </>
  );
};

/** Chapeu sobre a cabeca (origem no centro dela). Copa e aba deslizam ao virar. */
const Chapeu: React.FC<{ virar: number }> = ({ virar: v }) => {
  const R = R_CAB;
  const av = Math.abs(v);
  const dx = 0.42 * R * v;
  const abaY = -R * 0.62;
  const copaW = R * 0.78;
  return (
    <g>
      <ellipse
        cx={0.2 * R * v}
        cy={abaY}
        rx={R * (1.42 - 0.22 * av)}
        ry={R * 0.16}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M ${dx - copaW} ${abaY} L ${dx - copaW * 0.88} ${abaY - R * 0.82} Q ${dx} ${abaY - R * 0.98} ${dx + copaW * 0.88} ${abaY - R * 0.82} L ${dx + copaW} ${abaY} Z`}
        fill={PALETA.grafiteEscuro}
      />
      <rect
        x={dx - copaW * 0.98}
        y={abaY - R * 0.24}
        width={copaW * 1.96}
        height={R * 0.14}
        fill={PALETA.grafite}
      />
    </g>
  );
};

/** Cotovelo e mao de um braco (FK pela pose; com `alvo`, IK ate o ponto). */
const juntasDoBraco = (
  ombro: Ponto,
  angulo: number,
  dobra: number,
  alvo: { pt: Ponto; peso: number } | undefined,
  lado: 1 | -1,
): { cotovelo: Ponto; mao: Ponto } => {
  const fk = bracoFK(ombro, angulo, dobra, PR.braco, PR.antebraco);
  let { cotovelo, mao } = fk;
  if (alvo && alvo.peso > 0) {
    mao = {
      x: fk.mao.x + (alvo.pt.x - fk.mao.x) * alvo.peso,
      y: fk.mao.y + (alvo.pt.y - fk.mao.y) * alvo.peso,
    };
    cotovelo = doisOssosIK(ombro, mao, PR.braco, PR.antebraco, lado);
    // fora de alcance: a mao fica na ponta do braco esticado
    const dx = mao.x - ombro.x;
    const dy = mao.y - ombro.y;
    const d = Math.hypot(dx, dy);
    const max = PR.braco + PR.antebraco;
    if (d > max)
      mao = { x: ombro.x + (dx / d) * max, y: ombro.y + (dy / d) * max };
  }
  return { cotovelo, mao };
};

/**
 * Pegada das duas maos (objeto segurado com as duas, ex.: o martelo), no
 * referencial em que foi calculada. `angulo`: direcao media dos antebracos
 * (graus no SVG, 0 = para a direita, 90 = para baixo): o cabo sai das maos
 * nessa direcao. `centro`: meio entre as maos.
 */
export type PegadaMaos = {
  maoE: Ponto;
  maoD: Ponto;
  centro: Ponto;
  angulo: number;
};

const mediaAngulos = (a: number, b: number) => {
  const r = Math.PI / 180;
  return (
    Math.atan2(Math.sin(a * r) + Math.sin(b * r), Math.cos(a * r) + Math.cos(b * r)) / r
  );
};

/** Pegada das duas maos no referencial do TRONCO (origem no quadril, sem a rotacao do tronco). */
export const pegadaNoTronco = (
  pose: PoseValores,
  respiracao: number,
  alvoMaoD?: { pt: Ponto; peso: number },
): PegadaMaos => {
  const altura = T.altura + respiracao;
  const oy = -altura + PR.ombro.recuoY;
  const ox = T.meiaLarguraOmbros - PR.ombro.recuoX;
  const e = juntasDoBraco({ x: -ox, y: oy }, pose.ombroE, pose.cotoveloE, undefined, -1);
  const d = juntasDoBraco({ x: ox, y: oy }, pose.ombroD, pose.cotoveloD, alvoMaoD, -1);
  const ang = (c: Ponto, m: Ponto) => (Math.atan2(m.y - c.y, m.x - c.x) * 180) / Math.PI;
  return {
    maoE: e.mao,
    maoD: d.mao,
    centro: { x: (e.mao.x + d.mao.x) / 2, y: (e.mao.y + d.mao.y) / 2 },
    angulo: mediaAngulos(ang(e.cotovelo, e.mao), ang(d.cotovelo, d.mao)),
  };
};

/** Lado de uma mao: "esquerda"/"direita" DA TELA (mesma convencao de E/D das poses). */
export type LadoMao = "esquerda" | "direita";

/**
 * Pose como ela e DESENHADA: de costas/de frente os bracos ficam espelhados
 * junto do corpo (o balanco de lado vira profundidade). Pura.
 */
export const poseDesenhada = (estado: EstadoBoneco): PoseValores =>
  (estado.costas || estado.frente) && !estado.engatinha
    ? {
        ...estado.pose,
        // a inclinacao da corrida e para a frente/tras: na tela quase nao aparece
        tronco: 0.2 * estado.pose.tronco,
        // o balanco de lado (os dois bracos para o mesmo lado da tela) nao
        // existe de frente/de costas: os bracos ficam ESPELHADOS. De frente,
        // o braco que vai para a frente no ciclo dobra o cotovelo e a mao sobe;
        // o outro fica baixo (alternando: bombeando)
        ombroE: estado.costas
          ? -12 - 0.06 * Math.abs(estado.pose.ombroE + 10)
          : -26,
        ombroD: estado.costas
          ? 12 + 0.06 * Math.abs(estado.pose.ombroD - 10)
          : 26,
        cotoveloE: estado.costas
          ? 8
          : DOBRA_FRENTE * (15 + 1.8 * Math.max(0, estado.pose.ombroE + 10)),
        cotoveloD: estado.costas
          ? -8
          : -DOBRA_FRENTE * (15 + 1.8 * Math.max(0, estado.pose.ombroD - 10)),
      }
    : estado.pose;

/**
 * Quadril e pes como sao desenhados (coords do boneco, antes da deformacao).
 * De costas/de frente o avanco de cada pe vira altura na tela e o quadril
 * desce se a perna nao alcanca. Pura.
 */
export const quadrilEPes = (estado: EstadoBoneco, pose: PoseValores) => {
  const profundo = estado.costas === true || estado.frente === true;
  const passoFundo = estado.passoFundo ?? PASSO_FUNDO_PADRAO;
  const quadril: Ponto = {
    x: pose.quadrilX,
    y: -PR.quadrilAltura + pose.quadrilY,
  };
  // agachado (quadril bem baixo): pes mais afastados e joelhos abrindo para fora
  const agachado = pose.quadrilY > AGACHADO_QUADRIL_Y;
  const peCostas = (
    peX: number,
    peY: number,
    neutroX: number,
    lado: -1 | 1,
  ): Ponto => ({
    x:
      quadril.x +
      lado * PR.quadrilLargura * (agachado ? PES_AFASTADOS_AGACHADO : 1),
    y: -peY - (peX - quadril.x - neutroX) * passoFundo,
  });
  const peE = profundo
    ? peCostas(pose.peEX, pose.peEY, POSES.neutro.peEX, -1)
    : { x: pose.peEX, y: -pose.peEY };
  const peD = profundo
    ? peCostas(pose.peDX, pose.peDY, POSES.neutro.peDX, 1)
    : { x: pose.peDX, y: -pose.peDY };
  if (profundo) {
    const alcance = PR.coxa + PR.canela;
    const maisBaixo = Math.max(peE.y, peD.y) - PR.pe.ry;
    quadril.y = Math.max(quadril.y, maisBaixo - alcance);
  }
  return { quadril, peE, peD, agachado, profundo };
};

/** Alvo da mao direita (coords do boneco) levado ao referencial do tronco (desfaz deformacao, quadril e rotacao). */
const alvoNoTronco = (
  alvoMaoD: { pt: Ponto; peso: number } | undefined,
  deformacao: [number, number],
  quadril: Ponto,
  tronco: number,
): { pt: Ponto; peso: number } | undefined => {
  if (!alvoMaoD) return undefined;
  const lx = alvoMaoD.pt.x / deformacao[0] - quadril.x;
  const ly = alvoMaoD.pt.y / deformacao[1] - quadril.y;
  const r = (-tronco * Math.PI) / 180;
  return {
    pt: {
      x: lx * Math.cos(r) - ly * Math.sin(r),
      y: lx * Math.sin(r) + ly * Math.cos(r),
    },
    peso: alvoMaoD.peso,
  };
};

const rotacaoAntebraco = (cotovelo: Ponto, mao: Ponto) =>
  (Math.atan2(mao.y - cotovelo.y, mao.x - cotovelo.x) * 180) / Math.PI - 90;

/**
 * Uma mao no referencial do TRONCO: centro da mao e a rotacao do antebraco
 * (graus SVG; o referencial da mao e translate(mao) rotate(rotacao), com +y =
 * do cotovelo para a mao), exatamente como o <Braco> a desenha.
 */
export const maoNoTronco = (
  pose: PoseValores,
  respiracao: number,
  lado: LadoMao,
  alvoMaoD?: { pt: Ponto; peso: number },
): { mao: Ponto; cotovelo: Ponto; rotacao: number } => {
  const altura = T.altura + respiracao;
  const oy = -altura + PR.ombro.recuoY;
  const ox = T.meiaLarguraOmbros - PR.ombro.recuoX;
  const j =
    lado === "esquerda"
      ? juntasDoBraco({ x: -ox, y: oy }, pose.ombroE, pose.cotoveloE, undefined, -1)
      : juntasDoBraco({ x: ox, y: oy }, pose.ombroD, pose.cotoveloD, alvoMaoD, -1);
  return {
    mao: j.mao,
    cotovelo: j.cotovelo,
    rotacao: rotacaoAntebraco(j.cotovelo, j.mao),
  };
};

/**
 * Uma mao no referencial do BONECO (origem no chao entre os pes, como no
 * <g> de fora do BonecoVisual): tronco girado, quadril, deformacao e o espelho
 * de costas aplicados. `rotacao`: giro do referencial da mao (graus SVG), e
 * `escalaX`/`escalaY`: a escala que ainda age sobre ele (deformacao; negativa
 * em x de costas). Mesmas contas do desenho: a mao desenhada cai aqui.
 */
export const maoNoBoneco = (
  estado: EstadoBoneco,
  lado: LadoMao,
  alvoMaoD?: { pt: Ponto; peso: number },
): { mao: Ponto; rotacao: number; escalaX: number; escalaY: number } => {
  const pose = poseDesenhada(estado);
  const { quadril } = quadrilEPes(estado, pose);
  const alvo = alvoNoTronco(alvoMaoD, estado.deformacao, quadril, pose.tronco);
  const m = maoNoTronco(pose, estado.respiracao, lado, alvo);
  const r = (pose.tronco * Math.PI) / 180;
  const sx = (estado.costas ? -1 : 1) * estado.deformacao[0];
  const sy = estado.deformacao[1];
  return {
    mao: {
      x: (quadril.x + m.mao.x * Math.cos(r) - m.mao.y * Math.sin(r)) * sx,
      y: (quadril.y + m.mao.x * Math.sin(r) + m.mao.y * Math.cos(r)) * sy,
    },
    rotacao: m.rotacao + pose.tronco,
    escalaX: sx,
    escalaY: sy,
  };
};

/**
 * Objeto segurado numa mao so (ex.: o martelo). `desenho` recebe a rotacao do
 * antebraco (graus, referencial do tronco) e desenha NO REFERENCIAL DA MAO
 * (origem no centro da mao, +y = do cotovelo para a mao), por baixo do punho:
 * o mesmo transform do lapis. `atras` = por tras do moletom (o punho continua
 * por cima).
 */
export type ObjetoNaMaoVisual = {
  mao: LadoMao;
  desenho: (rotacaoAntebracoGraus: number) => React.ReactNode;
  atras?: boolean;
};

/**
 * Jaleco aberto na frente: a fresta do moletom (grafite) descendo do peito ate
 * a barra, a gola em V e um bolso no peito. De costas: so a costura do meio.
 */
const DetalhesJaleco: React.FC<{ altura: number; costas: boolean }> = ({ altura, costas }) => {
  const barra = JALECO.barraAbaixoQuadril;
  if (costas)
    return (
      <line x1={0} y1={-altura + 40} x2={0} y2={barra - 4} stroke={PALETA.grafite} strokeWidth={4} />
    );
  return (
    <>
      {/* o moletom aparecendo na abertura da frente */}
      <path
        d={`M -14 ${-altura + 6} L 14 ${-altura + 6} L 7 ${-altura + 70} L 6 ${barra - 3} L -6 ${barra - 3} L -7 ${-altura + 70} Z`}
        fill={CORES.moletom}
      />
      {/* lapelas */}
      <path d={`M -30 ${-altura + 2} L -7 ${-altura + 74}`} stroke={PALETA.grafite} strokeWidth={4} strokeLinecap="round" />
      <path d={`M 30 ${-altura + 2} L 7 ${-altura + 74}`} stroke={PALETA.grafite} strokeWidth={4} strokeLinecap="round" />
      {/* bolso no peito com duas canetas */}
      <rect x={22} y={-altura + 88} width={30} height={26} fill="none" stroke={PALETA.grafite} strokeWidth={4} />
      <line x1={30} y1={-altura + 78} x2={30} y2={-altura + 92} stroke={PALETA.grafiteEscuro} strokeWidth={4} strokeLinecap="round" />
      <line x1={40} y1={-altura + 80} x2={40} y2={-altura + 92} stroke={PALETA.grafite} strokeWidth={4} strokeLinecap="round" />
    </>
  );
};

const Braco: React.FC<{
  ombro: Ponto;
  angulo: number;
  dobra: number;
  /** Alcancar um ponto (coords do tronco) com IK; peso 0 = so a pose, 1 = no alvo. */
  alvo?: { pt: Ponto; peso: number };
  /** Lado para onde o cotovelo dobra no IK (-1 esquerda da tela, +1 direita). */
  lado: 1 | -1;
  /** clipPath do tronco: a separacao so aparece onde o braco passa sobre o moletom. */
  clipSeparacao: string | null;
  /** Objeto na mao (ex.: lapis), desenhado no referencial do antebraco: origem na mao, +y = do cotovelo para a mao. Fica por baixo do punho. */
  naMao?: (rotacaoAntebracoGraus: number) => React.ReactNode;
  cor: string;
  /** Manga clara (jaleco): contorno desta cor por fora do braco. */
  contorno?: string;
}> = ({ ombro, angulo, dobra, alvo, lado, clipSeparacao, naMao, cor, contorno }) => {
  const { cotovelo, mao } = juntasDoBraco(ombro, angulo, dobra, alvo, lado);
  // Separacao do tronco (mesma cor do moletom): contorno cor de papel por baixo
  // SO do antebraco (metade final da curva, que passa pelo cotovelo em t = 0.5),
  // com ponta reta no cotovelo para nao morder o moletom perto da axila.
  const ctrl = {
    x: 2 * cotovelo.x - (ombro.x + mao.x) / 2,
    y: 2 * cotovelo.y - (ombro.y + mao.y) / 2,
  };
  const ctrlAntebraco = { x: (ctrl.x + mao.x) / 2, y: (ctrl.y + mao.y) / 2 };
  const rotAntebraco = rotacaoAntebraco(cotovelo, mao);
  return (
    <>
      {clipSeparacao ? (
        <path
          d={`M ${cotovelo.x} ${cotovelo.y} Q ${ctrlAntebraco.x} ${ctrlAntebraco.y} ${mao.x} ${mao.y}`}
          fill="none"
          stroke={PALETA.papel}
          strokeWidth={PR.espessura.braco + PR.espessura.separacao * 2}
          strokeLinecap="butt"
          clipPath={`url(#${clipSeparacao})`}
        />
      ) : null}
      {contorno ? (
        <path
          d={pathMembro(ombro, cotovelo, mao)}
          fill="none"
          stroke={contorno}
          strokeWidth={PR.espessura.braco + 2 * JALECO.contorno}
          strokeLinecap="round"
        />
      ) : null}
      <path
        d={pathMembro(ombro, cotovelo, mao)}
        fill="none"
        stroke={cor}
        strokeWidth={PR.espessura.braco}
        strokeLinecap="round"
      />
      {naMao ? (
        <g transform={`translate(${mao.x} ${mao.y}) rotate(${rotAntebraco})`}>
          {naMao(rotAntebraco)}
        </g>
      ) : null}
      <circle
        cx={mao.x}
        cy={mao.y}
        r={PR.mao}
        fill={CORES.pele}
        stroke={CORES.contorno}
        strokeWidth={PR.espessura.contornoMao}
      />
    </>
  );
};

const Perna: React.FC<{
  quadril: Ponto;
  pe: Ponto;
  lado: 1 | -1;
  reta?: boolean;
  /** Perna reta que dobra: quanto o joelho vai para fora (0 = nada, 1 = dobra inteira de lado). */
  joelhoFora?: number;
}> = ({ quadril, pe, lado, reta = false, joelhoFora }) => {
  // a perna termina no tornozelo (acima do chao), o sapato fica por baixo
  const tornozelo: Ponto = { x: pe.x, y: pe.y - PR.pe.ry };
  // reta (de costas): o joelho dobra na direcao da camera, nao aparece; a
  // perna nunca passa do comprimento de coxa + canela
  if (reta) {
    const dx = tornozelo.x - quadril.x;
    const dy = tornozelo.y - quadril.y;
    const d = Math.hypot(dx, dy);
    const max = PR.coxa + PR.canela;
    if (d > max) {
      tornozelo.x = quadril.x + (dx * max) / d;
      tornozelo.y = quadril.y + (dy * max) / d;
    }
  }
  const ik = doisOssosIK(quadril, tornozelo, PR.coxa, PR.canela, lado);
  const meio = {
    x: (quadril.x + tornozelo.x) / 2,
    y: (quadril.y + tornozelo.y) / 2,
  };
  // de frente/de costas o joelho dobra na direcao da camera: so abre `joelhoFora`
  const fora = joelhoFora ?? 0;
  const joelho = reta
    ? { x: meio.x + (ik.x - meio.x) * fora, y: meio.y + (ik.y - meio.y) * fora }
    : ik;
  return (
    <>
      <path
        d={pathMembro(quadril, joelho, tornozelo)}
        fill="none"
        stroke={CORES.calca}
        strokeWidth={PR.espessura.perna}
        strokeLinecap="round"
      />
      <ellipse
        cx={reta ? tornozelo.x : pe.x + lado * PR.pe.avanco}
        cy={tornozelo.y}
        rx={PR.pe.rx}
        ry={PR.pe.ry}
        fill={CORES.sapato}
      />
    </>
  );
};

/**
 * camada: "tudo" (padrao); "corpo" = tudo menos os bracos; "bracos" = so os
 * bracos. Use as duas ultimas para por o corpo atras de uma mesa e os bracos na frente.
 */
export type CamadaBoneco = "tudo" | "corpo" | "bracos";

export const BonecoVisual: React.FC<{
  estado: EstadoBoneco;
  id: string;
  camada?: CamadaBoneco;
  /** Mao direita da tela alcancando um ponto (coords do boneco, origem nos pes). */
  alvoMaoD?: { pt: Ponto; peso: number };
  /** false = sem a linha cor de papel entre braco e moletom (ex.: bracos sobre uma mesa, tronco escondido). */
  separacao?: boolean;
  /** Objeto na mao direita da tela (ver Braco.naMao). */
  naMaoD?: (rotacaoAntebracoGraus: number) => React.ReactNode;
  /** true = braco esquerdo da tela desenhado NA FRENTE da cabeca (mao na boca). */
  maoENaFrente?: boolean;
  /** Corrida de lado: os dois joelhos dobram para este lado (+1/-1, no boneco). Ausente = para fora. */
  joelhos?: 1 | -1;
  /** Algo preso a cabeca (ex.: suor), origem no centro dela; recebe a rotacao acumulada (graus) e o raio. */
  naCabeca?: (rotacaoGraus: number, raio: number) => React.ReactNode;
  /**
   * Objeto segurado com as DUAS maos (ex.: o martelo), desenhado no referencial
   * do tronco (px do boneco) por baixo dos bracos; recebe a pegada das maos.
   * `atras` = por tras do moletom tambem (ex.: o martelo erguido atras da cabeca).
   */
  entreMaos?: {
    desenho: (pegada: PegadaMaos) => React.ReactNode;
    atras?: boolean;
  };
  /** Objeto segurado numa mao so (ver ObjetoNaMaoVisual). */
  objetoNaMao?: ObjetoNaMaoVisual;
}> = ({
  estado,
  id,
  camada = "tudo",
  alvoMaoD,
  separacao = true,
  naMaoD,
  maoENaFrente = false,
  joelhos,
  naCabeca,
  entreMaos,
  objetoNaMao,
}) => {
  const corpo = camada !== "bracos";
  // de costas: o boneco espelha (a mao do lapis troca de lado, como quem vira),
  // sem a linha cor de papel nos bracos, e o passo vai para o FUNDO: o avanco do
  // pe (x do passo de lado) vira altura na tela (pe da frente mais acima, longe)
  const costas = estado.costas === true;
  const comSeparacao = separacao && !costas;
  const uid = React.useId();
  const clipTronco = `${id}-tronco-${camada}-${uid}`.replace(
    /[^a-zA-Z0-9_-]/g,
    "_",
  );
  const bracos = camada !== "corpo";
  const { rosto, cabelo, respiracao, deformacao } = estado;
  // de costas o balanco dos bracos vai para a profundidade: na tela, eles
  // ficam quase parados junto do corpo (sem cruzar as costas)
  const pose = poseDesenhada(estado);
  const fig = estado.figurino ?? null;
  const jaleco = !fig && !!estado.disfarce?.jaleco;
  const oculos = !!estado.disfarce?.oculos;
  const corRoupa = fig ? PALETA.grafiteEscuro : jaleco ? PALETA.branco : CORES.moletom;
  const contornoManga = jaleco ? PALETA.grafite : undefined;
  // de costas: o avanco de cada pe vira altura na tela (ver quadrilEPes);
  // agachado: pes mais afastados e joelhos abrindo para fora
  const { quadril, peE, peD, agachado, profundo } = quadrilEPes(estado, pose);
  // respiracao: o tronco estica um pouco para cima e leva ombros e cabeca junto
  const altura = T.altura + respiracao;
  // sobretudo: desce ate o joelho e abre um pouco na barra
  const dTronco = fig
    ? pathTronco(
        altura,
        SOBRETUDO.barraAbaixoQuadril,
        SOBRETUDO.meiaLarguraBarra,
      )
    : jaleco
      ? pathTronco(altura, JALECO.barraAbaixoQuadril, JALECO.meiaLarguraBarra)
      : pathTronco(altura);
  const ombroY = -altura + PR.ombro.recuoY;
  const ombroX = T.meiaLarguraOmbros - PR.ombro.recuoX;
  const topoPescoco = -altura;
  const centroCabeca =
    topoPescoco - PR.pescoco - PR.cabecaRaio + PR.cabecaSobrePescoco;

  // alvo da mao no espaco do tronco (desfaz deformacao, quadril e rotacao)
  const alvoTronco = alvoNoTronco(alvoMaoD, deformacao, quadril, pose.tronco);

  const objetoEntreMaos = entreMaos
    ? entreMaos.desenho(pegadaNoTronco(pose, respiracao, alvoTronco))
    : null;

  // objeto numa mao so: na frente = dentro do <Braco> (por baixo do punho);
  // atras = antes do moletom, no mesmo referencial da mao
  const objMaoFrente =
    objetoNaMao && !objetoNaMao.atras ? objetoNaMao : undefined;
  const naMaoE =
    objMaoFrente?.mao === "esquerda" ? objMaoFrente.desenho : undefined;
  const naMaoDireita =
    objMaoFrente?.mao === "direita"
      ? (rot: number) => (
          <>
            {objMaoFrente.desenho(rot)}
            {naMaoD?.(rot)}
          </>
        )
      : naMaoD;
  let objetoAtras: React.ReactNode = null;
  if (objetoNaMao?.atras) {
    const m = maoNoTronco(pose, respiracao, objetoNaMao.mao, alvoTronco);
    objetoAtras = (
      <g transform={`translate(${m.mao.x} ${m.mao.y}) rotate(${m.rotacao})`}>
        {objetoNaMao.desenho(m.rotacao)}
      </g>
    );
  }

  const bracoE = (
    <Braco
      clipSeparacao={comSeparacao ? clipTronco : null}
      ombro={{ x: -ombroX, y: ombroY }}
      angulo={pose.ombroE}
      dobra={pose.cotoveloE}
      lado={-1}
      naMao={naMaoE}
      cor={corRoupa}
      contorno={contornoManga}
    />
  );

  return (
    <g
      transform={`scale(${costas ? -deformacao[0] : deformacao[0]} ${deformacao[1]})`}
    >
      {corpo ? (
        <>
          {/* pernas e cos da calca (engatinhando: escondidas atras do corpo) */}
          <g
            visibility={
              (estado.engatinha ?? 0) > PERNAS_SOMEM_ENGATINHANDO
                ? "hidden"
                : undefined
            }
          >
            <Perna
              quadril={{ x: quadril.x - PR.quadrilLargura, y: quadril.y }}
              pe={peE}
              lado={joelhos ?? -1}
              reta={profundo}
              joelhoFora={
                agachado
                  ? JOELHO_FORA_AGACHADO
                  : costas
                    ? 0
                    : JOELHO_FORA_FRENTE
              }
            />
            <Perna
              quadril={{ x: quadril.x + PR.quadrilLargura, y: quadril.y }}
              pe={peD}
              lado={joelhos ?? 1}
              reta={profundo}
              joelhoFora={
                agachado
                  ? JOELHO_FORA_AGACHADO
                  : costas
                    ? 0
                    : JOELHO_FORA_FRENTE
              }
            />
            <rect
              x={quadril.x - PR.quadrilLargura - PR.cos.folgaX}
              y={quadril.y - PR.cos.acimaQuadril}
              width={(PR.quadrilLargura + PR.cos.folgaX) * 2}
              height={PR.cos.altura}
              rx={PR.cos.raio}
              fill={CORES.calca}
            />
          </g>
        </>
      ) : null}
      {/* tronco, bracos e cabeca giram juntos no quadril */}
      <g
        transform={`translate(${quadril.x} ${quadril.y}) rotate(${pose.tronco})`}
      >
        {bracos && entreMaos?.atras ? objetoEntreMaos : null}
        {bracos ? objetoAtras : null}
        {corpo ? (
          <>
            <line
              x1={0}
              y1={topoPescoco + 4}
              x2={0}
              y2={centroCabeca}
              stroke={CORES.contorno}
              strokeWidth={PR.espessura.pescoco}
            />
            <path
              d={dTronco}
              fill={corRoupa}
              stroke={jaleco ? PALETA.grafite : undefined}
              strokeWidth={jaleco ? JALECO.contorno : undefined}
              strokeLinejoin="round"
            />
            {fig ? <Gola altura={altura} virar={fig.virar} /> : null}
            {jaleco ? <DetalhesJaleco altura={altura} costas={costas} /> : null}
          </>
        ) : null}
        {bracos ? (
          <>
            <clipPath id={clipTronco}>
              <path d={dTronco} />
            </clipPath>
            {entreMaos && !entreMaos.atras ? objetoEntreMaos : null}
            {maoENaFrente ? null : bracoE}
            <Braco
              clipSeparacao={comSeparacao ? clipTronco : null}
              ombro={{ x: ombroX, y: ombroY }}
              angulo={pose.ombroD}
              dobra={pose.cotoveloD}
              alvo={alvoTronco}
              naMao={naMaoDireita}
              // cotovelo baixo, perto do corpo (postura de escrever)
              lado={-1}
              cor={corRoupa}
              contorno={contornoManga}
            />
          </>
        ) : null}
        {/* cabeca: pivo na base do pescoco */}
        {corpo ? (
          <g
            transform={`translate(0 ${topoPescoco + CABECA_BAIXA_ENGATINHANDO * (estado.engatinha ?? 0)}) rotate(${pose.cabeca})`}
          >
            {/* a deformacao estica o corpo, mas a cabeca continua redonda */}
            <g
              transform={`translate(0 ${centroCabeca - topoPescoco}) scale(${1 / deformacao[0]} ${1 / deformacao[1]})`}
            >
              <Cabeca
                rosto={estado.costas ? null : rosto}
                cabelo={cabelo}
                id={id}
                costas={estado.costas}
                oculos={oculos && !estado.costas}
              />
              {fig ? <Chapeu virar={fig.virar} /> : null}
              {naCabeca?.(pose.tronco + pose.cabeca, PR.cabecaRaio)}
            </g>
          </g>
        ) : null}
        {bracos && maoENaFrente ? bracoE : null}
      </g>
    </g>
  );
};
