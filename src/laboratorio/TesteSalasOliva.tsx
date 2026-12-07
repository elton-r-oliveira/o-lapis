import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import { ALTURA_PALCO, LARGURA_PALCO } from "../components/camera/Camera2D";
import {
  escalaTeoNoChao,
  FiltroVhs,
  pontoNoChao,
  SalasOliva,
  SalasOlivaStoryboard,
  VhsStoryboard,
} from "../components/cenarios/SalasOliva";
import { Palco } from "../components/palco/Palco";
import { xDoBoneco } from "../cenas/alvoCamera";
import { CABELO_PADRAO } from "./TesteBoneco";
import { MARCHA_TEO_FLUIDO } from "./TesteCorrida";

// Teste do cenario novo das salas amarelas (versao "foto", referencia
// public/referencias/backrooms-referencia.png). Ainda FORA da historia.
// O Teo anda devagar da esquerda para a direita, numa profundidade fixa; a
// camera do cenario acompanha de lado (`acompanhar` = quanto da caminhada a
// camera segue). Mostra: blocos que avancam e recuam, vaos para outras salas,
// luzes que falham (piscada forte em `piscadaEm`), o buraco baixo na parede,
// os dois X a lapis (recente perto, velho no fundo) e o escuro do final.

export type TesteSalasOlivaProps = {
  salas: SalasOlivaStoryboard;
  vhs: VhsStoryboard;
  teo: BonecoStoryboard;
  /** Onde o Teo pisa (m) e quanto da caminhada a camera acompanha (0 a 1). */
  teoM: { x: number; z: number };
  acompanhar: number;
  /** O cenario escurece de 0 ate `ate` entre `de` e `para` (s). */
  escurecer: { de: number; para: number; ate: number };
};

export const TesteSalasOliva: React.FC<TesteSalasOlivaProps> = ({
  salas,
  vhs,
  teo,
  teoM,
  acompanhar,
  escurecer,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // posicao do Teo (o boneco anda em px na profundidade dele)
  const chao0 = pontoNoChao(salas, teoM.x, teoM.z);
  const andouM = (xDoBoneco(teo, t) - teo.x) / chao0.pxPorMetro;
  const camX = salas.camera.x + acompanhar * andouM;
  const cena: SalasOlivaStoryboard = {
    ...salas,
    camera: { ...salas.camera, x: camX },
    escuro: interpolate(t, [escurecer.de, escurecer.para], [salas.escuro, escurecer.ate], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  };
  // a camera andou: o Teo (desenhado no palco) volta o mesmo tanto na tela
  const recuo = (camX - salas.camera.x) * chao0.pxPorMetro;
  return (
    <Palco>
      <SalasOliva salas={cena} />
      <g transform={`translate(${-recuo} 0)`}>
        <Boneco boneco={teo} />
      </g>
      <FiltroVhs vhs={vhs} largura={LARGURA_PALCO} altura={ALTURA_PALCO} />
    </Palco>
  );
};

// ---------- dados (fazem o papel do storyboard; editaveis no Studio) ----------

const SALAS: SalasOlivaStoryboard = {
  semente: "salas-oliva-teste",
  camera: { x: -0.6, z: 0, olhoM: 1.6, focoPx: 1050, centro: { x: 540, y: 860 } },
  tetoM: 2.7,
  limites: { xMin: -14, xMax: 14, zMin: 0, zMax: 34 },
  janelaM: 30,
  blocos: [
    // esquerda: parede perto, recuo, pilar que avanca, vao para outra sala, parede
    { x0: -14, x1: -2.4, z0: 0, z1: 5 },
    { x0: -14, x1: -3.6, z0: 5, z1: 8 },
    { x0: -14, x1: -1.7, z0: 8, z1: 10.5 },
    { x0: -14, x1: -6, z0: 10.5, z1: 13 },
    { x0: -14, x1: -2.6, z0: 13, z1: 17 },
    // direita: parede recuada, pilar avancando (com o buraco), vao, pilar, parede
    { x0: 3.2, x1: 14, z0: 0, z1: 4.5 },
    { x0: 1.0, x1: 14, z0: 4.5, z1: 6.5 },
    { x0: 4.5, x1: 14, z0: 6.5, z1: 9 },
    { x0: 2.2, x1: 14, z0: 9, z1: 12 },
    { x0: 3.4, x1: 14, z0: 12, z1: 17 },
    // fundo: parede com um vao no meio, e mais salas atras
    { x0: -14, x1: -0.9, z0: 17, z1: 18 },
    { x0: 1.7, x1: 14, z0: 17, z1: 18 },
    { x0: -3, x1: -1.6, z0: 21, z1: 22.5 },
    { x0: 2.4, x1: 5, z0: 22, z1: 26 },
    { x0: -14, x1: 14, z0: 28, z1: 29 },
  ],
  nevoa: { distanciaM: 13, max: 0.9 },
  escuro: 0,
  teto: { placaM: { x: 1.2, z: 0.6 }, rejunteOpacidade: 0.5 },
  luzes: {
    fileiras: [
      { x: 0, zDe: 2, zAte: 27, passoM: 2.4 },
      { x: 6.5, zDe: 2, zAte: 14, passoM: 3 },
      { x: -7.5, zDe: 3.5, zAte: 15.5, passoM: 3 },
    ],
    painelM: { x: 1.3, z: 0.35 },
    apagadas: [8, 15],
    instaveis: [1, 2, 10],
    zumbido: { porSegundo: 8, chance: 0.04 },
    piscadas: [{ em: 4.2, segundos: 1.1, porSegundo: 14, chance: 0.6 }],
    brilho: { raioM: 1.6, opacidade: 0.22 },
  },
  sombras: { peM: 0.35, peOpacidade: 0.38 },
  papel: { faixaM: 0.09, opacidade: 0.07 },
  buracos: [
    { bloco: 6, face: "frente", u: 0.45, larguraM: 1.15, alturaM: 0.9, semente: "buraco-teste" },
  ],
  marcas: [
    // recente: na parede perto, a esquerda
    { bloco: 0, face: "direita", u: 4.2, v: 1.35, tamanhoM: 0.45, idade: 0, semente: "x-novo" },
    // velho: na parede do fundo
    { bloco: 10, face: "frente", u: 11.4, v: 1.3, tamanhoM: 0.5, idade: 1, semente: "x-velho" },
  ],
};

const Z_TEO = 3.2;
const chao = pontoNoChao(SALAS, -1.0, Z_TEO);

export const TESTE_SALAS_OLIVA_PADRAO: TesteSalasOlivaProps = {
  salas: SALAS,
  vhs: { semente: "vhs-teste", granulado: 0.07, linhas: 0.05, vinheta: 0.45, faixa: 0.05, faixaVelocidade: 0.07 },
  teoM: { x: -1.0, z: Z_TEO },
  acompanhar: 0.85,
  escurecer: { de: 9.0, para: 11.0, ate: 0.75 },
  teo: {
    semente: "teo",
    x: chao.x,
    y: chao.y,
    escala: escalaTeoNoChao(SALAS, Z_TEO),
    acompanhamentoSegundos: 0.07,
    cabelo: CABELO_PADRAO,
    idle: {
      respiracao: { amplitudePx: 2, cicloSegundos: 3.6 },
      balanco: { graus: 0.6, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.08, frequencia: 2.4, amortecimento: 5 },
    marcha: MARCHA_TEO_FLUIDO,
    poses: [{ em: 0, pose: "neutro" }],
    caminhadas: [
      {
        inicio: 0.6,
        fim: 9.0,
        deX: 0,
        paraX: 2.6 * chao.pxPorMetro,
        rampaSegundos: 0.6,
        passoPx: 60,
        levantarPx: 14,
        bracosGraus: 10,
        troncoGraus: 2,
        quiquePx: 4,
        quadrilPx: 4,
      },
    ],
    rosto: {
      trocaSegundos: 0.12,
      piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
        { em: 4.25, olhos: "arregalado", sobrancelhas: "levantadas", boca: "aberta" },
        { em: 5.6, olhos: "aberto", sobrancelhas: "preocupadas", boca: "tensa" },
      ],
      olhar: {
        inicial: { x: 0.8, y: -0.1 },
        cabecaSegue: 0.6,
        atrasoCabecaSegundos: 0.12,
        chaves: [
          { em: 2.5, x: -0.85, y: -0.2 },
          { em: 4.25, x: 0.1, y: -0.9 },
          { em: 5.6, x: 0.85, y: -0.1 },
        ],
      },
    },
  },
};
