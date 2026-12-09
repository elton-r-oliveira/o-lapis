import React, { useContext } from "react";
import { Suor, SuorStoryboard } from "../efeitos/Suor";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { canalMola, ChaveMola, NomeMola } from "../../animacao/mola";
import { ConfigOlhar, olharNoFrame } from "../../animacao/olhar";
import {
  ConfigPiscar,
  fechamentoPiscar,
  PISCAR_PADRAO,
} from "../../animacao/piscar";
import { balancoRuido } from "../../animacao/ruido";
import { ciclo, suave } from "../../animacao/tempo";
import { InicioCenaSegundos } from "../../tempoCena";
import { PontaLapis } from "../traco/PontaLapis";
import {
  BonecoVisual,
  CamadaBoneco,
  EstadoBoneco,
  LadoMao,
  maoNoBoneco,
  ObjetoNaMaoVisual,
  PegadaMaos,
  pegadaNoTronco,
} from "./BonecoVisual";
import { Ponto } from "./membros";
import { PROPORCOES } from "./proporcoes";
import {
  ConfigMarcha,
  corpoFluido,
  estadoMarcha,
  PassoMarcha,
  passoNaVelocidade,
  peMarcha,
} from "./marcha";
import { EstadoCabelo } from "./rosto/Cabelo";
import {
  CAMPOS_CORPO,
  CAMPOS_POSE,
  NomePose,
  POSES,
  POSES_GIRO_CURTO,
  PoseValores,
} from "./poses";
import {
  BOCAS,
  EstadoBoca,
  EstadoOlhos,
  EstadoSobrancelhas,
  lerpParams,
  OLHOS,
  ParamsRosto,
  SOBRANCELHAS,
} from "./rosto/estados";

// Boneco animado. Tudo vem de `boneco` (storyboard); tempos em segundos da cena.
//  - poses: troca por mola, com antecipacao; bracos e cabeca chegam depois
//    (acompanhamento) com mola elastica;
//  - rosto: expressoes trocam em `trocaSegundos` (interpolacao de parametros),
//    olhar com mola + micro-sacadas, piscar irregular com semente;
//  - idle: respiracao e balanco de ruido (lentos e continuos; 0 = imovel);
//  - sustos: pulso de esticar/achatar com pivo nos pes.

export type ChavePose = {
  em: number;
  pose: NomePose;
  mola?: NomeMola;
  /** Recuo antes do movimento (fracao do deslocamento) e sua duracao. */
  antecipacao?: number;
  antecipacaoSegundos?: number;
  /**
   * Ombros pelo caminho mais curto ate a pose (ex.: o braco passando por cima
   * da cabeca em vez de por baixo). A volta extra (360 graus) continua valendo
   * nas chaves seguintes, sem o braco girar de volta. Padrao: so as poses de
   * POSES_GIRO_CURTO.
   */
  giroCurto?: boolean;
};

/**
 * De quatro visto de frente: cabeca baixa entre os ombros (o tronco vai para o
 * fundo, ver ENCURTA_ENGATINHANDO; pernas escondidas atras dele), bracos retos
 * ate o chao, abertos. A mao que sobe (0..1) sai do chao com o cotovelo para
 * fora e vai para a frente; o corpo pende para o lado apoiado.
 */
/**
 * Engatinhando de frente: o tronco esta deitado, indo para o fundo (escorco),
 * entao na tela sobra so a linha dos ombros embaixo da cabeca (px que somem).
 */
const ENCURTA_ENGATINHANDO = 185;

const engatinhando = (sobeE: number, sobeD: number, s: number): PoseValores => ({
  quadrilX: 10 * s,
  quadrilY: 31 + 8 * Math.abs(s),
  peEX: POSES.neutro.peEX,
  peEY: 0,
  peDX: POSES.neutro.peDX,
  peDY: 0,
  tronco: 4 * s,
  cabeca: 3 * s,
  ombroE: -25 - 22 * sobeE,
  cotoveloE: 58 * sobeE,
  ombroD: 25 + 22 * sobeD,
  cotoveloD: -58 * sobeD,
});

export type ChaveExpressao = {
  em: number;
  olhos?: EstadoOlhos;
  sobrancelhas?: EstadoSobrancelhas;
  boca?: EstadoBoca;
};

export type BonecoStoryboard = {
  /** Semente fixa do personagem (piscar, ruido, ids). */
  semente: string;
  /** Posicao dos pes no palco (px) e escala. */
  x: number;
  y: number;
  escala: number;
  espelhar?: boolean;
  /**
   * Marcha de lado (ep. 2): um ciclo unico de andar e correr guiado pela
   * velocidade (ver marcha.ts). Presente = TODAS as caminhadas do boneco usam
   * a marcha: os campos de estilo de cada caminhada sao ignorados (so valem
   * posicao, tempos, rampaSegundos e emenda). Ausente = caminhada antiga (ep. 1).
   */
  marcha?: ConfigMarcha;
  /** A primeira chave (em 0) e a pose inicial. */
  poses: ChavePose[];
  /** Atraso dos bracos em relacao ao corpo. */
  acompanhamentoSegundos: number;
  /** Atraso da cabeca = acompanhamentoSegundos x este fator (padrao 1.5). */
  atrasoCabecaFator?: number;
  /** Mola dos bracos e da cabeca, que chegam depois (padrao "elastica"). */
  molaAcompanhamento?: NomeMola;
  idle: {
    respiracao: { amplitudePx: number; cicloSegundos: number };
    balanco: {
      graus: number;
      cicloSegundos: number;
      /** Balanco da cabeca relativo ao do tronco (padrao: 1.5x amplitude, 0.8x ciclo). */
      cabecaAmplitudeFator?: number;
      cabecaCicloFator?: number;
    };
  };
  sustos?: { em: number; intensidade: number }[];
  /**
   * Acenos (tchauzinho, ep. 4): entre `inicio` e `fim` o cotovelo direito da tela
   * oscila +-`graus` com periodo `cicloSegundos` (a mao abana). Entra e sai em
   * meio ciclo. Use com a pose `tchauzinho` (ou qualquer pose de mao erguida).
   */
  acenos?: { inicio: number; fim: number; cicloSegundos: number; graus: number }[];
  /**
   * Disfarce de cientista (ep. 5) por intervalo: jaleco por cima do moletom
   * e/ou oculos redondos entre `de` e `ate` (segundos da cena).
   */
  disfarces?: { de: number; ate: number; jaleco: boolean; oculos: boolean }[];
  /**
   * Quiques: o corpo inteiro sobe e desce no ritmo de passos (corrida, trote).
   * Envelope suave de um ciclo na entrada e na saida.
   */
  quiques?: {
    inicio: number;
    fim: number;
    cicloSegundos: number;
    amplitudePx: number;
  }[];
  /**
   * Cabelo (movimento secundario). null = sem cabelo. O cabelo segue a
   * rotacao da cabeca com `atrasoQuadros` de atraso e a mola `mola` (menos
   * amortecida), balanca no susto e no quique. Sem movimento da cabeca,
   * sem susto e sem quique, fica imovel.
   */
  cabelo: null | {
    atrasoQuadros: number;
    mola: NomeMola;
    /** Quanto da diferenca de rotacao (cabeca atrasada - cabeca) vira giro do cabelo. */
    ganhoRotacao: number;
    /** Pulso do susto: giro (graus), esticar das pontas, frequencia e amortecimento. */
    susto: {
      graus: number;
      esticar: number;
      frequencia: number;
      amortecimento: number;
    };
    /** Reacao ao quique: giro (graus) e esticar por unidade de quique. */
    quique: { graus: number; esticar: number };
  };
  deformacao?: { limite: number; frequencia: number; amortecimento: number };
  /**
   * Caminhadas: o boneco anda de `deX` a `paraX` (px do palco, somados a `x`)
   * entre `inicio` e `fim`. A velocidade sobe e desce em `rampaSegundos`; o
   * passo acompanha a distancia percorrida (pe de apoio parado no chao), os
   * bracos balancam ao contrario das pernas e o corpo quica a cada passo.
   */
  caminhadas?: Caminhada[];
  /**
   * Lapis na mao direita da tela entre `em` e `ate`. Posicao e angulo no
   * referencial do antebraco (origem na mao, +y = do cotovelo para a mao), em
   * px do boneco. `comprimento` e a continuidade do lapis (encolhe a cada uso).
   */
  lapisNaMao?: {
    em: number;
    ate?: number;
    comprimento: number;
    escala: number;
    anguloGraus: number;
    deslocamento: { x: number; y: number };
    /**
     * Pegar um lapis que estava parado: em `em` ele comeca exatamente como estava
     * no mundo (angulo no palco e ponta relativa a mao, px do palco) e vai para
     * a posicao na mao (anguloGraus/deslocamento) em `alinharSegundos`.
     */
    pegar?: {
      anguloPalcoGraus: number;
      pontaPalco: { x: number; y: number };
      alinharSegundos: number;
    };
    /**
     * Virar o lapis na mao (examinar): a partir de cada `em`, o angulo vai para
     * anguloGraus + `graus` em `giroSegundos` (suave).
     */
    giros?: { em: number; graus: number }[];
    giroSegundos?: number;
    /** Intervalos sem o lapis na mao (ex.: a cena desenha o lapis riscando). */
    pausas?: { de: number; ate: number }[];
    /** A partir de cada `em`, novo comprimento (o lapis encolheu) e nova pegada. */
    trocas?: {
      em: number;
      comprimento: number;
      deslocamento: { x: number; y: number };
      /** true = a ponta quebrou: dai em diante e um toco sem ponta. */
      semPonta?: boolean;
      /** Nova escala do lapis (padrao: a de `lapisNaMao`). */
      escala?: number;
      /**
       * Escala e pegada mudam aos poucos (s) a partir de `em`, saindo das da
       * troca anterior (padrao: na hora).
       */
      transicaoSegundos?: number;
    }[];
  };
  /**
   * Objeto segurado numa mao SO (ex.: o martelo, ep. 4), preso no referencial
   * do antebraco como o lapis: anda, gira e mola junto com a mao em qualquer
   * pose, caminhada ou susto. O desenho vem da cena (prop `desenhoNaMao`), com
   * o pivo do objeto na origem e o topo para cima (-y), em px do objeto.
   */
  objetoNaMao?: {
    /** Mao da TELA. Padrao "esquerda": a livre (o lapis fica na direita). */
    mao?: LadoMao;
    /** Janela em que esta na mao (padrao: sempre que a cena der o desenho). */
    em?: number;
    ate?: number;
    /** Escala do objeto em px do boneco (o boneco ainda aplica a escala dele). */
    escala: number;
    /**
     * Giro do objeto na mao (graus). 0 = topo do objeto apontando para o
     * cotovelo; 180 = topo seguindo o antebraco (alem da mao, ex.: a cabeca do martelo).
     */
    anguloGraus: number;
    /** Pivo do objeto no referencial da mao (px do boneco; +y = do cotovelo para a mao). */
    deslocamento: { x: number; y: number };
    /** Intervalos em que o objeto fica atras do moletom (o punho continua por cima). */
    atras?: { de: number; ate: number }[];
    /** A partir de cada `em`, o giro vai para anguloGraus + `graus` em `giroSegundos` (suave). */
    giros?: { em: number; graus: number }[];
    giroSegundos?: number;
  };
  /**
   * Mao direita da tela alcancando um ponto do palco: chega em `chegaSegundos`
   * a partir de `em`, fica la e solta em `soltaEm` (volta para a pose em
   * `soltaSegundos`). Pegar coisas: o lapis no pacote, a maca na mesa.
   */
  /**
   * Intervalos em que o braco ESQUERDO da tela fica na frente do rosto (mao na
   * boca). Fora deles os bracos ficam atras da cabeca, como sempre.
   */
  maoEsquerdaNaFrente?: { de: number; ate: number }[];
  /**
   * Intervalos em que os dois joelhos dobram para o mesmo lado (+1 direita da
   * tela, -1 esquerda), ex.: agachado sem cobrir o que esta no chao ao lado.
   */
  joelhosLado?: { de: number; ate: number; lado: 1 | -1 }[];
  /** Gotas de suor saindo da cabeca, para tras do movimento (intensidade no tempo). */
  suor?: SuorStoryboard;
  /**
   * true = quando a mao direita da tela e puxada para um ponto fora do alcance
   * do braco (ex.: o lapis riscando algo grande), o corpo acompanha: inclina o
   * tronco para o lado do ponto, agacha (alvo baixo) ou sobe na ponta dos pes
   * (alvo alto). Continuo no tempo (funcao do alvo, sem estado).
   */
  alcanceAutomatico?: boolean;
  alcances?: {
    em: number;
    chegaSegundos: number;
    soltaEm: number;
    soltaSegundos: number;
    alvo: { x: number; y: number };
  }[];
  /**
   * Visto de costas (camera atras dele): sem rosto, calota de cabelo no alto de tras e nuca branca.
   * Intervalos em segundos da cena (fim exclusivo).
   */
  deCostas?: { de: number; ate: number }[];
  /**
   * Visto de frente andando PARA a camera (ela vai na frente dele): rosto de
   * frente (a marcha nao vira o rosto) e o passo em profundidade.
   */
  deFrente?: { de: number; ate: number }[];
  /** De costas/de frente: avanco do pe -> subida na tela (calculado pela cena 3D). */
  passoFundo?: number;
  /**
   * Engatinhando (de frente, vindo para a camera): de quatro, maos no chao, uma
   * mao e o joelho do lado oposto sobem a cada meio ciclo. A pose das chaves e
   * substituida (com rampa na entrada e na saida). O deslocamento vem da cena.
   */
  engatinhar?: { inicio: number; fim: number; cicloSegundos: number; rampaSegundos: number }[];
  /** null = sem rosto (perseguidores). */
  rosto: null | {
    /** A primeira chave (em 0) precisa trazer olhos, sobrancelhas e boca. */
    expressoes: ChaveExpressao[];
    trocaSegundos: number;
    olhar: ConfigOlhar;
    /** false = nao pisca. Campos ausentes usam PISCAR_PADRAO. */
    piscar: Partial<Omit<ConfigPiscar, "semente">> | false;
    /** Janelas sem piscar (ex.: o pico de um susto), segundos da cena. */
    semPiscar?: { de: number; ate: number }[];
    /** Piscadelas (um olho so): fecha, segura e abre. */
    piscadelas?: {
      em: number;
      lado: "esquerdo" | "direito";
      fecharSegundos: number;
      segurarSegundos: number;
      abrirSegundos: number;
    }[];
  };
};

export type Caminhada = {
  inicio: number;
  fim: number;
  deX: number;
  paraX: number;
  rampaSegundos: number;
  /** Comprimento de um passo (px do boneco, antes da escala). */
  passoPx: number;
  /** Quanto o pe sobe no balanco (px do boneco). */
  levantarPx: number;
  /** Balanco dos bracos (graus) e inclinacao do tronco para a frente (graus). */
  bracosGraus: number;
  troncoGraus: number;
  /** Quique do corpo a cada passo (px do boneco). */
  quiquePx: number;
  /** Quadril adiantado no sentido do movimento (px do boneco). */
  quadrilPx: number;
  /**
   * true = continua a caminhada anterior sem parar (o `inicio` desta e o `fim`
   * daquela): sem rampa entre as duas e os passos seguem na mesma fase. Usado
   * para mudar de ritmo andando (ex.: acelerar).
   */
  emenda?: boolean;
  /**
   * true (so com marcha) = desliza sem dar passos (ex.: de skate): o corpo
   * anda pela posicao da caminhada, mas as pernas ficam na pose.
   */
  deslizar?: boolean;
};

/** Caminhada que esta valendo em t (a seguinte de uma emenda ja vale no instante da emenda). */
export const caminhadaAtiva = (
  lista: Caminhada[] | undefined,
  t: number,
): Caminhada | undefined =>
  (lista ?? []).find((c) => t > c.inicio && t < c.fim) ??
  (lista ?? []).find((c) => c.emenda && t >= c.inicio && t < c.fim);

/** true = a caminhada seguinte emenda nesta (sem rampa de saida). */
const temEmendaDepois = (lista: Caminhada[] | undefined, c: Caminhada) =>
  (lista ?? []).some((d) => d.emenda && Math.abs(d.inicio - c.fim) < 1e-6);

/** Pe na fase do passo: apoio (vai de +S/2 a -S/2) e balanco (volta pelo ar). */
export const peCaminhada = (c: Caminhada, fase: number) => {
  const S = c.passoPx;
  const p = fase - Math.floor(fase);
  if (p < 0.5) return { x: S / 2 - (p / 0.5) * S, y: 0 };
  const u = (p - 0.5) / 0.5;
  return { x: -S / 2 + suave(u) * S, y: Math.sin(Math.PI * u) * c.levantarPx };
};

/** Velocidade relativa 0..1 (rampa suave na entrada e na saida). */
const envCaminhada = (c: Caminhada, t: number, semSaida = false) => {
  if (c.emenda ? t < c.inicio : t <= c.inicio) return 0;
  if (t >= c.fim) return 0;
  const r = Math.max(1e-3, Math.min(c.rampaSegundos, (c.fim - c.inicio) / 2));
  return Math.min(
    1,
    c.emenda ? 1 : suave((t - c.inicio) / r),
    semSaida ? 1 : suave((c.fim - t) / r),
  );
};

/** Distancia percorrida (0..1 do trajeto) no instante t: integral do envelope. */
const fracaoCaminhada = (c: Caminhada, t: number, semSaida = false) => {
  if (t <= c.inicio) return 0;
  if (t >= c.fim) return 1;
  const N = 60;
  const integral = (ate: number) => {
    let soma = 0;
    const h = (ate - c.inicio) / N;
    for (let i = 0; i < N; i++)
      soma += envCaminhada(c, c.inicio + (i + 0.5) * h, semSaida) * h;
    return soma;
  };
  return integral(t) / Math.max(1e-6, integral(c.fim));
};

export type EstadoCaminhada = {
  /** Deslocamento do boneco no palco (px). */
  dx: number;
  /** Fase dos passos (ciclos completos = 2 passos). */
  fase: number;
  /** Peso 0..1 do ciclo de andar (0 = parado). */
  peso: number;
  /** Sentido do movimento (+1 direita, -1 esquerda). */
  sentido: number;
};

export const caminhadaNoTempo = (
  b: { caminhadas?: Caminhada[]; escala: number },
  t: number,
): EstadoCaminhada => {
  let dx = 0;
  let fase = 0;
  let peso = 0;
  let sentido = 1;
  // fase acumulada das caminhadas emendadas (os passos nao reiniciam na emenda)
  let faseAntes = 0;
  for (const c of b.caminhadas ?? []) {
    const semSaida = temEmendaDepois(b.caminhadas, c);
    const f = fracaoCaminhada(c, t, semSaida);
    const dist = (c.paraX - c.deX) * f;
    if (t >= c.inicio) dx = c.deX + dist;
    const w = envCaminhada(c, t, semSaida);
    const base = c.emenda ? faseAntes : 0;
    if (w > 0) {
      peso = w;
      sentido = Math.sign(c.paraX - c.deX) || 1;
      // um ciclo = dois passos; distancia em px do boneco
      fase = base + Math.abs(dist) / b.escala / (2 * c.passoPx);
    }
    faseAntes = base + Math.abs(c.paraX - c.deX) / b.escala / (2 * c.passoPx);
  }
  return { dx, fase, peso, sentido };
};

// Estado de uma peca do rosto no instante t: cada troca parte de onde a peca
// estava (troca interrompida nao salta).
const parteNoTempo = <E extends string, P extends Record<string, number>>(
  t: number,
  chaves: ChaveExpressao[],
  campo: "olhos" | "sobrancelhas" | "boca",
  tabela: Record<E, P>,
  troca: number,
): P => {
  const lista = chaves.filter((c) => c[campo] !== undefined);
  if (lista.length === 0)
    throw new Error(`boneco: expressoes sem "${campo}" inicial`);
  let atual = tabela[lista[0][campo] as E];
  for (const c of lista.slice(1)) {
    if (c.em > t) break;
    const u = troca > 0 ? suave((t - c.em) / troca) : 1;
    atual = lerpParams(atual, tabela[c[campo] as E], u);
  }
  return atual;
};

/**
 * Pose do boneco no frame SEM a caminhada/marcha e sem alcance: trocas de pose
 * por mola (antecipacao, acompanhamento), engatinhar, acenos e idle. Pura.
 */
export const poseBaseNoFrame = (
  b: BonecoStoryboard,
  frame: number,
  fps: number,
  tAbs: number,
) => {
  const t = frame / fps;
  const inicial = POSES[b.poses[0].pose];
  const resto = b.poses.slice(1);
  // valor de cada chave por campo; nos ombros, o giro curto desenrola o angulo
  // (+-360) para perto da chave anterior e a volta fica para as seguintes
  const valoresChaves = (campo: keyof PoseValores) => {
    const gira = campo === "ombroE" || campo === "ombroD";
    let anterior = inicial[campo];
    let volta = 0;
    return resto.map((c) => {
      let v = POSES[c.pose][campo] + volta;
      if (gira && (c.giroCurto ?? POSES_GIRO_CURTO.has(c.pose))) {
        const k = Math.round((anterior - v) / 360);
        v += 360 * k;
        volta += 360 * k;
      }
      anterior = v;
      return v;
    });
  };
  const chavesPorCampo = {} as Record<keyof PoseValores, number[]>;
  for (const campo of CAMPOS_POSE) chavesPorCampo[campo] = valoresChaves(campo);
  // com volta extra, o angulo volta para perto de 0 (o desenho e o mesmo)
  const comVolta = (campo: keyof PoseValores, v: number) =>
    (campo === "ombroE" || campo === "ombroD") &&
    chavesPorCampo[campo].some((x, i) => x !== POSES[resto[i].pose][campo])
      ? v - 360 * Math.round(v / 360)
      : v;
  // Valor de um campo da pose no frame `f` (o atraso do campo e aplicado aqui).
  // `molaForcada` troca a mola (usado pelo cabelo, que segue a cabeca mais solto).
  const campoNoFrame = (
    f: number,
    campo: keyof PoseValores,
    molaForcada?: NomeMola,
  ) => {
    const corpo = CAMPOS_CORPO.has(campo);
    const atraso = corpo
      ? 0
      : b.acompanhamentoSegundos *
        (campo === "cabeca" ? (b.atrasoCabecaFator ?? 1.5) : 1);
    return comVolta(campo, canalMola(
      f - atraso * fps,
      fps,
      inicial[campo],
      resto.map((c, i) => ({
        em: c.em,
        valor: chavesPorCampo[campo][i],
        mola:
          molaForcada ??
          (corpo ? (c.mola ?? "pesada") : (b.molaAcompanhamento ?? "elastica")),
        antecipacao: c.antecipacao,
        antecipacaoSegundos: c.antecipacaoSegundos,
      })),
    ));
  };
  const pose = {} as PoseValores;
  for (const campo of CAMPOS_POSE) pose[campo] = campoNoFrame(frame, campo);

  // ---- engatinhar: de quatro, mao e joelho opostos alternando ----
  const eng = (b.engatinhar ?? []).find(
    (e) => t >= e.inicio && t < e.fim + e.rampaSegundos,
  );
  let pesoEngatinhar = 0;
  if (eng) {
    const r = Math.max(1e-3, eng.rampaSegundos);
    const w = Math.min(
      suave((t - eng.inicio) / r),
      1 - suave((t - eng.fim) / r),
    );
    const s = Math.sin((2 * Math.PI * (t - eng.inicio)) / eng.cicloSegundos);
    const sobeE = Math.max(0, s);
    const sobeD = Math.max(0, -s);
    const de4 = engatinhando(sobeE, sobeD, s);
    for (const campo of CAMPOS_POSE)
      pose[campo] += (de4[campo] - pose[campo]) * w;
    pesoEngatinhar = w;
  }

  // ---- acenos: a mao direita da tela abana (cotovelo oscila) ----
  for (const a of b.acenos ?? []) {
    if (t <= a.inicio || t >= a.fim || a.cicloSegundos <= 0) continue;
    const meio = a.cicloSegundos / 2;
    const env = Math.min(suave((t - a.inicio) / meio), suave((a.fim - t) / meio));
    pose.cotoveloD +=
      a.graus * env * Math.sin((2 * Math.PI * (t - a.inicio)) / a.cicloSegundos);
  }

  // ---- idle ----
  const { respiracao, balanco } = b.idle;
  const resp = respiracao.amplitudePx * ciclo(tAbs, respiracao.cicloSegundos);
  const idleTronco = (tt: number) =>
    balancoRuido(
      tt,
      `${b.semente}-tronco`,
      balanco.graus,
      balanco.cicloSegundos,
    );
  const idleCabeca = (tt: number) =>
    balancoRuido(
      tt,
      `${b.semente}-cabeca`,
      balanco.graus * (balanco.cabecaAmplitudeFator ?? 1.5),
      balanco.cicloSegundos * (balanco.cabecaCicloFator ?? 0.8),
    );
  pose.tronco += idleTronco(tAbs);
  pose.cabeca += idleCabeca(tAbs);
  return { pose, campoNoFrame, idleTronco, idleCabeca, pesoEngatinhar, resp };
};

/**
 * Pegada das duas maos NO PALCO (px), no instante t (segundos da cena), para
 * desenhar algo segurado com as duas maos (ex.: o martelo) ou achar o ponto de
 * impacto. Vale para o boneco parado ou trocando de pose (poses, acenos, idle,
 * sustos, espelhar); NAO inclui caminhada/marcha, quiques nem alcance da mao.
 * `angulo` em graus no palco (0 = para a direita, 90 = para baixo): o cabo sai
 * das maos nessa direcao. Para desenhar preso ao corpo, prefira a prop
 * `entreMaos` do <Boneco> (mesma pegada, ja no referencial do tronco).
 */
export const pegadaDasMaos = (
  b: BonecoStoryboard,
  t: number,
  fps: number,
  inicioCenaSegundos = 0,
): PegadaMaos => {
  const frame = t * fps;
  const { pose, resp } = poseBaseNoFrame(
    b,
    frame,
    fps,
    inicioCenaSegundos + t,
  );
  const p = pegadaNoTronco(pose, resp);
  let s = 0;
  if (b.deformacao)
    for (const susto of b.sustos ?? [])
      s += pulsoElastico(
        t - susto.em,
        susto.intensidade * b.deformacao.limite,
        b.deformacao.frequencia,
        b.deformacao.amortecimento,
      );
  const [sx, sy] = escalaDeformacao(s);
  const r = (pose.tronco * Math.PI) / 180;
  const espelho = b.espelhar ? -1 : 1;
  const noPalco = (q: Ponto) => {
    // tronco -> boneco (gira no quadril) -> deformacao (pivo nos pes) -> palco
    const bx = pose.quadrilX + q.x * Math.cos(r) - q.y * Math.sin(r);
    const by =
      -PROPORCOES.quadrilAltura +
      pose.quadrilY +
      q.x * Math.sin(r) +
      q.y * Math.cos(r);
    return {
      x: b.x + bx * sx * b.escala * espelho,
      y: b.y + by * sy * b.escala,
    };
  };
  const maoE = noPalco(p.maoE);
  const maoD = noPalco(p.maoD);
  // direcao: gira com o tronco; deformacao e espelho mudam o angulo
  const a = ((p.angulo + pose.tronco) * Math.PI) / 180;
  const angulo =
    (Math.atan2(Math.sin(a) * sy, Math.cos(a) * sx * espelho) * 180) / Math.PI;
  return {
    maoE,
    maoD,
    centro: { x: (maoE.x + maoD.x) / 2, y: (maoE.y + maoD.y) / 2 },
    angulo,
  };
};

/**
 * O corpo do boneco no frame, sem o rosto: pose (mola, antecipacao,
 * acompanhamento, engatinhar, acenos, idle), caminhada/marcha, quiques,
 * esticar/achatar (sustos e pisadas) e o alcance da mao direita (com o alcance
 * automatico). Pura: o <Boneco> desenha com isto e `pegadaDaMao` usa o mesmo.
 */
export const corpoNoFrame = (
  b: BonecoStoryboard,
  frame: number,
  fps: number,
  tAbs: number,
  maoDireita?: { alvo: { x: number; y: number }; peso: number } | null,
) => {
  const t = frame / fps;
  // ---- pose (mola + antecipacao + acompanhamento), engatinhar, acenos e idle ----
  const base = poseBaseNoFrame(b, frame, fps, tAbs);
  const { pose, campoNoFrame, idleTronco, idleCabeca, pesoEngatinhar, resp } =
    base;

  // ---- caminhada: pes plantados, bracos ao contrario, corpo inclinado ----
  const anda = caminhadaNoTempo(b, t);
  // marcha (ep. 2): posicao, velocidade e fase vem dela
  const marcha = b.marcha ? estadoMarcha(b, t) : null;
  const dxBoneco = marcha ? marcha.dx : anda.dx;
  let pesoMarcha = 0;
  let passoM: PassoMarcha | null = null;
  const sxMarcha = (marcha?.sentido ?? 1) * (b.espelhar ? -1 : 1);
  if (b.marcha && marcha) {
    const vb = marcha.v / b.escala;
    passoM = passoNaVelocidade(b.marcha, vb);
    pesoMarcha = marcha.ativo?.deslizar
      ? 0
      : Math.min(1, vb / Math.max(1e-3, 0.5 * b.marcha.andar.velocidade));
    const F = b.marcha.fluido;
    if (pesoMarcha > 0 && F) {
      // ciclo fluido: tudo continuo a partir da fase (ver CicloFluido)
      const w = pesoMarcha;
      const sx = sxMarcha;
      const cf = corpoFluido(b.marcha, F, vb, marcha.fase);
      pose.peEX += sx * cf.peE.x * w;
      pose.peEY += cf.peE.y * w;
      pose.peDX += sx * cf.peD.x * w;
      pose.peDY += cf.peD.y * w;
      pose.quadrilY += cf.afundar * w;
      pose.quadrilX += sx * passoM.quadrilPx * w;
      pose.tronco += sx * passoM.troncoGraus * w;
      const A = passoM.bracosGraus * w;
      const c = Math.cos(2 * Math.PI * marcha.fase);
      pose.ombroE += -sx * A * c;
      pose.ombroD += sx * A * c;
      pose.cotoveloE += sx * passoM.dobraCotoveloGraus * w;
      pose.cotoveloD += sx * passoM.dobraCotoveloGraus * w;
      pose.cabeca += cf.cabeca * w;
    } else if (pesoMarcha > 0) {
      const w = pesoMarcha;
      const sx = sxMarcha;
      // pes plantados (a fase anda com a distancia), passada cresce com a velocidade
      const peE = peMarcha(passoM, marcha.fase);
      const peD = peMarcha(passoM, marcha.fase + 0.5);
      pose.peEX += sx * peE.x * w;
      pose.peEY += peE.y * w;
      pose.peDX += sx * peD.x * w;
      pose.peDY += peD.y * w;
      pose.quadrilX += sx * passoM.quadrilPx * w;
      pose.tronco += sx * passoM.troncoGraus * w;
      // cada braco em oposicao a sua perna (pe esquerdo da tela na frente em
      // fase 0 = braco esquerdo atras), cotovelo dobrado para a frente
      const A = passoM.bracosGraus * w;
      const c = Math.cos(2 * Math.PI * marcha.fase);
      pose.ombroE += -sx * A * c;
      pose.ombroD += sx * A * c;
      pose.cotoveloE += sx * passoM.dobraCotoveloGraus * w;
      pose.cotoveloD += sx * passoM.dobraCotoveloGraus * w;
      // a cabeca acena a cada passo
      pose.cabeca +=
        passoM.cabecaBalancoGraus * w * Math.sin(4 * Math.PI * marcha.fase);
    }
  }
  const cAtiva = b.marcha ? undefined : caminhadaAtiva(b.caminhadas, t);
  if (cAtiva && anda.peso > 0) {
    const w = anda.peso;
    const sx = anda.sentido * (b.espelhar ? -1 : 1);
    // saida do lugar: o passo cresce com a rampa; depois o pe de apoio fica
    // plantado (deslocamento do apoio = distancia andada pelo corpo)
    const k = cAtiva.emenda
      ? 1
      : suave((t - cAtiva.inicio) / Math.max(1e-3, cAtiva.rampaSegundos));
    const peE = peCaminhada(cAtiva, anda.fase);
    const peD = peCaminhada(cAtiva, anda.fase + 0.5);
    pose.peEX += sx * peE.x * k;
    pose.peEY += peE.y * k;
    pose.peDX += sx * peD.x * k;
    pose.peDY += peD.y * k;
    pose.quadrilX += sx * cAtiva.quadrilPx * w;
    const balanco = Math.sin(2 * Math.PI * anda.fase) * cAtiva.bracosGraus * w;
    pose.ombroE += balanco;
    pose.ombroD += balanco;
    pose.tronco += sx * cAtiva.troncoGraus * w;
  }
  // chegada: os pes saem da ultima passada e voltam para a pose (um passinho)
  const cFim = (b.marcha ? [] : (b.caminhadas ?? [])).find(
    (c) =>
      t >= c.fim &&
      t < c.fim + c.rampaSegundos &&
      !temEmendaDepois(b.caminhadas, c),
  );
  if (cFim) {
    const u = (t - cFim.fim) / Math.max(1e-3, cFim.rampaSegundos);
    const k = 1 - suave(u);
    const sx = (Math.sign(cFim.paraX - cFim.deX) || 1) * (b.espelhar ? -1 : 1);
    const faseFim =
      Math.abs(cFim.paraX - cFim.deX) / b.escala / (2 * cFim.passoPx);
    const peE = peCaminhada(cFim, faseFim);
    const peD = peCaminhada(cFim, faseFim + 0.5);
    const sobe = Math.sin(Math.PI * Math.min(1, u)) * cFim.levantarPx * 0.6;
    const maisLonge = Math.abs(peE.x) >= Math.abs(peD.x);
    pose.peEX += sx * peE.x * k;
    pose.peEY += peE.y * k + (maisLonge ? sobe : 0);
    pose.peDX += sx * peD.x * k;
    pose.peDY += peD.y * k + (maisLonge ? 0 : sobe);
  }

  // ---- quiques (corrida/trote): 0..1 normalizado e deslocamento em px ----
  const quique = (tt: number): { n: number; px: number } => {
    let n = 0;
    let px = 0;
    for (const q of b.quiques ?? []) {
      if (tt <= q.inicio || tt >= q.fim || q.cicloSegundos <= 0) continue;
      const env = Math.min(
        suave((tt - q.inicio) / q.cicloSegundos),
        suave((q.fim - tt) / q.cicloSegundos),
      );
      const v =
        env * Math.abs(Math.sin((Math.PI * (tt - q.inicio)) / q.cicloSegundos));
      n += v;
      px += v * q.amplitudePx;
    }
    // quique dos passos (sobe no meio de cada apoio)
    if (b.marcha) {
      const mm = estadoMarcha(b, tt);
      const vb = mm.v / b.escala;
      const w = mm.ativo?.deslizar
        ? 0
        : Math.min(1, vb / Math.max(1e-3, 0.5 * b.marcha.andar.velocidade));
      if (w > 0 && b.marcha.fluido) {
        // fluido: a figura inteira so sobe na fase de voo (sem quique por pisada)
        const voo = corpoFluido(b.marcha, b.marcha.fluido, vb, mm.fase).voo;
        n += (w * voo) / Math.max(1, b.marcha.fluido.vooPx);
        px += w * voo;
      } else if (w > 0) {
        const v = w * (0.5 - 0.5 * Math.cos(4 * Math.PI * mm.fase));
        n += v;
        px += v * passoNaVelocidade(b.marcha, vb).quiquePx;
      }
      return { n, px };
    }
    const andando = caminhadaNoTempo(b, tt);
    const cq = caminhadaAtiva(b.caminhadas, tt);
    if (cq && andando.peso > 0 && cq.quiquePx > 0) {
      const v =
        andando.peso * (0.5 - 0.5 * Math.cos(4 * Math.PI * andando.fase));
      n += v;
      px += v * cq.quiquePx;
    }
    return { n, px };
  };
  const quiqueAgora = quique(t);

  // ---- esticar/achatar (sustos) ----
  let s = 0;
  if (b.deformacao) {
    for (const susto of b.sustos ?? []) {
      s += pulsoElastico(
        t - susto.em,
        susto.intensidade * b.deformacao.limite,
        b.deformacao.frequencia,
        b.deformacao.amortecimento,
      );
    }
  }

  // marcha: achata um pouco a cada pisada (contato em fase 0 e 0.5)
  if (marcha && passoM && pesoMarcha > 0) {
    const contato = Math.pow(
      Math.max(0, Math.cos(4 * Math.PI * marcha.fase)),
      6,
    );
    s -= passoM.achatar * pesoMarcha * contato;
  }

  // ---- alcance da mao direita (prop da cena tem prioridade) ----
  let alcance = maoDireita ?? null;
  if (!alcance) {
    for (const a of b.alcances ?? []) {
      if (t < a.em) continue;
      const chega = suave((t - a.em) / Math.max(1e-3, a.chegaSegundos));
      const solta =
        1 - suave((t - a.soltaEm) / Math.max(1e-3, a.soltaSegundos));
      const peso = Math.min(chega, solta);
      if (peso > 0) alcance = { alvo: a.alvo, peso };
    }
  }

  // ---- alcance automatico: o corpo acompanha a mao quando o braco nao chega ----
  let ergue = 0;
  if (alcance && alcance.peso > 0 && b.alcanceAutomatico) {
    const PR = PROPORCOES;
    const ax =
      (alcance.alvo.x - b.x - dxBoneco) / (b.escala * (b.espelhar ? -1 : 1));
    const ay = (alcance.alvo.y - (b.y - quiqueAgora.px * b.escala)) / b.escala;
    const oX = PR.tronco.meiaLarguraOmbros - PR.ombro.recuoX;
    const oY = -PR.tronco.altura + PR.ombro.recuoY;
    const ombroEm = (tronco: number, quadrilY: number) => {
      const r = (tronco * Math.PI) / 180;
      return {
        x: pose.quadrilX + oX * Math.cos(r) - oY * Math.sin(r),
        y: -PR.quadrilAltura + quadrilY + oX * Math.sin(r) + oY * Math.cos(r),
      };
    };
    const alcanceBraco = (PR.braco + PR.antebraco) * 0.96;
    const w = alcance.peso;
    // 1. inclina o tronco para o lado do alvo
    const o0 = ombroEm(pose.tronco, pose.quadrilY);
    const dx0 = ax - o0.x;
    const falta = Math.abs(dx0) - alcanceBraco * 0.75;
    if (falta > 0) {
      const graus =
        (Math.asin(Math.min(1, falta / Math.abs(oY))) * 180) / Math.PI;
      pose.tronco += Math.sign(dx0) * Math.min(35, graus) * w;
    }
    // 2. agacha (alvo baixo) ou sobe na ponta dos pes (alvo alto)
    const o1 = ombroEm(pose.tronco, pose.quadrilY);
    const dx = ax - o1.x;
    const dy = ay - o1.y;
    const d = Math.hypot(dx, dy);
    const sobra = d - alcanceBraco;
    if (sobra > 0) {
      const vertical = Math.max(Math.abs(dy), 0.3 * d) / d;
      if (dy > 0) {
        pose.quadrilY += Math.min(175, sobra / vertical) * w;
      } else {
        ergue = Math.min(50, sobra / vertical) * w;
      }
    }
  }

  return {
    pose,
    campoNoFrame,
    idleTronco,
    idleCabeca,
    pesoEngatinhar,
    resp,
    dxBoneco,
    marcha,
    passoM,
    pesoMarcha,
    sxMarcha,
    quique,
    quiqueAgora,
    /** Esticar/achatar acumulado (ver escalaDeformacao). */
    s,
    alcance,
    ergue,
  };
};

export type CorpoNoFrame = ReturnType<typeof corpoNoFrame>;

const naJanela = (l: { de: number; ate: number }[] | undefined, t: number) =>
  (l ?? []).some((c) => t >= c.de && t < c.ate);

/** Estado visual do corpo (sem rosto e sem cabelo) no instante t da cena. */
const estadoCorpo = (
  b: BonecoStoryboard,
  c: CorpoNoFrame,
  t: number,
): EstadoBoneco => ({
  pose: c.pose,
  rosto: null,
  cabelo: null,
  costas: naJanela(b.deCostas, t),
  frente: naJanela(b.deFrente, t),
  engatinha: c.pesoEngatinhar,
  passoFundo: b.passoFundo,
  disfarce: (b.disfarces ?? []).find((d) => t >= d.de && t < d.ate) ?? null,
  respiracao: c.resp - ENCURTA_ENGATINHANDO * c.pesoEngatinhar,
  deformacao: escalaDeformacao(c.s),
});

/** Onde fica a origem do boneco no palco (o <g> de fora) e a escala dele. */
const origemNoPalco = (b: BonecoStoryboard, c: CorpoNoFrame) => ({
  x: b.x + c.dxBoneco,
  y: b.y - (c.quiqueAgora.px + c.ergue) * b.escala,
  sx: b.escala * (b.espelhar ? -1 : 1),
  sy: b.escala,
});

/** Alvo da mao direita (alcance) nas coords do boneco (origem nos pes). */
const alvoNoBoneco = (b: BonecoStoryboard, c: CorpoNoFrame) => {
  if (!c.alcance) return undefined;
  const o = origemNoPalco(b, c);
  return {
    pt: {
      x: (c.alcance.alvo.x - o.x) / o.sx,
      y: (c.alcance.alvo.y - o.y) / o.sy,
    },
    peso: c.alcance.peso,
  };
};

/** Mao padrao do objeto: a do storyboard ou a ESQUERDA da tela (o lapis fica na direita). */
const ladoDoObjeto = (b: BonecoStoryboard): LadoMao =>
  b.objetoNaMao?.mao ?? "esquerda";

/** Giro do objeto na mao no instante t (anguloGraus + giros, suave). */
const anguloDoObjeto = (
  O: NonNullable<BonecoStoryboard["objetoNaMao"]>,
  t: number,
) => {
  let giro = 0;
  for (const g of O.giros ?? []) {
    if (t < g.em) break;
    giro +=
      (g.graus - giro) * suave((t - g.em) / Math.max(1e-3, O.giroSegundos ?? 0.25));
  }
  return O.anguloGraus + giro;
};

/**
 * Pegada de UMA mao no palco: centro da mao, direcao do antebraco e (se o
 * boneco tem `objetoNaMao`) a pose do objeto preso nela.
 */
export type PegadaMao = {
  /** Centro da mao no palco (px). */
  mao: Ponto;
  /** Direcao do antebraco no palco, do cotovelo para a mao (graus; 0 = direita, 90 = baixo). */
  angulo: number;
  /**
   * Giro SVG do referencial da mao no palco (o +y local aponta para `angulo`):
   * `translate(mao) rotate(rotacao) scale(escala)` desenha preso a mao, em px do boneco.
   */
  rotacao: number;
  /** Escala do boneco no palco (inclui a deformacao media). */
  escala: number;
  /**
   * Pose do objeto da mao (b.objetoNaMao) no palco, na convencao da PoseMartelo:
   * pivo do objeto, giro (0 = objeto em pe, topo para cima) e escala final.
   * Serve de destino para um objeto que voa ate a mao. null sem objetoNaMao.
   */
  objeto: { x: number; y: number; anguloGraus: number; escala: number } | null;
};

const GRAU = Math.PI / 180;

const pegadaNoPalco = (
  b: BonecoStoryboard,
  c: CorpoNoFrame,
  estado: EstadoBoneco,
  lado: LadoMao,
  t: number,
): PegadaMao => {
  const o = origemNoPalco(b, c);
  const m = maoNoBoneco(estado, lado, lado === "direita" ? alvoNoBoneco(b, c) : undefined);
  const kx = m.escalaX * o.sx;
  const ky = m.escalaY * o.sy;
  // direcao local (graus) -> direcao no palco (a escala nao uniforme/espelho muda o angulo)
  const noPalco = (graus: number) =>
    Math.atan2(Math.sin(graus * GRAU) * ky, Math.cos(graus * GRAU) * kx) / GRAU;
  const mao = { x: o.x + m.mao.x * o.sx, y: o.y + m.mao.y * o.sy };
  const angulo = noPalco(m.rotacao + 90);
  const escala = Math.sqrt(Math.abs(kx * ky));
  const O = b.objetoNaMao;
  let objeto: PegadaMao["objeto"] = null;
  if (O && ladoDoObjeto(b) === lado) {
    const r = m.rotacao * GRAU;
    const dx = O.deslocamento.x * Math.cos(r) - O.deslocamento.y * Math.sin(r);
    const dy = O.deslocamento.x * Math.sin(r) + O.deslocamento.y * Math.cos(r);
    // o "topo" do objeto (-y local) aponta para rotacao + giro - 90
    const topo = noPalco(m.rotacao + anguloDoObjeto(O, t) - 90);
    objeto = {
      x: mao.x + dx * kx,
      y: mao.y + dy * ky,
      anguloGraus: topo + 90,
      escala: O.escala * escala,
    };
  }
  return { mao, angulo, rotacao: angulo - 90, escala, objeto };
};

/**
 * Pegada de UMA mao no PALCO no instante t (segundos da cena): a mesma conta
 * do desenho, com pose, caminhada/marcha, quiques, sustos, alcance, espelho e
 * de costas. Use para um objeto voar ate a mao (`objeto` = pose final dele).
 * `maoDireita`: o mesmo alcance passado ao <Boneco> pela cena, se houver.
 */
export const pegadaDaMao = (
  b: BonecoStoryboard,
  t: number,
  fps: number,
  inicioCenaSegundos = 0,
  mao: LadoMao = ladoDoObjeto(b),
  maoDireita?: { alvo: { x: number; y: number }; peso: number } | null,
): PegadaMao => {
  const c = corpoNoFrame(b, t * fps, fps, inicioCenaSegundos + t, maoDireita);
  return pegadaNoPalco(b, c, estadoCorpo(b, c, t), mao, t);
};

export const Boneco: React.FC<{
  boneco: BonecoStoryboard;
  /** "corpo"/"bracos": desenhar em duas camadas (ex.: corpo atras da mesa, bracos na frente). */
  camada?: CamadaBoneco;
  /** Mao direita da tela alcancando um ponto do PALCO (ex.: a pegada do lapis). */
  maoDireita?: { alvo: { x: number; y: number }; peso: number } | null;
  /** Linha de separacao braco/moletom (padrao: sim). */
  separacao?: boolean;
  /**
   * Objeto na mao direita da tela, desenhado pela cena (ex.: a maca). Origem na
   * mao; recebe a rotacao do antebraco no mundo (graus) para poder ficar em pe
   * com rotate(-rot) e desenhar em px do boneco (divida por boneco.escala).
   */
  objetoNaMaoD?: ((rotMundoGraus: number) => React.ReactNode) | null;
  /**
   * Objeto segurado com as DUAS maos (ex.: o martelo), desenhado pela cena no
   * referencial do tronco (px do boneco), por baixo dos bracos; recebe a pegada
   * (maos, centro e direcao dos antebracos). `atras` = tambem atras do corpo.
   */
  entreMaos?: {
    desenho: (pegada: PegadaMaos) => React.ReactNode;
    atras?: boolean;
  } | null;
  /**
   * Desenho do objeto de `boneco.objetoNaMao` (ex.: <MarteloForma/>): pivo na
   * origem, topo para cima. O boneco ja aplica a pegada (mao + antebraco),
   * o deslocamento, o giro e a escala; recebe a pegada no palco, para consulta.
   * null/ausente = mao vazia.
   */
  desenhoNaMao?: ((pegada: PegadaMao) => React.ReactNode) | null;
  /** Forca o objeto da mao atras (true) ou na frente (false) do moletom. */
  atrasNaMao?: boolean;
}> = ({
  boneco: b,
  camada = "tudo",
  maoDireita,
  separacao = true,
  objetoNaMaoD,
  entreMaos,
  desenhoNaMao,
  atrasNaMao,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inicioCena = useContext(InicioCenaSegundos);
  const t = frame / fps;
  const tAbs = inicioCena + t;

  // ---- corpo no frame: pose, caminhada/marcha, quiques, sustos e alcance ----
  const corpo = corpoNoFrame(b, frame, fps, tAbs, maoDireita);
  const {
    pose,
    campoNoFrame,
    idleTronco,
    idleCabeca,
    dxBoneco,
    marcha,
    passoM,
    pesoMarcha,
    sxMarcha,
    quique,
    quiqueAgora,
    ergue,
  } = corpo;

  // ---- marcha: rosto para o lado do movimento (sinal = lado no boneco) ----
  const chavesCorrida: ChaveMola[] = [];
  if (b.marcha) {
    const lista = b.caminhadas ?? [];
    for (const c of lista) {
      const lado = (Math.sign(c.paraX - c.deX) || 1) * (b.espelhar ? -1 : 1);
      chavesCorrida.push({
        em: c.inicio,
        valor: lado,
        mola: b.marcha.molaRosto,
      });
      if (!temEmendaDepois(lista, c))
        chavesCorrida.push({ em: c.fim, valor: 0, mola: b.marcha.molaRosto });
    }
    chavesCorrida.sort((a, z) => a.em - z.em);
  }
  const ladoCorrida = (f: number) =>
    chavesCorrida.length ? canalMola(f, fps, 0, chavesCorrida) : 0;

  const deCostas = naJanela(b.deCostas, t);
  const deFrente = naJanela(b.deFrente, t);

  // ---- rosto ----
  let rosto: ParamsRosto | null = null;
  if (b.rosto) {
    const r = b.rosto;
    let olhos = parteNoTempo(t, r.expressoes, "olhos", OLHOS, r.trocaSegundos);
    if (r.piscar !== false && !(r.semPiscar ?? []).some((j) => t >= j.de && t < j.ate)) {
      const fech = fechamentoPiscar(tAbs, {
        ...PISCAR_PADRAO,
        ...r.piscar,
        semente: b.semente,
      });
      olhos = lerpParams(olhos, OLHOS.fechado, fech);
    }
    const olhar = olharNoFrame(frame, fps, tAbs, r.olhar);
    rosto = {
      olhos,
      sobrancelhas: parteNoTempo(
        t,
        r.expressoes,
        "sobrancelhas",
        SOBRANCELHAS,
        r.trocaSegundos,
      ),
      boca: parteNoTempo(t, r.expressoes, "boca", BOCAS, r.trocaSegundos),
      olharX: olhar.x,
      olharY: olhar.y,
      virar: olhar.virar,
    };
    if (b.marcha && chavesCorrida.length && !deFrente) {
      const lado = ladoCorrida(frame);
      const k = Math.min(1, Math.abs(lado));
      // o olhar do storyboard soma por cima (ex.: olhar para tras correndo):
      // conta so o quanto ele se afasta do olhar inicial
      const dOlhar = olhar.x - r.olhar.inicial.x;
      const dVirar = olhar.virar - r.olhar.inicial.x * r.olhar.cabecaSegue;
      const lim = (v: number) => Math.max(-1, Math.min(1, v));
      rosto.virar =
        olhar.virar * (1 - k) + k * lim(lado * b.marcha.virar + dVirar);
      rosto.olharX =
        olhar.x * (1 - k) + k * lim(lado * b.marcha.olharX + dOlhar);
    }
    for (const pz of r.piscadelas ?? []) {
      const d = t - pz.em;
      const fecha = pz.fecharSegundos;
      const abre = pz.abrirSegundos;
      const fimSegura = fecha + pz.segurarSegundos;
      if (d < 0 || d > fimSegura + abre) continue;
      const fech =
        d < fecha
          ? suave(d / Math.max(0.01, fecha))
          : d < fimSegura
            ? 1
            : 1 - suave((d - fimSegura) / Math.max(0.01, abre));
      rosto.piscadela = { lado: pz.lado === "esquerdo" ? -1 : 1, fech };
    }
  }

  // ---- cabelo (movimento secundario) ----
  let cabelo: EstadoCabelo | null = null;
  if (b.cabelo) {
    const c = b.cabelo;
    const lag = c.atrasoQuadros;
    // rotacao da cabeca no mundo (tronco + cabeca), sem idle
    const cabecaAgora =
      campoNoFrame(frame, "tronco") + campoNoFrame(frame, "cabeca");
    const cabecaSolta =
      campoNoFrame(frame - lag, "tronco", c.mola) +
      campoNoFrame(frame - lag, "cabeca", c.mola);
    const tLag = tAbs - lag / fps;
    const idleDif =
      idleTronco(tLag) + idleCabeca(tLag) - idleTronco(tAbs) - idleCabeca(tAbs);
    let graus = c.ganhoRotacao * (cabecaSolta - cabecaAgora + idleDif);
    let esticar = 1;
    for (const susto of b.sustos ?? []) {
      const pulso = pulsoElastico(
        t - susto.em - lag / fps,
        susto.intensidade,
        c.susto.frequencia,
        c.susto.amortecimento,
      );
      graus += c.susto.graus * pulso;
      esticar += c.susto.esticar * pulso;
    }
    // marcha: o cabelo vai para tras (contra o lado do movimento), com atraso,
    // mais quanto mais rapido
    if (b.marcha && chavesCorrida.length)
      graus -=
        (passoM?.cabeloGraus ?? 0) * pesoMarcha * ladoCorrida(frame - lag);
    const dq = quique(t - lag / fps).n - quiqueAgora.n;
    graus += c.quique.graus * dq;
    esticar += c.quique.esticar * dq;
    cabelo = {
      graus,
      esticar: Math.max(0.5, esticar),
      virar: rosto?.virar ?? 0,
    };
  }

  // ---- objeto numa mao so (ex.: o martelo), preso como o lapis ----
  const estado = estadoCorpo(b, corpo, t);
  const O = b.objetoNaMao;
  const ladoObjeto = ladoDoObjeto(b);
  const comObjeto =
    !!O && !!desenhoNaMao && t >= (O.em ?? -Infinity) && t < (O.ate ?? Infinity);
  const objetoNaMaoVisual: ObjetoNaMaoVisual | undefined =
    O && desenhoNaMao && comObjeto
      ? (() => {
          const pegada = pegadaNoPalco(b, corpo, estado, ladoObjeto, t);
          const ang = anguloDoObjeto(O, t);
          return {
            mao: ladoObjeto,
            atras:
              atrasNaMao ?? (O.atras ?? []).some((j) => t >= j.de && t < j.ate),
            desenho: () => (
              <g
                transform={`translate(${O.deslocamento.x} ${O.deslocamento.y}) rotate(${ang}) scale(${O.escala})`}
              >
                {desenhoNaMao(pegada)}
              </g>
            ),
          };
        })()
      : undefined;

  // ---- lapis na mao (no referencial do antebraco) ----
  const L = b.lapisNaMao;
  // troca de comprimento valendo (o lapis encolheu num desenho)
  const trocasL = (L?.trocas ?? []).filter((tr) => t >= tr.em);
  const trocaL = trocasL[trocasL.length - 1];
  // transicao: escala e pegada saem das da troca anterior
  const antesL = trocasL[trocasL.length - 2];
  const uTroca =
    trocaL?.transicaoSegundos && trocaL.transicaoSegundos > 0
      ? suave((t - trocaL.em) / trocaL.transicaoSegundos)
      : 1;
  const escalaL = (tr: typeof trocaL) => tr?.escala ?? L?.escala ?? 1;
  const pegadaL = (tr: typeof trocaL) =>
    tr?.deslocamento ?? L?.deslocamento ?? { x: 0, y: 0 };
  const lapisNaMao =
    L &&
    t >= L.em &&
    t < (L.ate ?? Infinity) &&
    !(L.pausas ?? []).some((pz) => t >= pz.de && t < pz.ate)
      ? (rotAntebraco: number) => {
          let giro = 0;
          for (const g of L.giros ?? []) {
            if (t < g.em) break;
            giro +=
              (g.graus - giro) *
              suave((t - g.em) / Math.max(1e-3, L.giroSegundos ?? 0.25));
          }
          let ang = L.anguloGraus + giro;
          const p0 = pegadaL(antesL);
          const p1 = pegadaL(trocaL);
          // (fora da transicao, os valores exatos da troca: eps. 1 a 4 iguais)
          let x = uTroca >= 1 ? p1.x : p0.x + (p1.x - p0.x) * uTroca;
          let y = uTroca >= 1 ? p1.y : p0.y + (p1.y - p0.y) * uTroca;
          if (L.pegar) {
            const u = suave(
              (t - L.em) / Math.max(1e-3, L.pegar.alinharSegundos),
            );
            // como o lapis estava no mundo, levado para o referencial do antebraco
            const rot = rotAntebraco + pose.tronco;
            const r = (-rot * Math.PI) / 180;
            const px = L.pegar.pontaPalco.x / b.escala;
            const py = L.pegar.pontaPalco.y / b.escala;
            const mx = px * Math.cos(r) - py * Math.sin(r);
            const my = px * Math.sin(r) + py * Math.cos(r);
            let angMundo = L.pegar.anguloPalcoGraus - rot;
            angMundo += 360 * Math.round((ang - angMundo) / 360);
            ang = angMundo + (ang - angMundo) * u;
            x = mx + (x - mx) * u;
            y = my + (y - my) * u;
          }
          return (
            <PontaLapis
              x={x}
              y={y}
              anguloGraus={ang}
              comprimento={trocaL?.comprimento ?? L.comprimento}
              escala={
                uTroca >= 1
                  ? escalaL(trocaL)
                  : escalaL(antesL) +
                    (escalaL(trocaL) - escalaL(antesL)) * uTroca
              }
              semPonta={trocaL?.semPonta ?? false}
            />
          );
        }
      : undefined;

  return (
    <g
      transform={`translate(${b.x + dxBoneco} ${b.y - (quiqueAgora.px + ergue) * b.escala}) scale(${b.escala * (b.espelhar ? -1 : 1)} ${b.escala})`}
    >
      <BonecoVisual
        id={b.semente}
        camada={camada}
        separacao={separacao}
        maoENaFrente={(b.maoEsquerdaNaFrente ?? []).some(
          (m) => t >= m.de && t < m.ate,
        )}
        naCabeca={
          b.suor
            ? (rot: number, raio: number) => (
                <Suor
                  suor={b.suor!}
                  raioCabeca={raio}
                  sentido={sxMarcha}
                  rotacaoGraus={rot}
                />
              )
            : undefined
        }
        joelhos={
          deFrente || deCostas
            ? undefined
            : b.marcha && (pesoMarcha > 0.05 || marcha?.ativo?.deslizar)
            ? sxMarcha > 0
              ? 1
              : -1
            : (b.joelhosLado ?? []).find((j) => t >= j.de && t < j.ate)?.lado
        }
        naMaoD={
          lapisNaMao || objetoNaMaoD
            ? (rot: number) => (
                <>
                  {lapisNaMao?.(rot)}
                  {objetoNaMaoD?.(rot + pose.tronco)}
                </>
              )
            : undefined
        }
        entreMaos={entreMaos ?? undefined}
        objetoNaMao={objetoNaMaoVisual}
        alvoMaoD={alvoNoBoneco(b, corpo)}
        estado={{ ...estado, rosto, cabelo }}
      />
    </g>
  );
};
