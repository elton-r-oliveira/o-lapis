import React, { useContext } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { canalMola, NomeMola } from "../../animacao/mola";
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
import { BonecoVisual, CamadaBoneco } from "./BonecoVisual";
import { EstadoCabelo } from "./rosto/Cabelo";
import {
  CAMPOS_CORPO,
  CAMPOS_POSE,
  NomePose,
  POSES,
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
};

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
  };
  /**
   * Mao direita da tela alcancando um ponto do palco: chega em `chegaSegundos`
   * a partir de `em`, fica la e solta em `soltaEm` (volta para a pose em
   * `soltaSegundos`). Pegar coisas: o lapis no pacote, a maca na mesa.
   */
  alcances?: {
    em: number;
    chegaSegundos: number;
    soltaEm: number;
    soltaSegundos: number;
    alvo: { x: number; y: number };
  }[];
  /** null = sem rosto (perseguidores). */
  rosto: null | {
    /** A primeira chave (em 0) precisa trazer olhos, sobrancelhas e boca. */
    expressoes: ChaveExpressao[];
    trocaSegundos: number;
    olhar: ConfigOlhar;
    /** false = nao pisca. Campos ausentes usam PISCAR_PADRAO. */
    piscar: Partial<Omit<ConfigPiscar, "semente">> | false;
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
};

/** Pe na fase do passo: apoio (vai de +S/2 a -S/2) e balanco (volta pelo ar). */
const peCaminhada = (c: Caminhada, fase: number) => {
  const S = c.passoPx;
  const p = fase - Math.floor(fase);
  if (p < 0.5) return { x: S / 2 - (p / 0.5) * S, y: 0 };
  const u = (p - 0.5) / 0.5;
  return { x: -S / 2 + suave(u) * S, y: Math.sin(Math.PI * u) * c.levantarPx };
};

/** Velocidade relativa 0..1 (rampa suave na entrada e na saida). */
const envCaminhada = (c: Caminhada, t: number) => {
  if (t <= c.inicio || t >= c.fim) return 0;
  const r = Math.max(1e-3, Math.min(c.rampaSegundos, (c.fim - c.inicio) / 2));
  return Math.min(1, suave((t - c.inicio) / r), suave((c.fim - t) / r));
};

/** Distancia percorrida (0..1 do trajeto) no instante t: integral do envelope. */
const fracaoCaminhada = (c: Caminhada, t: number) => {
  if (t <= c.inicio) return 0;
  if (t >= c.fim) return 1;
  const N = 60;
  const integral = (ate: number) => {
    let soma = 0;
    const h = (ate - c.inicio) / N;
    for (let i = 0; i < N; i++)
      soma += envCaminhada(c, c.inicio + (i + 0.5) * h) * h;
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
  b: BonecoStoryboard,
  t: number,
): EstadoCaminhada => {
  let dx = 0;
  let fase = 0;
  let peso = 0;
  let sentido = 1;
  for (const c of b.caminhadas ?? []) {
    const f = fracaoCaminhada(c, t);
    const dist = (c.paraX - c.deX) * f;
    if (t >= c.inicio) dx = c.deX + dist;
    const w = envCaminhada(c, t);
    if (w > 0) {
      peso = w;
      sentido = Math.sign(c.paraX - c.deX) || 1;
      // um ciclo = dois passos; distancia em px do boneco
      fase = Math.abs(dist) / b.escala / (2 * c.passoPx);
    }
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
}> = ({
  boneco: b,
  camada = "tudo",
  maoDireita,
  separacao = true,
  objetoNaMaoD,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inicioCena = useContext(InicioCenaSegundos);
  const t = frame / fps;
  const tAbs = inicioCena + t;

  // ---- pose (mola + antecipacao + acompanhamento) ----
  const inicial = POSES[b.poses[0].pose];
  const resto = b.poses.slice(1);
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
    return canalMola(
      f - atraso * fps,
      fps,
      inicial[campo],
      resto.map((c) => ({
        em: c.em,
        valor: POSES[c.pose][campo],
        mola:
          molaForcada ??
          (corpo ? (c.mola ?? "pesada") : (b.molaAcompanhamento ?? "elastica")),
        antecipacao: c.antecipacao,
        antecipacaoSegundos: c.antecipacaoSegundos,
      })),
    );
  };
  const pose = {} as PoseValores;
  for (const campo of CAMPOS_POSE) pose[campo] = campoNoFrame(frame, campo);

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

  // ---- caminhada: pes plantados, bracos ao contrario, corpo inclinado ----
  const anda = caminhadaNoTempo(b, t);
  const cAtiva = (b.caminhadas ?? []).find((c) => t > c.inicio && t < c.fim);
  if (cAtiva && anda.peso > 0) {
    const w = anda.peso;
    const sx = anda.sentido * (b.espelhar ? -1 : 1);
    // saida do lugar: o passo cresce com a rampa; depois o pe de apoio fica
    // plantado (deslocamento do apoio = distancia andada pelo corpo)
    const k = suave((t - cAtiva.inicio) / Math.max(1e-3, cAtiva.rampaSegundos));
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
  const cFim = (b.caminhadas ?? []).find(
    (c) => t >= c.fim && t < c.fim + c.rampaSegundos,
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
    const andando = caminhadaNoTempo(b, tt);
    const cq = (b.caminhadas ?? []).find((c) => tt > c.inicio && tt < c.fim);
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

  // ---- rosto ----
  let rosto: ParamsRosto | null = null;
  if (b.rosto) {
    const r = b.rosto;
    let olhos = parteNoTempo(t, r.expressoes, "olhos", OLHOS, r.trocaSegundos);
    if (r.piscar !== false) {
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
    for (const pz of r.piscadelas ?? []) {
      const d = t - pz.em;
      const fecha = pz.fecharSegundos;
      const abre = pz.abrirSegundos;
      const fimSegura = fecha + pz.segurarSegundos;
      if (d < 0 || d > fimSegura + abre) continue;
      const fech =
        d < fecha ? suave(d / Math.max(0.01, fecha)) : d < fimSegura ? 1 : 1 - suave((d - fimSegura) / Math.max(0.01, abre));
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
    const dq = quique(t - lag / fps).n - quiqueAgora.n;
    graus += c.quique.graus * dq;
    esticar += c.quique.esticar * dq;
    cabelo = {
      graus,
      esticar: Math.max(0.5, esticar),
      virar: rosto?.virar ?? 0,
    };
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

  // ---- lapis na mao (no referencial do antebraco) ----
  const L = b.lapisNaMao;
  const lapisNaMao =
    L && t >= L.em && t < (L.ate ?? Infinity)
      ? (rotAntebraco: number) => {
          let giro = 0;
          for (const g of L.giros ?? []) {
            if (t < g.em) break;
            giro +=
              (g.graus - giro) *
              suave((t - g.em) / Math.max(1e-3, L.giroSegundos ?? 0.25));
          }
          let ang = L.anguloGraus + giro;
          let { x, y } = L.deslocamento;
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
              comprimento={L.comprimento}
              escala={L.escala}
            />
          );
        }
      : undefined;

  return (
    <g
      transform={`translate(${b.x + anda.dx} ${b.y - quiqueAgora.px * b.escala}) scale(${b.escala * (b.espelhar ? -1 : 1)} ${b.escala})`}
    >
      <BonecoVisual
        id={b.semente}
        camada={camada}
        separacao={separacao}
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
        alvoMaoD={
          alcance
            ? {
                pt: {
                  x:
                    (alcance.alvo.x - b.x - anda.dx) /
                    (b.escala * (b.espelhar ? -1 : 1)),
                  y:
                    (alcance.alvo.y - (b.y - quiqueAgora.px * b.escala)) /
                    b.escala,
                },
                peso: alcance.peso,
              }
            : undefined
        }
        estado={{
          pose,
          rosto,
          cabelo,
          respiracao: resp,
          deformacao: escalaDeformacao(s),
        }}
      />
    </g>
  );
};
