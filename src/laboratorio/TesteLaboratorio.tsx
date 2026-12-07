import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import { Camera2D, CameraStoryboard } from "../components/camera/Camera2D";
import {
  coordenadasLaboratorio,
  Laboratorio,
  LaboratorioStoryboard,
} from "../components/cenarios/Laboratorio";
import { SalaVidro, SalaVidroStoryboard } from "../components/cenarios/SalaVidro";
import { Palco, Papel } from "../components/palco/Palco";
import { EstiloLinha } from "../components/traco/LinhaLapis";
import { TESTE_BONECO_PADRAO } from "./TesteBoneco";

// Teste dos cenarios do ep. 4 (cenas 4 a 6), ainda fora da historia:
// 1) o laboratorio em plano aberto, com a camera andando para a direita
//    (da coluna de onde o Teo sai ate a porta da sala do vidro);
// 2) a sala do vidro: batidas na porta, a redoma quebrando (cacos), o lapis
//    retirado e a porta estourando. Um Teo parado em cada um, so para escala.

export type TesteLaboratorioProps = {
  laboratorio: { segundos: number; camera: CameraStoryboard; lab: LaboratorioStoryboard; teo: BonecoStoryboard };
  sala: { segundos: number; camera: CameraStoryboard; sala: SalaVidroStoryboard; teo: BonecoStoryboard };
};

export const TesteLaboratorio: React.FC<TesteLaboratorioProps> = ({ laboratorio, sala }) => {
  const { fps } = useVideoConfig();
  const f1 = Math.round(laboratorio.segundos * fps);
  const face = coordenadasLaboratorio(laboratorio.lab).faceSaidaX;
  return (
    <Palco>
      <Sequence durationInFrames={f1} layout="none">
        <Camera2D camera={laboratorio.camera} semente="teste-lab" duracaoSegundos={laboratorio.segundos}>
          <Papel />
          <Laboratorio lab={laboratorio.lab} />
          {/* o Teo saindo da coluna: recortado pela face dela */}
          <clipPath id="teste-lab-saida">
            <rect x={face} y={-4000} width={20000} height={8000} />
          </clipPath>
          <g clipPath="url(#teste-lab-saida)">
            <Boneco boneco={laboratorio.teo} />
          </g>
        </Camera2D>
      </Sequence>
      <Sequence from={f1} durationInFrames={Math.round(sala.segundos * fps)} layout="none">
        <Camera2D camera={sala.camera} semente="teste-sala" duracaoSegundos={sala.segundos}>
          <Papel />
          <SalaVidro sala={sala.sala} />
          <Boneco boneco={sala.teo} />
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
const CHAO = 1560;
const DERIVA = { amplitudePx: 4, grausMax: 0.2, cicloSegundos: 6 };

export const TESTE_LABORATORIO_PADRAO: TesteLaboratorioProps = {
  laboratorio: {
    segundos: 7,
    camera: {
      de: { x: 460, y: 1250, zoom: 0.85 },
      para: { x: 2620, y: 1250, zoom: 0.85 },
      inicioSegundos: 1,
      fimSegundos: 6.5,
      deriva: DERIVA,
    },
    lab: {
      semente: "lab-ep4",
      chaoY: CHAO,
      topoY: -400,
      chaoProfundidadePx: 1300,
      esquerda: -600,
      direita: 3400,
      faixa: { alturaPx: 560, espessuraPx: 26 },
      coluna: { faceX: 120, largura: 700 },
      bancadas: [
        {
          x: 380,
          largura: 620,
          altura: 330,
          itens: [
            { tipo: "frasco", x: 90, nivel: 0.5 },
            { tipo: "tubos", x: 250 },
            { tipo: "bequer", x: 390, nivel: 0.35 },
            { tipo: "microscopio", x: 530 },
          ],
        },
        {
          x: 1500,
          largura: 640,
          altura: 330,
          itens: [
            { tipo: "balao", x: 100, nivel: 0.45 },
            { tipo: "frasco", x: 250, escala: 1.2, nivel: 0.3 },
            { tipo: "frasco", x: 380, escala: 0.8, nivel: 0.6 },
            { tipo: "tubos", x: 530 },
          ],
        },
      ],
      quadros: [{ x: 1000, y: 560, largura: 640, altura: 400 }],
      armarios: [{ x: 2300, largura: 300, altura: 960 }],
      luminarias: [
        { x: 690, y: 420, largura: 200 },
        { x: 1820, y: 420, largura: 200 },
      ],
      porta: {
        semente: "lab-ep4-porta",
        x: 2900,
        baseY: CHAO,
        largura: 300,
        altura: 760,
        traco: TRACO,
      },
      traco: TRACO,
      tracoLeve: TRACO_LEVE,
    },
    teo: { ...TESTE_BONECO_PADRAO.boneco, x: 180, y: CHAO + 120, escala: 1 },
  },
  sala: {
    segundos: 9,
    camera: {
      de: { x: 560, y: 1250, zoom: 0.82 },
      para: { x: 580, y: 1260, zoom: 0.86 },
      deriva: DERIVA,
    },
    sala: {
      semente: "sala-vidro-ep4",
      chaoY: CHAO,
      topoY: -400,
      chaoProfundidadePx: 1300,
      esquerda: -600,
      direita: 2000,
      porta: {
        x: 140,
        largura: 290,
        altura: 760,
        batidas: [{ em: 0.8 }, { em: 1.3 }, { em: 2.2, intensidade: 1.4 }],
        batida: { amplitudePx: 9, frequencia: 14, segundos: 0.35, marcas: true },
        estouraEm: 7.2,
        estouro: { frequencia: 1.6, amortecimento: 7 },
      },
      areaRisco: { x: 330, y: 700, largura: 420, altura: 650 },
      pedestal: { x: 960, fundoPx: 120, largura: 170, altura: 420 },
      redoma: { raio: 120, alturaParede: 240 },
      lapis: { comprimento: 220, escala: 1, suporteAlturaPx: 40 },
      facho: { larguraTopo: 200, larguraBase: 460, opacidade: 0.45 },
      quebraEm: 3.5,
      impacto: { dx: -110, dy: 40 },
      cacos: {
        quantidade: 26,
        tamanhoPx: [18, 44],
        velocidade: [500, 1100],
        subida: 700,
        gravidade: 3200,
        chao: [40, 300],
        espalharPx: 400,
        abertura: 0.6,
        giroGrausPorSegundo: 720,
      },
      lapisRetiradoEm: 5.5,
      traco: TRACO,
      tracoLeve: TRACO_LEVE,
    },
    teo: { ...TESTE_BONECO_PADRAO.boneco, x: 560, y: CHAO + 140, escala: 1 },
  },
};
