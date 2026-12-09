import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Camera2D } from "../components/camera/Camera2D";
import {
  CercoStoryboard,
  CorredorCerco,
  MaoApertaLapis,
} from "../components/cenarios/CorredorCerco";
import { Mural, MuralStoryboard } from "../components/cenarios/Mural";
import {
  Apagado,
  ApagadoStoryboard,
  FarelosApagado,
  pontoApagando,
} from "../components/efeitos/Apagado";
import { Borracha, tamanhoBorracha } from "../components/objetos/Borracha";
import { Palco, Papel } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";

// Laboratorio dos eps. 5 e 6 (mudanca de historia): a borracha encolhendo e
// apagando (a area some com borda limpa, aparece o que estava atras, farelos),
// o mural de experimentos parado e o corredor do cerco (com o close das maos).
// Configs nos *_PADRAO (Root).

const TRACO = {
  pressao: { espessura: 5, pontas: 0.4, variacao: 0.15 },
  irregularidade: { amplitude: 1.2, ondaPx: 70 },
};
const TRACO_LEVE = {
  pressao: { espessura: 3, pontas: 0.4, variacao: 0.15 },
  irregularidade: { amplitude: 1, ondaPx: 60 },
};

export type TesteBorrachaProps = {
  apagado: ApagadoStoryboard;
  tamanhos: { em: number; valor: number }[];
};

const zigue = Array.from({ length: 9 }, (_, i) => ({
  x: 420 + (i % 2) * 240,
  y: 700 + i * 50,
}));
export const TESTE_BORRACHA_PADRAO: TesteBorrachaProps = {
  apagado: {
    semente: "borracha-lab",
    inicio: 0.6,
    fim: 3.6,
    pontos: zigue,
    pincel: { rx: 50, ry: 44 },
    passoPx: 12,
    bordaPx: 4,
    farelos: {
      porSegundo: 30,
      vidaSegundos: 0.9,
      velocidadePx: [120, 320],
      gravidadePx: 1600,
      quedaPx: [300, 420],
      tamanhoPx: [8, 14],
    },
  },
  tamanhos: [
    { em: 0.6, valor: 100 },
    { em: 3.6, valor: 40 },
  ],
};

/** A borracha esfregando uma "parede" (o papel) e abrindo um buraco escuro; ela encolhe de 100 a 40. */
export const TesteBorracha: React.FC<TesteBorrachaProps> = ({ apagado, tamanhos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = pontoApagando(apagado, t);
  return (
    <Palco>
      <Papel />
      <Apagado apagado={apagado} t={t} id="teste-borracha">
        <rect x={0} y={0} width={1080} height={1920} fill={PALETA.grafite} />
      </Apagado>
      <g transform={`translate(${p.x} ${p.y}) rotate(-20) scale(1.6)`}>
        <Borracha tamanho={tamanhoBorracha(tamanhos, t)} etiqueta rotMundoGraus={-20} />
      </g>
      <FarelosApagado apagado={apagado} t={t} />
    </Palco>
  );
};

export type TesteMuralProps = { mural: MuralStoryboard };

export const TESTE_MURAL_PADRAO: TesteMuralProps = {
  mural: {
    semente: "mural-lab",
    esquerda: -200,
    direita: 1300,
    topoY: 0,
    chaoY: 1500,
    fundoY: 1920,
    central: {
      x: 540,
      y: 780,
      largura: 470,
      altura: 430,
      fontePx: 40,
      linhas: ["O LÁPIS CRIA.", "A BORRACHA APAGA.", "SÓ EXISTE UM DE CADA.", "NÃO DEIXAR USAR."],
    },
    folhas: [
      { x: 170, y: 420, largura: 240, altura: 170, anguloGraus: -4, tipo: "lapis" },
      { x: 900, y: 440, largura: 220, altura: 170, anguloGraus: 3, tipo: "borracha" },
      { x: 160, y: 900, largura: 200, altura: 180, anguloGraus: 5, tipo: "fotoCaneca" },
      { x: 920, y: 960, largura: 200, altura: 180, anguloGraus: -6, tipo: "fotoCubo" },
      { x: 540, y: 1220, largura: 260, altura: 200, anguloGraus: 2, tipo: "prancheta" },
    ],
    setas: [{ de: { x: 290, y: 470 }, para: { x: 330, y: 620 }, curva: 40 }],
    circulos: [{ x: 900, y: 440, rx: 150, ry: 110 }],
    traco: TRACO,
    tracoLeve: TRACO_LEVE,
  },
};

export const TesteMural: React.FC<TesteMuralProps> = ({ mural }) => (
  <Palco>
    <Camera2D camera={{ de: { x: 540, y: 960, zoom: 1 }, deriva: { amplitudePx: 0, grausMax: 0, cicloSegundos: 6 } }} semente="mural-lab" duracaoSegundos={2}>
      <Mural mural={mural} />
    </Camera2D>
  </Palco>
);

export type TesteCercoProps = { cerco: CercoStoryboard };

export const TESTE_CERCO_PADRAO: TesteCercoProps = {
  cerco: {
    semente: "cerco-lab",
    corredor: { larguraM: 4.2, alturaM: 3.2, comprimentoM: 22, pertoM: 0.6 },
    vista: { alturaM: 1.55, xM: 0, focoPx: 920, centro: { x: 540, y: 860 } },
    pisoM: 1.2,
    luzes: {
      zs: [19, 16.2, 13.6, 11.2, 9.0, 7.0, 5.3, 3.8],
      acendeEm: [0.9, 1.35, 1.75, 2.1, 2.45, 2.75, 3.05, 3.35],
      piscaSegundos: 0.18,
      piscaPorSegundo: 15,
      piscaLimiar: 0.35,
      larguraM: 1.2,
      profundidadeM: 0.5,
      cone: 0.14,
    },
    multidao: {
      semente: "multidao-lab",
      quantas: 46,
      deZ: 4.4,
      ateZ: 19.5,
      cientistas: 0.45,
      alturaM: 1.9,
      margemM: 0.35,
    },
    saida: { larguraM: 1.9, alturaM: 0.7, yM: 2.55, texto: "SAÍDA" },
    planos: [
      { em: 0, tipo: "corredor" },
      { em: 4.5, tipo: "mao" },
    ],
    reacao: {
      porta: { larguraM: 1.4, alturaM: 2.3 },
      sombras: {
        quantas: 5,
        em: 0,
        segundos: 1.9,
        comprimentoM: 18,
        larguraM: 0.8,
      },
    },
    mao: {
      x: 540,
      y: 1180,
      escala: 1.7,
      lapis: { comprimento: 25, escala: 2.3, inclinacaoGraus: 60, semPonta: true },
      borracha: { tamanho: 40, escala: 2.2, afastamentoPx: 170, escalaPunho: 0.8 },
      aperta: { em: 4.8, segundos: 0.45, quanto: 0.07 },
      treme: { px: 4, porSegundo: 12 },
    },
    traco: TRACO,
    tracoLeve: TRACO_LEVE,
  },
};

export const TesteCerco: React.FC<TesteCercoProps> = ({ cerco }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const mao = cerco.planos.some((p) => p.tipo === "mao" && t >= p.em);
  return (
    <Palco>
      {mao ? (
        <MaoApertaLapis cerco={cerco} t={t} />
      ) : (
        <CorredorCerco cerco={cerco} t={t} />
      )}
    </Palco>
  );
};
