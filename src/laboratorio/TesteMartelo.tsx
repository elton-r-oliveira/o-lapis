import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ImpactoStoryboard, tempoCongelado, transformTremida } from "../animacao/impacto";
import { clamp01, lerp, suave } from "../animacao/tempo";
import { Bam, BamStoryboard } from "../components/efeitos/Bam";
import {
  MarteloForma,
  MarteloReal,
  MarteloStoryboard,
  PoseMartelo,
  pontoNoMartelo,
} from "../components/objetos/MarteloReal";
import { Palco, Papel } from "../components/palco/Palco";
import { Desenho, DesenhoStoryboard } from "../components/traco/Desenho";
import { DESENHOS } from "../desenhos";
import { MARTELO_PONTOS } from "../desenhos/martelo";
import { PALETA } from "../estilo/paleta";

// Laboratorio do martelo (ep. 4, cenas 5 e 6): o marretao riscado GROSSO e TORTO
// com o lapis cego (sem ponta, encolhendo de 25 para 3), a magia (vermelho entra,
// traco ferve), o desenho some e o martelo de madeira REAL salta da parede ate
// a "mao" (um ponto fixo aqui); depois uma marretada com congela + tremida e o BAM!.

export type TesteMarteloProps = {
  desenho: DesenhoStoryboard;
  martelo: MarteloStoryboard;
  /** Marretada (so do laboratorio): recua ate `recuoGraus`, bate em `batida.em`. */
  golpe: { recuoEm: number; recuoGraus: number; batidaGraus: number };
  bam: BamStoryboard;
  impacto: ImpactoStoryboard;
};

export const TesteMartelo: React.FC<TesteMarteloProps> = ({ desenho, martelo, golpe, bam, impacto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tReal = frame / fps;
  const t = tempoCongelado(tReal, impacto.em, impacto.congelaSegundos);
  const chega = martelo.em + martelo.destacarSegundos + martelo.vooSegundos;
  const nasMaos = tReal >= chega + 0.4;
  // marretada: recua devagar (antecipacao) e desce rapido ate o golpe
  const ang = (() => {
    const base = martelo.destino.anguloGraus;
    if (t < golpe.recuoEm) return base;
    if (t < impacto.em) {
      const u = (t - golpe.recuoEm) / (impacto.em - golpe.recuoEm);
      return u < 0.7
        ? lerp(base, golpe.recuoGraus, suave(u / 0.7))
        : lerp(golpe.recuoGraus, golpe.batidaGraus, clamp01((u - 0.7) / 0.3) ** 2);
    }
    return golpe.batidaGraus;
  })();
  const pose: PoseMartelo = {
    x: martelo.destino.x,
    y: martelo.destino.y,
    anguloGraus: ang,
    escala: martelo.destino.escala ?? desenho.escala,
  };
  const maoCima = pontoNoMartelo(pose, MARTELO_PONTOS.maoDeCima);
  return (
    <Palco>
      <g transform={transformTremida(tReal, impacto, 540, 960)}>
        <Papel />
        {/* rodape da parede (so para ler "parede") */}
        <line x1={-200} y1={1640} x2={1280} y2={1640} stroke={PALETA.grafite} strokeWidth={6} />
        {/* o "vidro" do teste: so um bloco de grafite onde a cabeca bate */}
        <rect x={800} y={1400} width={150} height={240} fill="none" stroke={PALETA.grafiteClaro} strokeWidth={6} />
        <Desenho dados={DESENHOS.martelo} desenho={desenho} />
        <MarteloReal martelo={martelo} desenho={desenho} ate={chega + 0.4} />
        {nasMaos ? (
          <>
            <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.anguloGraus}) scale(${pose.escala})`}>
              <MarteloForma id="teste-martelo" />
            </g>
            {/* marcas das maos (pivo = pegada, e a mao de cima) */}
            <circle cx={pose.x} cy={pose.y} r={14} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={5} />
            <circle cx={maoCima.x} cy={maoCima.y} r={14} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={5} />
          </>
        ) : null}
      </g>
      <Bam bam={bam} />
    </Palco>
  );
};

export const TESTE_MARTELO_PADRAO: TesteMarteloProps = {
  desenho: {
    semente: "martelo-ep4",
    x: 540,
    y: 940,
    escala: 1.2,
    risco: { inicio: 0.6, duracao: 4.4, pausaEntreTracos: 0.16 },
    traco: {
      // lapis cego: grosso, pontas quase tao grossas quanto o meio, torto e tremido
      pressao: { espessura: 15, pontas: 0.75, variacao: 0.35 },
      irregularidade: { amplitude: 5, ondaPx: 90 },
      segundaPassada: { fracaoEspessura: 0.7, amplitude: 4 },
      tremido: { amplitude: 1.8, ondaPx: 14 },
    },
    lapis: {
      comprimento: 25,
      encolherAte: 3,
      semPonta: true,
      anguloGraus: 28,
      escala: 1.6,
      entradaSegundos: 0.35,
      levantarPx: 20,
      balancoGraus: 4,
      fora: "some",
      afastamento: { x: 200, y: -260 },
    },
    vida: {
      em: 5.3,
      entradaCorSegundos: 0.22,
      estalo: { intensidade: 1, limite: 0.12, frequencia: 3, amortecimento: 6 },
      ferver: { quadrosPorPasso: 3, amplitude: 2.5, ondaPx: 50 },
    },
    someEm: 6.1,
  },
  martelo: {
    em: 6.1,
    destacarSegundos: 0.22,
    destacarEscala: 1.1,
    vooSegundos: 0.5,
    arcoPx: 180,
    giroExtraGraus: 0,
    destino: { x: 540, y: 1560, anguloGraus: 25, escala: 1 },
    pouso: { limite: 0.14, frequencia: 3.5, amortecimento: 7 },
    sombraPx: { x: 26, y: 34 },
  },
  golpe: { recuoEm: 7.6, recuoGraus: -35, batidaGraus: 62 },
  bam: { em: 8.4, duracao: 0.75, x: 560, y: 1120, escala: 0.85, semente: "bam-ep4" },
  impacto: {
    em: 8.4,
    congelaSegundos: 0.2,
    tremida: { segundos: 0.4, amplitudePx: 22, grausMax: 1.2, passoSegundos: 1 / 15, soco: 0.05 },
    semente: "impacto-ep4",
  },
};
