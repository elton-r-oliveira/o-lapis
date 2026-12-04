import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import { Camera2D, CameraStoryboard } from "../components/camera/Camera2D";
import {
  Folha,
  FolhaStoryboard,
  Mesa,
  MesaStoryboard,
} from "../components/cenarios/Mesa";
import { MacaReal, RealStoryboard } from "../components/objetos/MacaReal";
import { Palco, Papel } from "../components/palco/Palco";
import {
  Desenho,
  DesenhoStoryboard,
  estadoLapis,
  useAmostras,
} from "../components/traco/Desenho";
import { PontaLapis } from "../components/traco/PontaLapis";
import { DESENHOS, NomeDesenho } from "../desenhos";
import { CABELO_PADRAO } from "./TesteBoneco";

// Laboratorio da cena 3-4 do episodio 1: o Teo sentado a mesa risca uma maca
// numa folha; o contorno fecha, a magia acontece (vermelho chapado, linha
// fervendo, estalo) e a maca sai do papel como uma maca DE VERDADE.
// Camadas: corpo do Teo -> mesa -> folha -> desenho -> lapis -> bracos -> maca real.
// A mao direita segue a pegada do lapis (IK).

export type TesteMesaProps = {
  camera: CameraStoryboard;
  boneco: BonecoStoryboard;
  mesa: MesaStoryboard;
  folha: FolhaStoryboard;
  desenho: NomeDesenho;
  config: DesenhoStoryboard;
  real: RealStoryboard;
};

export const TesteMesa: React.FC<TesteMesaProps> = ({
  camera,
  boneco,
  mesa,
  folha,
  desenho,
  config,
  real,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dados = DESENHOS[desenho];
  const amostras = useAmostras(dados);
  const lapis = estadoLapis(amostras, config, frame / fps);
  return (
    <Palco>
      <Camera2D camera={camera} semente="teste-mesa">
        <Papel />
        <Boneco boneco={boneco} camada="corpo" />
        <Mesa mesa={mesa} />
        <Folha folha={folha} />
        <Desenho dados={dados} desenho={config} desenharLapis={false} />
        {lapis && config.lapis ? (
          <PontaLapis
            x={lapis.ponta.x}
            y={lapis.ponta.y}
            anguloGraus={lapis.anguloGraus}
            comprimento={config.lapis.comprimento}
            escala={config.lapis.escala}
          />
        ) : null}
        <Boneco
          boneco={boneco}
          camada="bracos"
          // tronco escondido pela mesa: a separacao viraria linha solta no tampo
          separacao={false}
          maoDireita={lapis ? { alvo: lapis.pegada, peso: 1 } : null}
        />
        {/* a maca salta para a frente: fica na frente do braco */}
        <MacaReal real={real} desenho={config} />
      </Camera2D>
    </Palco>
  );
};

const PLANO = 0.42;

export const TESTE_MESA_PADRAO: TesteMesaProps = {
  camera: {
    de: { x: 560, y: 1150, zoom: 1.12 },
    para: { x: 620, y: 1200, zoom: 1.55 },
    deriva: { amplitudePx: 4, grausMax: 0.2, cicloSegundos: 6 },
  },
  mesa: {
    tampoTrasY: 1250,
    tampoFrenteY: 1410,
    esquerda: 40,
    direita: 1040,
    recuoTras: 40,
    chaoY: 2400,
    bordaPx: 14,
  },
  folha: {
    cx: 655,
    cy: 1330,
    largura: 330,
    profundidade: 300,
    plano: PLANO,
    giroGraus: -4,
  },
  desenho: "maca",
  config: {
    semente: "maca-mesa",
    x: 650,
    y: 1318,
    escala: 0.6,
    plano: PLANO,
    risco: { inicio: 0.9, duracao: 4.4, pausaEntreTracos: 0.2 },
    traco: {
      pressao: { espessura: 11, pontas: 0.35, variacao: 0.18 },
      irregularidade: { amplitude: 1.4, ondaPx: 60 },
      segundaPassada: { fracaoEspessura: 0.45, amplitude: 1.6 },
    },
    lapis: {
      comprimento: 200,
      anguloGraus: 24,
      escala: 0.95,
      entradaSegundos: 0.35,
      levantarPx: 40,
      balancoGraus: 3,
      fora: "fica",
      afastamento: { x: 170, y: -60 },
    },
    vida: {
      em: 5.8,
      entradaCorSegundos: 0.2,
      estalo: {
        intensidade: 1,
        limite: 0.14,
        frequencia: 2.6,
        amortecimento: 5,
      },
      ferver: { quadrosPorPasso: 3, amplitude: 0.8, ondaPx: 55 },
    },
    someEm: 6.7,
  },
  real: {
    em: 6.7,
    saltoSegundos: 0.6,
    alturaPx: 90,
    levantar: 0.45,
    esticar: 0.12,
    pouso: { limite: 0.18, frequencia: 2.8, amortecimento: 6 },
  },
  boneco: {
    semente: "teo",
    x: 470,
    y: 1700,
    escala: 1.35,
    acompanhamentoSegundos: 0.07,
    cabelo: CABELO_PADRAO,
    idle: {
      respiracao: { amplitudePx: 2, cicloSegundos: 3.6 },
      balanco: { graus: 0.6, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.08, frequencia: 2.4, amortecimento: 5 },
    poses: [{ em: 0, pose: "sentadoMesa" }],
    sustos: [{ em: 5.95, intensidade: 0.8 }],
    rosto: {
      trocaSegundos: 0.12,
      piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        {
          em: 0.7,
          olhos: "semicerrado",
          sobrancelhas: "franzidas",
          boca: "tensa",
        },
        {
          em: 5.72,
          olhos: "arregalado",
          sobrancelhas: "levantadas",
          boca: "aberta",
        },
        {
          em: 7.6,
          olhos: "aberto",
          sobrancelhas: "levantadas",
          boca: "fechada",
        },
        {
          em: 8.6,
          olhos: "feliz",
          sobrancelhas: "levantadas",
          boca: "sorriso",
        },
      ],
      olhar: {
        inicial: { x: 0.5, y: 0.75 },
        cabecaSegue: 0.4,
        atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: 5.8, x: 0.4, y: 0.3 },
          { em: 6.75, x: 0.45, y: -0.1 },
          { em: 7.2, x: 0.5, y: 0.45 },
          { em: 8.6, x: 0.1, y: 0 },
        ],
      },
    },
  },
};
