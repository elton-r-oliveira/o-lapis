import React from "react";
import { Camera2D, CameraStoryboard } from "../components/camera/Camera2D";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import { Palco, Papel } from "../components/palco/Palco";

/** Cabelo do protagonista: mesmos valores em todos os testes. */
export const CABELO_PADRAO: BonecoStoryboard["cabelo"] = {
  atrasoQuadros: 3,
  mola: "solta",
  ganhoRotacao: 1.4,
  susto: { graus: 9, esticar: 0.22, frequencia: 3, amortecimento: 4 },
  quique: { graus: 7, esticar: 0.3 },
};

// Boneco animado no laboratorio. Os dados abaixo fazem o papel do storyboard
// (sao as defaultProps: da para editar no painel de props do Studio).

export type TesteBonecoProps = {
  boneco: BonecoStoryboard;
  camera: CameraStoryboard;
};

export const TesteBoneco: React.FC<TesteBonecoProps> = ({ boneco, camera }) => (
  <Palco>
    <Camera2D camera={camera} semente="teste-boneco">
      <Papel />
      <Boneco boneco={boneco} />
    </Camera2D>
  </Palco>
);

export const TESTE_BONECO_PADRAO: TesteBonecoProps = {
  camera: {
    de: { x: 540, y: 1060, zoom: 1 },
    para: { x: 540, y: 1030, zoom: 1.05 },
    deriva: { amplitudePx: 6, grausMax: 0.3, cicloSegundos: 6 },
  },
  boneco: {
    semente: "fulano",
    x: 540,
    y: 1560,
    escala: 1.55,
    acompanhamentoSegundos: 0.07,
    cabelo: CABELO_PADRAO,
    idle: {
      respiracao: { amplitudePx: 3, cicloSegundos: 3.6 },
      balanco: { graus: 1.2, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.12, frequencia: 2.2, amortecimento: 5 },
    poses: [
      { em: 0, pose: "neutro" },
      {
        em: 3.2,
        pose: "assustado",
        antecipacao: 0.15,
        antecipacaoSegundos: 0.15,
      },
      {
        em: 5.2,
        pose: "desenhando",
        antecipacao: 0.1,
        antecipacaoSegundos: 0.15,
      },
      {
        em: 8.6,
        pose: "levantaMao",
        antecipacao: 0.2,
        antecipacaoSegundos: 0.2,
      },
      {
        em: 10.6,
        pose: "encurralado",
        mola: "rapida",
        antecipacao: 0.1,
        antecipacaoSegundos: 0.12,
      },
    ],
    sustos: [
      { em: 3.2, intensidade: 1 },
      { em: 10.6, intensidade: -0.7 },
    ],
    rosto: {
      trocaSegundos: 0.12,
      piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        {
          em: 3.05,
          olhos: "arregalado",
          sobrancelhas: "levantadas",
          boca: "aberta",
        },
        {
          em: 5.0,
          olhos: "semicerrado",
          sobrancelhas: "franzidas",
          boca: "tensa",
        },
        {
          em: 7.4,
          olhos: "feliz",
          sobrancelhas: "levantadas",
          boca: "sorriso",
        },
        { em: 8.4, olhos: "aberto", sobrancelhas: "cetica", boca: "fechada" },
        {
          em: 10.45,
          olhos: "arregalado",
          sobrancelhas: "preocupadas",
          boca: "triste",
        },
      ],
      olhar: {
        inicial: { x: 0, y: 0 },
        cabecaSegue: 0.5,
        atrasoCabecaSegundos: 0.1,
        microSacadas: {
          semente: "fulano-olhar",
          amplitude: 0.12,
          intervaloMin: 0.6,
          intervaloMax: 1.8,
        },
        chaves: [
          { em: 1.5, x: 0.85, y: 0 },
          { em: 2.4, x: -0.4, y: 0.2 },
          { em: 3.1, x: 0, y: 0 },
          { em: 5.2, x: 0.7, y: 0.35 },
          { em: 7.4, x: 0.3, y: -0.2 },
          { em: 8.6, x: 0.4, y: -0.8 },
          { em: 10.5, x: -0.8, y: 0 },
          { em: 11.6, x: 0.8, y: 0 },
        ],
      },
    },
  },
};
