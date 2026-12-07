import React, { useContext, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco, BonecoStoryboard, pegadaDaMao } from "../components/boneco/Boneco";
import {
  MarteloForma,
  MarteloReal,
  MarteloStoryboard,
} from "../components/objetos/MarteloReal";
import { Palco, Papel } from "../components/palco/Palco";
import { Desenho, DesenhoStoryboard } from "../components/traco/Desenho";
import { DESENHOS } from "../desenhos";
import { PALETA } from "../estilo/paleta";
import { InicioCenaSegundos } from "../tempoCena";
import { CABELO_PADRAO } from "./TesteBoneco";
import { TESTE_MARTELO_PADRAO } from "./TesteMartelo";

// Laboratorio do martelo numa mao so (ep. 4): o marretao riscado na parede vira
// real e voa EXATAMENTE ate a mao esquerda da tela do Teo (destino =
// pegadaDaMao(...).objeto, recalculado a cada quadro); dai em diante ele fica
// preso a mao por `objetoNaMao` (mesmo transform do lapis), passa pelas poses
// seguraMarteloUmaMao -> ergueMarteloUmaMao -> marretadaUmaMao e anda com ele.
// A mao direita continua com o toco do lapis. `marcas` = cruz no centro da mao
// calculado por pegadaDaMao (tem que cair dentro do punho desenhado).

export type TesteMarteloUmaMaoProps = {
  boneco: BonecoStoryboard;
  desenho: DesenhoStoryboard;
  martelo: MarteloStoryboard;
  /** A redoma (so um contorno para ler onde o golpe bate). */
  redoma: { x: number; y: number; largura: number; altura: number };
  marcas: boolean;
};

export const TesteMarteloUmaMao: React.FC<TesteMarteloUmaMaoProps> = ({
  boneco,
  desenho,
  martelo,
  redoma,
  marcas,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inicioCena = useContext(InicioCenaSegundos);
  const t = frame / fps;
  const chega = martelo.em + martelo.destacarSegundos + martelo.vooSegundos;
  const naMao = t >= chega;
  const destino = useMemo(
    () => (tt: number) => {
      const p = pegadaDaMao(boneco, tt, fps, inicioCena);
      return p.objeto ?? { x: p.mao.x, y: p.mao.y, anguloGraus: 0, escala: 1 };
    },
    [boneco, fps, inicioCena],
  );
  const pegada = pegadaDaMao(boneco, t, fps, inicioCena);
  return (
    <Palco>
      <Papel />
      <line x1={-200} y1={boneco.y} x2={1280} y2={boneco.y} stroke={PALETA.grafite} strokeWidth={6} />
      <rect
        x={redoma.x - redoma.largura / 2}
        y={redoma.y - redoma.altura}
        width={redoma.largura}
        height={redoma.altura}
        rx={redoma.largura / 2}
        fill="none"
        stroke={PALETA.grafiteClaro}
        strokeWidth={6}
      />
      <Desenho dados={DESENHOS.martelo} desenho={desenho} />
      <Boneco
        boneco={boneco}
        desenhoNaMao={naMao ? () => <MarteloForma id="teste-martelo-uma-mao" /> : null}
      />
      <MarteloReal martelo={martelo} desenho={desenho} destinoNoTempo={destino} ate={chega} />
      {marcas ? (
        <g stroke={PALETA.magico} strokeWidth={3}>
          <line x1={pegada.mao.x - 10} y1={pegada.mao.y} x2={pegada.mao.x + 10} y2={pegada.mao.y} />
          <line x1={pegada.mao.x} y1={pegada.mao.y - 10} x2={pegada.mao.x} y2={pegada.mao.y + 10} />
        </g>
      ) : null}
    </Palco>
  );
};

/** Marcha do Teo no ep. 4 (a mesma do storyboard). */
const MARCHA_EP4: BonecoStoryboard["marcha"] = {
  andar: { velocidade: 160, passoPx: 70, levantarPx: 16, bracosGraus: 20, troncoGraus: 4, quiquePx: 5, quadrilPx: 5, dobraCotoveloGraus: 20, cabecaBalancoGraus: 1, achatar: 0, cabeloGraus: 4 },
  correr: { velocidade: 420, passoPx: 125, levantarPx: 42, bracosGraus: 42, troncoGraus: 11, quiquePx: 12, quadrilPx: 6, dobraCotoveloGraus: 80, cabecaBalancoGraus: 2.5, achatar: 0.015, cabeloGraus: 12 },
  virar: 0.9,
  olharX: 0.9,
  molaRosto: "elastica",
  fluido: {
    fps: 30,
    quadrosPorPasso: { andar: 15, correr: 10 },
    apoio: { andar: 0.6, correr: 0.36 },
    chutePx: { andar: 4, correr: 45 },
    alcancePx: { andar: 8, correr: 40 },
    afundarPx: { andar: 2, correr: 6 },
    vooPx: 8,
    levantarPx: { andar: 18, correr: 60 },
    picoBalanco: { andar: 0.5, correr: 0.35 },
    cabeca: { graus: 1.5, atrasoPasso: 0.15 },
  },
};

export const TESTE_MARTELO_UMA_MAO_PADRAO: TesteMarteloUmaMaoProps = {
  marcas: false,
  redoma: { x: 900, y: 1700, largura: 200, altura: 330 },
  desenho: {
    ...TESTE_MARTELO_PADRAO.desenho,
    x: 300,
    y: 700,
    escala: 0.9,
    risco: { inicio: 0.1, duracao: 1.2, pausaEntreTracos: 0.05 },
    lapis: { ...TESTE_MARTELO_PADRAO.desenho.lapis!, entradaSegundos: 0.1 },
    vida: { ...TESTE_MARTELO_PADRAO.desenho.vida!, em: 1.4 },
    someEm: 1.9,
  },
  martelo: {
    ...TESTE_MARTELO_PADRAO.martelo,
    em: 1.9,
    vooSegundos: 0.55,
    arcoPx: 160,
  },
  boneco: {
    semente: "teo",
    x: 420,
    y: 1700,
    escala: 1.2,
    acompanhamentoSegundos: 0.07,
    molaAcompanhamento: "pesada",
    cabelo: CABELO_PADRAO,
    marcha: MARCHA_EP4,
    idle: {
      respiracao: { amplitudePx: 3, cicloSegundos: 3.6 },
      balanco: { graus: 1, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.08, frequencia: 2.4, amortecimento: 5 },
    poses: [
      { em: 0, pose: "neutro" },
      // o braco ja desce para receber o martelo antes de ele chegar
      { em: 2.2, pose: "seguraMarteloUmaMao", mola: "pesada" },
      { em: 5.4, pose: "ergueMarteloUmaMao", antecipacao: 0.15, antecipacaoSegundos: 0.2 },
      { em: 6.5, pose: "marretadaUmaMao", mola: "rapida" },
      { em: 7.5, pose: "seguraMarteloUmaMao", mola: "pesada" },
    ],
    caminhadas: [
      { inicio: 3.4, fim: 4.9, deX: 0, paraX: 240, rampaSegundos: 0.3, passoPx: 0, levantarPx: 0, bracosGraus: 0, troncoGraus: 0, quiquePx: 0, quadrilPx: 0 },
      { inicio: 8.3, fim: 9.6, deX: 240, paraX: 60, rampaSegundos: 0.3, passoPx: 0, levantarPx: 0, bracosGraus: 0, troncoGraus: 0, quiquePx: 0, quadrilPx: 0 },
    ],
    sustos: [
      { em: 2.48, intensidade: 0.5 },
      { em: 6.7, intensidade: -0.8 },
    ],
    lapisNaMao: {
      em: 0,
      comprimento: 25,
      escala: 0.5,
      anguloGraus: 0,
      deslocamento: { x: 0, y: 7.5 },
      trocas: [{ em: 0, comprimento: 25, deslocamento: { x: 0, y: 7.5 }, semPonta: true }],
    },
    objetoNaMao: {
      mao: "esquerda",
      escala: 0.4,
      anguloGraus: 180,
      deslocamento: { x: 0, y: 0 },
      atras: [{ de: 5.3, ate: 6.55 }],
    },
    rosto: {
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "preocupadas", boca: "fechada" },
        { em: 5.2, olhos: "semicerrado", boca: "tensa" },
        { em: 7.6, olhos: "aberto", boca: "fechada" },
      ],
      trocaSegundos: 0.12,
      olhar: { inicial: { x: 0.5, y: 0 }, cabecaSegue: 0.6, atrasoCabecaSegundos: 0.12 },
      piscar: {},
    },
  },
};
