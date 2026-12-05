import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../estilo/paleta";
import {
  Boneco,
  BonecoStoryboard,
  Caminhada,
} from "../components/boneco/Boneco";
import { ConfigMarcha } from "../components/boneco/marcha";
import { Camera2D, CameraStoryboard } from "../components/camera/Camera2D";
import { Rua, RuaStoryboard } from "../components/cenarios/Rua";
import { Palco, Papel } from "../components/palco/Palco";
import {
  Perseguidor,
  PerseguidorStoryboard,
} from "../components/personagens/Perseguidor";
import { alvoDoTeo, xDoBoneco } from "../cenas/alvoCamera";
import { CABELO_PADRAO } from "./TesteBoneco";

// Marcha do Teo (ciclo unico de andar e correr) com a camera acompanhando.
// 1) sozinho, para a ESQUERDA: sai andando e acelera continuamente ate correr,
//    depois desacelera e para;
// 2) para a DIREITA, com os tres perseguidores chegando por tras: anda,
//    acelera ate correr e para. A camera segue o Teo (a ~1/3 da borda de tras,
//    espaco livre na frente do rosto) e abre para caber quem vem atras.
// Efeitos de velocidade (crescem com a velocidade do Teo): a camera afasta aos
// poucos (zoom pela velocidade) e a parede passa mais rapido (paralaxe). O Teo
// sua cada vez mais ao longo de cada corrida (gotas para tras, `suor`). Os tres ficam cada vez
// mais para tras conforme ele acelera.
// COMPARACAO (`marchaAntes`): dois palcos lado a lado, mesmos trechos e mesma
// camera; a esquerda o ciclo antigo, a direita o ciclo fluido (CicloFluido).
// Os dados fazem o papel do storyboard (editaveis no painel de props do Studio).

export type TesteCorridaProps = {
  boneco: BonecoStoryboard;
  perseguidores: PerseguidorStoryboard[];
  camera: CameraStoryboard;
  rua: RuaStoryboard;
  /** A parede anda `fator` x o que o Teo anda, no sentido contrario. */
  paralaxeFator: number;
  /** Presente = lado a lado: esta marcha (antes) a esquerda, a do boneco (depois) a direita. */
  marchaAntes?: ConfigMarcha;
};

export const TesteCorrida: React.FC<TesteCorridaProps> = (props) => {
  if (!props.marchaAntes) return <CenaCorrida {...props} />;
  const coluna = (marcha: ConfigMarcha, x: number, rotulo: string) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 420,
        width: 540,
        height: 960,
      }}
    >
      <CenaCorrida {...props} boneco={{ ...props.boneco, marcha }} />
      <div
        style={{
          position: "absolute",
          top: -90,
          width: 540,
          textAlign: "center",
          fontSize: 56,
          fontFamily: "sans-serif",
          color: PALETA.grafiteEscuro,
        }}
      >
        {rotulo}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.papelSombra }}>
      {coluna(props.marchaAntes, 0, "antes")}
      {coluna(props.boneco.marcha ?? props.marchaAntes, 540, "depois (fluido)")}
    </AbsoluteFill>
  );
};

const CenaCorrida: React.FC<TesteCorridaProps> = ({
  boneco,
  perseguidores,
  camera,
  rua,
  paralaxeFator,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alvo = alvoDoTeo(boneco, perseguidores);
  const fundoDx =
    -paralaxeFator * (xDoBoneco(boneco, frame / fps) - xDoBoneco(boneco, 0));
  return (
    <Palco>
      <Camera2D camera={camera} semente="teste-corrida" alvo={alvo}>
        <Papel />
        <Rua rua={rua} fundoDx={fundoDx} />
        {perseguidores.map((p, k) => (
          <Perseguidor key={k} perseguidor={p} />
        ))}
        <Boneco boneco={boneco} />
      </Camera2D>
    </Palco>
  );
};

/** Jeito do Teo andar e correr (o mesmo do ep. 2). */
export const MARCHA_TEO: ConfigMarcha = {
  andar: {
    velocidade: 160,
    passoPx: 70,
    levantarPx: 16,
    bracosGraus: 20,
    troncoGraus: 4,
    quiquePx: 5,
    quadrilPx: 5,
    dobraCotoveloGraus: 20,
    cabecaBalancoGraus: 1,
    achatar: 0.02,
    cabeloGraus: 4,
  },
  correr: {
    velocidade: 420,
    passoPx: 125,
    levantarPx: 42,
    bracosGraus: 42,
    troncoGraus: 11,
    quiquePx: 12,
    quadrilPx: 6,
    dobraCotoveloGraus: 80,
    cabecaBalancoGraus: 2.5,
    achatar: 0.06,
    cabeloGraus: 12,
  },
  virar: 0.9,
  olharX: 0.9,
  molaRosto: "elastica",
};

/**
 * Ciclo FLUIDO: mesmo jeito de andar/correr, sem quique por pisada; cadencia
 * em quadros inteiros (15 -> 10 por passo), fase de voo na corrida, achatar
 * quase nulo (1,5% so correndo).
 */
export const MARCHA_TEO_FLUIDO: ConfigMarcha = {
  ...MARCHA_TEO,
  andar: { ...MARCHA_TEO.andar, achatar: 0 },
  correr: { ...MARCHA_TEO.correr, achatar: 0.015 },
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

// Com marcha, o estilo de cada caminhada e ignorado: so tempos, posicoes,
// rampa e emenda valem. Estes numeros so preenchem o tipo.
const ESTILO = {
  passoPx: 70,
  levantarPx: 16,
  bracosGraus: 20,
  troncoGraus: 4,
  quiquePx: 5,
  quadrilPx: 5,
};
const trecho = (
  inicio: number,
  fim: number,
  deX: number,
  paraX: number,
  rampaSegundos: number,
  emenda = false,
): Caminhada => ({
  inicio,
  fim,
  deX,
  paraX,
  rampaSegundos,
  ...ESTILO,
  ...(emenda ? { emenda } : {}),
});

const traco = {
  pressao: { espessura: 6, pontas: 0.4, variacao: 0.15 },
  irregularidade: { amplitude: 1.2, ondaPx: 70 },
};

const pCorrida = {
  rampaSegundos: 0.6,
  passoPx: 73,
  levantarPx: 22,
  bracosGraus: 14,
  troncoGraus: 6,
  quiquePx: 8,
  quadrilPx: 0,
};

export const TESTE_CORRIDA_PADRAO: TesteCorridaProps = {
  camera: {
    de: { x: 2400, y: 1150, zoom: 0.85 },
    deriva: { amplitudePx: 3, grausMax: 0.1, cicloSegundos: 6 },
    seguir: {
      fracaoAtras: 1 / 3,
      maxFracaoAtras: 0.7,
      margemAtrasPx: 60,
      suavizarSegundos: 0.6,
      zoomVelocidade: {
        velocidadeLenta: 200,
        velocidadeRapida: 600,
        zoomLento: 1.0,
        zoomRapido: 0.62,
        suavizarSegundos: 1.2,
      },
    },
  },
  paralaxeFator: 0.6,
  marchaAntes: MARCHA_TEO,
  rua: {
    semente: "rua-teste-corrida",
    paredeBaseY: 1480,
    meioFioY: 1700,
    meioFioAlturaPx: 34,
    esquerda: -1800,
    direita: 3800,
    centroPerspectivaX: 1000,
    inclinacaoMaxPx: 60,
    tijolos: [
      { x: -1300, y: 700 },
      { x: -800, y: 1080 },
      { x: -300, y: 640 },
      { x: 200, y: 1000 },
      { x: 700, y: 620 },
      { x: 1200, y: 1060 },
      { x: 1700, y: 700 },
      { x: 2200, y: 1100 },
      { x: 2700, y: 640 },
      { x: 3200, y: 1000 },
    ],
    tijolo: { larguraPx: 92, alturaPx: 44 },
    juntaPx: 260,
    traco,
  },
  perseguidores: [2, 1, 0].map((k) => ({
    semente: `perseguidor-${k + 1}`,
    x: -300 - 180 * k,
    y: 1525,
    escala: 1.5,
    maleta: {},
    viradas: [{ em: 0, para: 0.8, segundos: 0.01 }],
    // aproximam-se enquanto ele anda; quando ele dispara, correm mais devagar
    // que ele e vao ficando para tras (de ~400 a ~500 px dele, o terceiro mais longe)
    caminhadas: [
      {
        inicio: 6.0 + 0.05 * k,
        fim: 8.4 + 0.05 * k,
        deX: 0,
        paraX: 1080,
        ...pCorrida,
      },
      {
        inicio: 8.4 + 0.05 * k,
        fim: 11.2 + 0.05 * k,
        deX: 1080,
        paraX: 2300,
        ...pCorrida,
        emenda: true,
        rampaSegundos: 1.2,
      },
    ],
  })),
  boneco: {
    semente: "teo",
    x: 2400,
    y: 1610,
    escala: 1.2,
    acompanhamentoSegundos: 0.07,
    cabelo: CABELO_PADRAO,
    idle: {
      respiracao: { amplitudePx: 2, cicloSegundos: 3.6 },
      balanco: { graus: 0.6, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.08, frequencia: 2.4, amortecimento: 5 },
    marcha: MARCHA_TEO_FLUIDO,
    // suor: sobe ao longo de cada corrida (poucas gotas -> muitas), zera parado
    suor: {
      semente: "suor-teste",
      intensidade: [
        { em: 2.6, valor: 0 },
        { em: 3.2, valor: 0.15 },
        { em: 5.0, valor: 1 },
        { em: 5.3, valor: 0 },
        { em: 8.4, valor: 0 },
        { em: 9.0, valor: 0.15 },
        { em: 11.0, valor: 1 },
        { em: 11.3, valor: 0 },
      ],
      porSegundo: 10,
      vidaSegundos: { min: 0.35, max: 0.55 },
      raioPx: { min: 10, max: 16 },
      paraTrasPx: { min: 180, max: 380 },
      paraCimaPx: { min: 140, max: 300 },
      gravidadePx: 1600,
      giroGraus: { min: 60, max: 220 },
      espessuraPx: 4,
    },
    poses: [{ em: 0, pose: "neutro" }],
    caminhadas: [
      // 1) para a esquerda: anda e acelera ate correr (emenda), para
      trecho(0.5, 2.5, 0, -400, 0.4),
      trecho(2.5, 5.2, -400, -1400, 1.2, true),
      // 2) para a direita, com os tres atras: anda e acelera ate correr, para
      trecho(6.2, 8.2, -1400, -1000, 0.4),
      trecho(8.2, 11.2, -1000, 100, 1.2, true),
    ],
    rosto: {
      trocaSegundos: 0.12,
      piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        // fim de cada corrida: cansado
        { em: 4.0, olhos: "semicerrado", boca: "ofegante" },
        { em: 6.0, olhos: "aberto", boca: "tensa" },
        { em: 10.0, olhos: "semicerrado", boca: "ofegante" },
      ],
      olhar: {
        inicial: { x: 0, y: 0 },
        cabecaSegue: 0.5,
        atrasoCabecaSegundos: 0.1,
      },
    },
  },
};
