import React from "react";
import { Camera2D, CameraStoryboard } from "../components/camera/Camera2D";
import { Palco, Papel } from "../components/palco/Palco";
import { Desenho, DesenhoStoryboard } from "../components/traco/Desenho";
import { DESENHOS, NomeDesenho } from "../desenhos";

// Laboratorio do traco: a maca do episodio 1 sendo riscada a lapis
// (grafite, irregular e parado) e depois ganhando vida (cor viva vermelha chapada,
// estalo, linha fervendo, duas piscadas, olhar seguindo para os lados).

export type TesteTracoProps = {
  desenho: NomeDesenho;
  config: DesenhoStoryboard;
  camera: CameraStoryboard;
};

export const TesteTraco: React.FC<TesteTracoProps> = ({
  desenho,
  config,
  camera,
}) => (
  <Palco>
    <Camera2D camera={camera} semente="teste-traco">
      <Papel />
      <Desenho dados={DESENHOS[desenho]} desenho={config} />
    </Camera2D>
  </Palco>
);

export const TESTE_TRACO_PADRAO: TesteTracoProps = {
  desenho: "macaComOlhos",
  camera: {
    de: { x: 540, y: 960, zoom: 1 },
    para: { x: 540, y: 930, zoom: 1.06 },
    deriva: { amplitudePx: 4, grausMax: 0.2, cicloSegundos: 6 },
  },
  config: {
    semente: "maca-ep1",
    x: 540,
    y: 960,
    escala: 2.2,
    risco: { inicio: 0.6, duracao: 4.2, pausaEntreTracos: 0.18 },
    traco: {
      pressao: { espessura: 7, pontas: 0.35, variacao: 0.18 },
      irregularidade: { amplitude: 1.2, ondaPx: 60 },
      segundaPassada: { fracaoEspessura: 0.45, amplitude: 1.5 },
    },
    lapis: {
      comprimento: 220,
      anguloGraus: 28,
      escala: 1.6,
      entradaSegundos: 0.35,
      levantarPx: 18,
      balancoGraus: 3,
      fora: "some",
      afastamento: { x: 160, y: -220 },
    },
    vida: {
      em: 5.6,
      entradaCorSegundos: 0.22,
      estalo: {
        intensidade: 1,
        limite: 0.16,
        frequencia: 2.6,
        amortecimento: 5,
      },
      ferver: { quadrosPorPasso: 3, amplitude: 0.45, ondaPx: 55 },
      olhos: {
        piscadas: [6.4, 6.75],
        fecharSegundos: 0.07,
        abrirSegundos: 0.1,
        passeioPx: 7,
        olhar: {
          inicial: { x: 0, y: 0 },
          cabecaSegue: 0,
          atrasoCabecaSegundos: 0,
          chaves: [
            { em: 7.4, x: -1, y: 0 },
            { em: 8.4, x: 1, y: 0.2 },
            { em: 9.3, x: 0, y: 0 },
          ],
        },
      },
    },
  },
};
