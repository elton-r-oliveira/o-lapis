import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { Camera2D, CameraStoryboard } from "../components/camera/Camera2D";
import { CamaraTeste, CamaraTesteStoryboard, coordenadasCamaraTeste } from "../components/cenarios/CamaraTeste";
import { coordenadasSalaControle, SalaControle, SalaControleStoryboard } from "../components/cenarios/SalaControle";
import { Palco, Papel } from "../components/palco/Palco";
import { EstiloLinha } from "../components/traco/LinhaLapis";
import { PALETA } from "../estilo/paleta";

// Teste dos dois cenarios do campo/contracampo do ep. 4: a camara de testes
// (o Teo sai da parede monitorada, cientistas atras do vidro) e a sala de
// controle (cientistas de costas na frente da mesa, o Teo pequeno la atras).
// Retangulos-placeholder no lugar dos personagens, so para conferir as camadas.

export type TesteCamaraControleProps = {
  camara: { segundos: number; camera: CameraStoryboard; camara: CamaraTesteStoryboard };
  controle: { segundos: number; camera: CameraStoryboard; controle: SalaControleStoryboard };
};

/** Placeholder de personagem: corpo e cabeca chapados com contorno. */
const Figura: React.FC<{ x: number; pe: number; escala: number; cor: string }> = ({ x, pe, escala: k, cor }) => (
  <g transform={`translate(${x} ${pe}) scale(${k})`}>
    <rect x={-70} y={-460} width={140} height={460} fill={cor} stroke={PALETA.grafite} strokeWidth={6} />
    <circle cx={0} cy={-560} r={96} fill={cor} stroke={PALETA.grafite} strokeWidth={6} />
  </g>
);

export const TesteCamaraControle: React.FC<TesteCamaraControleProps> = ({ camara, controle }) => {
  const { fps } = useVideoConfig();
  const f1 = Math.round(camara.segundos * fps);
  const cc = coordenadasCamaraTeste(camara.camara);
  const sc = coordenadasSalaControle(controle.controle);
  return (
    <Palco>
      <Sequence durationInFrames={f1} layout="none">
        <Camera2D camera={camara.camera} semente="teste-camara" duracaoSegundos={camara.segundos}>
          <Papel />
          <CamaraTeste camara={camara.camara} camada="fundo" />
          <clipPath id="teste-camara-vidro">
            <rect x={cc.janela.x} y={cc.janela.y} width={cc.janela.largura} height={cc.janela.altura} />
          </clipPath>
          <g clipPath="url(#teste-camara-vidro)">
            <Figura x={cc.janela.x + 140} pe={cc.janela.y + 640} escala={0.8} cor={PALETA.branco} />
            <Figura x={cc.janela.x + 330} pe={cc.janela.y + 620} escala={0.8} cor={PALETA.branco} />
          </g>
          <CamaraTeste camara={camara.camara} camada="vidro" />
          <CamaraTeste camara={camara.camara} camada="frente" />
          <clipPath id="teste-camara-saida">
            <rect x={cc.faceSaidaX} y={-4000} width={20000} height={8000} />
          </clipPath>
          <g clipPath="url(#teste-camara-saida)">
            <Figura x={cc.faceSaidaX + 30} pe={cc.chaoY + 130} escala={1} cor={PALETA.grafiteClaro} />
          </g>
        </Camera2D>
      </Sequence>
      <Sequence from={f1} durationInFrames={Math.round(controle.segundos * fps)} layout="none">
        <Camera2D camera={controle.camera} semente="teste-controle" duracaoSegundos={controle.segundos}>
          <Papel />
          <SalaControle controle={controle.controle} camada="fundo" />
          <clipPath id="teste-controle-vidro">
            <rect x={sc.janela.x} y={sc.janela.y} width={sc.janela.largura} height={sc.janela.altura} />
          </clipPath>
          <clipPath id="teste-controle-saida">
            <rect x={-4000} y={-4000} width={4000 + sc.alemFaceX} height={8000} />
          </clipPath>
          <g clipPath="url(#teste-controle-vidro)">
            <g clipPath="url(#teste-controle-saida)">
              <Figura x={sc.alemFaceX - 20} pe={sc.alemChaoY + 60 * sc.alemEscala} escala={sc.alemEscala} cor={PALETA.grafiteClaro} />
            </g>
          </g>
          <SalaControle controle={controle.controle} camada="vidro" />
          <SalaControle controle={controle.controle} camada="mesa" />
          <Figura x={330} pe={sc.chaoY + 90} escala={1.05} cor={PALETA.branco} />
          <Figura x={780} pe={sc.chaoY + 120} escala={1.1} cor={PALETA.branco} />
        </Camera2D>
      </Sequence>
    </Palco>
  );
};

const TRACO: EstiloLinha = {
  pressao: { espessura: 6, pontas: 0.4, variacao: 0.15 },
  irregularidade: { amplitude: 1.2, ondaPx: 70 },
};
const TRACO_LEVE: EstiloLinha = {
  pressao: { espessura: 4, pontas: 0.4, variacao: 0.15 },
  irregularidade: { amplitude: 1, ondaPx: 60 },
};
const DERIVA = { amplitudePx: 4, grausMax: 0.2, cicloSegundos: 6 };

export const TESTE_CAMARA_CONTROLE_PADRAO: TesteCamaraControleProps = {
  camara: {
    segundos: 1,
    camera: { de: { x: 560, y: 1080, zoom: 0.92 }, deriva: DERIVA },
    camara: {
      semente: "camara-ep4",
      chaoY: 1480,
      topoY: -300,
      chaoProfundidadePx: 900,
      esquerda: -400,
      direita: 1700,
      paredeTeste: {
        faceX: 440,
        largura: 900,
        alvo: { largura: 220, altura: 760, fundoPx: 150 },
        reguaPx: 840,
        sensores: [
          { dx: 150, alturaPx: 900 },
          { dx: 360, alturaPx: 1010 },
          { dx: 420, alturaPx: 420 },
        ],
        cabosAtePx: 1200,
        cabosFundoPx: [70, 130, 190],
      },
      janela: {
        x: 540,
        y: 620,
        largura: 500,
        altura: 430,
        consolePx: 80,
        monitores: [660, 900],
      },
      tripe: { x: 880, fundoPx: 300, altura: 470 },
      holofote: {
        x: 1010,
        fundoPx: 60,
        altura: 430,
        inclinacaoGraus: 8,
        facho: { comprimento: 620, abertura: 230, opacidade: 0.3 },
      },
      fitaX: { x: 600, fundoPx: 150, tamanho: 70 },
      traco: TRACO,
      tracoLeve: TRACO_LEVE,
    },
  },
  controle: {
    segundos: 1,
    camera: { de: { x: 540, y: 960, zoom: 1 }, deriva: DERIVA },
    controle: {
      semente: "controle-ep4",
      chaoY: 1720,
      topoY: -300,
      chaoProfundidadePx: 600,
      esquerda: -400,
      direita: 1500,
      janela: { x: 50, y: 340, largura: 980, altura: 880 },
      alem: {
        chaoY: 1010,
        escala: 0.45,
        paredeFaceX: 790,
        parede: {
          alvo: { largura: 220, altura: 760, fundoPx: 150 },
          sensores: [
            { dx: 150, alturaPx: 900 },
            { dx: 360, alturaPx: 1010 },
          ],
          cabosAtePx: 1100,
        },
        tripe: { x: 330, fundoPx: 200, altura: 470 },
        holofote: {
          x: 150,
          fundoPx: 40,
          altura: 640,
          inclinacaoGraus: 14,
          facho: { comprimento: 700, abertura: 260, opacidade: 0.3 },
        },
        fitaX: { x: 690, fundoPx: 150, tamanho: 70 },
      },
      mesa: {
        x: 10,
        largura: 1060,
        alturaPx: 410,
        monitores: [
          { x: 150, largura: 200, altura: 130, tela: "barras" },
          { x: 390, largura: 240, altura: 150, tela: "onda" },
          { x: 650, largura: 250, altura: 165, tela: "contorno" },
          { x: 880, largura: 180, altura: 130, tela: "grafico" },
        ],
        teclados: [390, 650],
        caneca: { x: 200 },
        luminaria: { x: 1040, direcao: -1 },
      },
      traco: TRACO,
      tracoLeve: TRACO_LEVE,
    },
  },
};
