import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../estilo/paleta";
import { Palco, Papel } from "../components/palco/Palco";
import {
  Boneco,
  BonecoStoryboard,
  pegadaDasMaos,
} from "../components/boneco/Boneco";
import { PegadaMaos } from "../components/boneco/BonecoVisual";
import {
  Cientista,
  CientistaStoryboard,
} from "../components/personagens/Cientista";
import {
  Perseguidor,
  PerseguidorStoryboard,
} from "../components/personagens/Perseguidor";
import { CABELO_PADRAO } from "./TesteBoneco";

// Ep. 4: os cientistas (jaleco e oculos, sem rosto) ao lado de um perseguidor
// (mesma escala) e o Teo passando pelas poses e expressoes novas: tchauzinho
// (sorriso amarelo), martelo pesado, martelo no alto, marretada, lapis novo
// (sorrisao). O martelo aqui e so um rascunho para conferir a pegada das maos.

export type TesteCientistaProps = {
  cientistas: CientistaStoryboard[];
  perseguidor: PerseguidorStoryboard;
  teo: BonecoStoryboard;
  /** Pinta os pontos de `pegadaDasMaos` (palco) por cima, para conferir. */
  conferirPegada: boolean;
};

// Martelo de rascunho preso as maos (px do boneco): cabo ao longo dos antebracos.
const MarteloRascunho: React.FC<{ p: PegadaMaos }> = ({ p }) => {
  const r = (p.angulo * Math.PI) / 180;
  const ponto = (k: number) => ({
    x: p.centro.x + Math.cos(r) * k,
    y: p.centro.y + Math.sin(r) * k,
  });
  const a = ponto(-50);
  const b = ponto(190);
  return (
    <g>
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={18}
        strokeLinecap="round"
      />
      <g transform={`translate(${b.x} ${b.y}) rotate(${p.angulo})`}>
        <rect x={-30} y={-60} width={60} height={120} rx={10} fill={PALETA.grafiteEscuro} />
      </g>
    </g>
  );
};

export const TesteCientista: React.FC<TesteCientistaProps> = ({
  cientistas,
  perseguidor,
  teo,
  conferirPegada,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const [martA, martB] = [3.4, 8.3];
  const comMartelo = t >= martA && t < martB;
  const pg = pegadaDasMaos(teo, t, fps);
  return (
    <Palco>
      <Papel />
      {/* chaos */}
      {[880, 1260, 1860].map((y) => (
        <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke={PALETA.grafiteClaro} strokeWidth={4} />
      ))}
      <Perseguidor perseguidor={perseguidor} />
      {cientistas.map((c, k) => (
        <Cientista key={k} cientista={c} />
      ))}
      <Boneco
        boneco={teo}
        entreMaos={
          comMartelo
            ? {
                desenho: (p) => <MarteloRascunho p={p} />,
                atras: t >= 5.2 && t < 6.9,
              }
            : null
        }
      />
      {conferirPegada
        ? [pg.maoE, pg.maoD, pg.centro].map((q, k) => (
            <circle key={k} cx={q.x} cy={q.y} r={6} fill={PALETA.magico} />
          ))
        : null}
    </Palco>
  );
};

const IDLE = {
  respiracao: { amplitudePx: 2, cicloSegundos: 3.4 },
  balanco: { graus: 1, cicloSegundos: 4 },
};

const ANDAR = {
  rampaSegundos: 0.3,
  passoPx: 80,
  levantarPx: 12,
  bracosGraus: 10,
  troncoGraus: 2,
  quiquePx: 3,
  quadrilPx: 0,
};

export const TESTE_CIENTISTA_PADRAO: TesteCientistaProps = {
  conferirPegada: true,
  perseguidor: {
    semente: "seguranca-1",
    x: 930,
    y: 880,
    escala: 0.85,
    viradas: [{ em: 0, para: -0.6, segundos: 0.01 }],
  },
  cientistas: [
    {
      // congelado com a prancheta no alto, olhando para a esquerda
      semente: "cientista-prancheta",
      x: 150,
      y: 880,
      escala: 0.85,
      idle: IDLE,
      segura: {
        objeto: "prancheta",
        bracoAlto: false,
        ergue: [{ em: 0.8, alto: true, segundos: 0.4 }],
      },
      susto: {
        em: 1.6,
        alturaPx: 40,
        segundos: 0.3,
        bracosGraus: 12,
        deformacao: { limite: 0.1, frequencia: 3, amortecimento: 6 },
      },
      viradas: [{ em: 1.5, para: -1, segundos: 0.2 }],
      congela: { em: 2.2 },
    },
    {
      // despejando o frasco: o liquido continua caindo e a poca cresce
      semente: "cientista-frasco",
      x: 430,
      y: 880,
      escala: 0.85,
      idle: IDLE,
      segura: { objeto: "frasco" },
      frascoDespejando: {
        em: 0.6,
        inclinarSegundos: 0.6,
        graus: 118,
        fioAteY: 0,
        fioQuedaSegundos: 0.2,
        transbordaEm: 1.3,
        poca: { x: 262, larguraPx: 220, crescerSegundos: 5 },
      },
      viradas: [
        { em: 0, para: 0.5, segundos: 0.01 },
        { em: 2, para: -1, segundos: 0.2 },
      ],
      congela: { em: 2.2 },
    },
    {
      // andando com o frasco na altura dos olhos
      semente: "cientista-andando",
      x: 0,
      y: 1260,
      escala: 0.85,
      idle: IDLE,
      segura: { objeto: "frasco", bracoAlto: true },
      viradas: [{ em: 0, para: 0.7, segundos: 0.01 }],
      caminhadas: [{ inicio: 0.3, fim: 9, deX: 60, paraX: 1020, ...ANDAR }],
    },
  ],
  teo: {
    semente: "teo",
    x: 470,
    y: 1860,
    escala: 0.8,
    acompanhamentoSegundos: 0.07,
    cabelo: CABELO_PADRAO,
    idle: {
      respiracao: { amplitudePx: 3, cicloSegundos: 3.6 },
      balanco: { graus: 1, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.12, frequencia: 2.2, amortecimento: 5 },
    poses: [
      { em: 0, pose: "neutro" },
      { em: 0.8, pose: "tchauzinho", antecipacao: 0.1, antecipacaoSegundos: 0.12 },
      { em: 3.4, pose: "seguraMarteloPesado", mola: "pesada" },
      { em: 5.2, pose: "seguraMarteloAlto", antecipacao: 0.15, antecipacaoSegundos: 0.2 },
      { em: 6.9, pose: "marretada", mola: "rapida" },
      { em: 8.6, pose: "seguraLapisNovo" },
    ],
    acenos: [{ inicio: 1.2, fim: 2.9, cicloSegundos: 0.4, graus: 14 }],
    sustos: [{ em: 6.95, intensidade: -0.8 }],
    rosto: {
      trocaSegundos: 0.12,
      piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        { em: 0.7, olhos: "aberto", sobrancelhas: "preocupadas", boca: "sorrisoAmarelo" },
        { em: 3.3, olhos: "arregalado", sobrancelhas: "levantadas", boca: "tensa" },
        { em: 5.1, olhos: "semicerrado", sobrancelhas: "franzidas", boca: "sorrisoAmarelo" },
        { em: 6.85, olhos: "fechado", sobrancelhas: "franzidas", boca: "aberta" },
        { em: 8.5, olhos: "feliz", sobrancelhas: "levantadas", boca: "sorrisao" },
      ],
      olhar: {
        inicial: { x: 0, y: 0 },
        cabecaSegue: 0.5,
        atrasoCabecaSegundos: 0.1,
        microSacadas: {
          semente: "teo-olhar",
          amplitude: 0.1,
          intervaloMin: 0.8,
          intervaloMax: 1.8,
        },
        chaves: [
          { em: 0.7, x: -0.6, y: 0 },
          { em: 3.3, x: 0.2, y: 0.6 },
          { em: 5.1, x: 0.8, y: 0 },
          { em: 8.5, x: 0.2, y: 0.7 },
        ],
      },
    },
  },
};

// ---- de costas (contracampo): tres cientistas de costas, congelados, olhando
// por um vidro; um despeja o frasco que transborda. Embaixo, conferencias de
// escala: perseguidor pequeno (~0.6) e um cientista ~0.7 recortado na cintura.

export type TesteCientistaCostasProps = {
  deCostas: CientistaStoryboard[];
  perseguidorPequeno: PerseguidorStoryboard;
  /** Cientista visto da cintura para cima: tudo abaixo de `corteY` (palco) some. */
  recortado: { cientista: CientistaStoryboard; corteY: number };
};

export const TesteCientistaCostas: React.FC<TesteCientistaCostasProps> = ({
  deCostas,
  perseguidorPequeno,
  recortado,
}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "_");
  return (
    <Palco>
      <Papel />
      {/* o vidro que eles olham (so a moldura) */}
      <rect x={60} y={120} width={960} height={620} fill="none" stroke={PALETA.grafite} strokeWidth={8} />
      <line x1={0} y1={1820} x2={1080} y2={1820} stroke={PALETA.grafiteClaro} strokeWidth={4} />
      <line x1={0} y1={1040} x2={1080} y2={1040} stroke={PALETA.grafiteClaro} strokeWidth={4} />
      <Perseguidor perseguidor={perseguidorPequeno} />
      <clipPath id={`${id}-corte`}>
        <rect x={0} y={0} width={1080} height={recortado.corteY} />
      </clipPath>
      <g clipPath={`url(#${id}-corte)`}>
        <Cientista cientista={recortado.cientista} />
      </g>
      <line
        x1={560}
        y1={recortado.corteY}
        x2={1040}
        y2={recortado.corteY}
        stroke={PALETA.grafite}
        strokeWidth={6}
      />
      {deCostas.map((c, k) => (
        <Cientista key={k} cientista={c} />
      ))}
    </Palco>
  );
};

const SEMPRE_DE_COSTAS = [{ de: 0, ate: 99 }];

export const TESTE_CIENTISTA_COSTAS_PADRAO: TesteCientistaCostasProps = {
  deCostas: [
    {
      // despejando: braco aberto para o lado (espelhado: lado esquerdo da tela)
      semente: "costas-frasco",
      x: 400,
      y: 1820,
      escala: 1.3,
      espelhar: true,
      idle: IDLE,
      deCostas: SEMPRE_DE_COSTAS,
      segura: { objeto: "frasco" },
      frascoDespejando: {
        em: 0.4,
        inclinarSegundos: 0.6,
        graus: 118,
        fioAteY: 0,
        fioQuedaSegundos: 0.2,
        transbordaEm: 1.1,
        poca: { x: 262, larguraPx: 200, crescerSegundos: 4 },
      },
      viradas: [{ em: 0, para: 0.3, segundos: 0.01 }],
      congela: { em: 1.2 },
    },
    {
      // prancheta embaixo (escondida na frente do corpo); levanta e o susto
      semente: "costas-prancheta",
      x: 660,
      y: 1820,
      escala: 1.3,
      idle: IDLE,
      deCostas: SEMPRE_DE_COSTAS,
      segura: { objeto: "prancheta", ergue: [{ em: 2.4, alto: true, segundos: 0.4 }] },
      susto: {
        em: 1.6,
        alturaPx: 40,
        segundos: 0.3,
        bracosGraus: 12,
        deformacao: { limite: 0.1, frequencia: 3, amortecimento: 6 },
      },
      viradas: [{ em: 3, para: -1, segundos: 0.3 }],
    },
    {
      // sem nada na mao; vira de frente em 4 s (troca de costas -> frente)
      semente: "costas-solto",
      x: 920,
      y: 1820,
      escala: 1.3,
      idle: IDLE,
      deCostas: [{ de: 0, ate: 4 }],
      segura: { objeto: "frasco", bracoAlto: true },
      viradas: [{ em: 0, para: -0.4, segundos: 0.01 }],
      congela: { em: 1.2 },
    },
  ],
  perseguidorPequeno: {
    semente: "seguranca-pequeno",
    x: 220,
    y: 1040,
    escala: 0.6,
    viradas: [{ em: 0, para: 0.5, segundos: 0.01 }],
  },
  recortado: {
    corteY: 1000,
    cientista: {
      semente: "cientista-recortado",
      x: 800,
      y: 1110,
      escala: 0.7,
      idle: IDLE,
      segura: { objeto: "prancheta", bracoAlto: true },
      viradas: [{ em: 0, para: -0.6, segundos: 0.01 }],
    },
  },
};
