import React from "react";
import { AbsoluteFill, Freeze, random } from "remotion";
import { PALETA } from "../estilo/paleta";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import { larguraTexto, TextoTraco } from "../components/hq/TextoTraco";
import { LinhasFoco, LinhasFocoStoryboard } from "../components/efeitos/LinhasFoco";
import { Borracha } from "../components/objetos/Borracha";
import { MacaForma } from "../components/objetos/MacaReal";
import { SegurancaParado } from "../components/personagens/Multidao";
import { Desenho, DesenhoStoryboard } from "../components/traco/Desenho";
import { MACA } from "../desenhos/maca";

// Thumbnail do video de apresentacao (1280x720, roteiro-apresentacao-16x9.md):
// papel claro e o vermelho como a unica cor forte. O Teo grande a esquerda,
// assustado e suando, com o toquinho brilhando no vermelho magico e linhas de
// foco; a direita a maca meio desenho (fervendo) e meio real; ao fundo as
// silhuetas dos segurancas de chapeu e a borracha "NAO USAR" num canto; o
// titulo "VIROU REAL?!" em letra de HQ grossa com contorno. Tudo vem das
// props (THUMB_PADRAO); o quadro e congelado em `quadro` (fervura e suor).

export type ThumbProps = {
  quadro: number;
  teo: BonecoStoryboard;
  /** Cabeca do Teo (centro e raio na tela), para a gota grande de suor. */
  gota: { x: number; y: number; escala: number; anguloGraus: number };
  /** O toquinho na mao (centro do brilho na tela). */
  brilho: { x: number; y: number; raios: number; raioDentro: number; raioFora: number };
  foco: LinhasFocoStoryboard;
  maca: { desenho: DesenhoStoryboard; corteX: number };
  segurancas: { x: number; y: number; escala: number; opacidade: number }[];
  borracha: { x: number; y: number; escala: number; anguloGraus: number };
  titulo: { texto: string; x: number; y: number; letraPx: number; anguloGraus: number; destaque: string };
};

/** Gota de suor de HQ (lagrima com a ponta para cima), miolo branco e contorno grosso. */
const Gota: React.FC = () => (
  <path
    d="M 0 -60 C 14 -36 26 -18 26 0 A 26 26 0 0 1 -26 0 C -26 -18 -14 -36 0 -60 Z"
    fill={PALETA.branco}
    stroke={PALETA.grafiteEscuro}
    strokeWidth={6}
    strokeLinejoin="round"
  />
);

export const Thumb: React.FC<ThumbProps> = (p) => {
  const d = p.maca.desenho;
  const e = d.escala;
  const b = p.brilho;
  const t = p.titulo;
  const [linha1, linha2] = t.texto.split("\n");
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.papel }}>
      <Freeze frame={p.quadro}>
        <svg width="100%" height="100%" viewBox="0 0 1280 720">
          <defs>
            <clipPath id="thumb-real">
              <rect x={-100} y={-100} width={p.maca.corteX + 100} height={1000} />
            </clipPath>
            <clipPath id="thumb-desenho">
              <rect x={p.maca.corteX} y={-100} width={1000} height={1000} />
            </clipPath>
          </defs>
          {/* fundo: segurancas chegando, mais escuros, e a borracha no canto */}
          {p.segurancas.map((s, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.escala})`} opacity={s.opacidade}>
              <SegurancaParado />
            </g>
          ))}
          <g transform={`translate(${p.borracha.x} ${p.borracha.y}) rotate(${p.borracha.anguloGraus}) scale(${p.borracha.escala})`}>
            <Borracha tamanho={100} etiqueta rotMundoGraus={p.borracha.anguloGraus} />
          </g>
          <LinhasFoco linhas={p.foco} />
          {/* a maca: metade real (esquerda), metade desenho fervendo (direita) */}
          <ellipse cx={d.x} cy={d.y + 118 * e} rx={150 * e} ry={20 * e} fill={PALETA.papelSombra} />
          <g clipPath="url(#thumb-real)">
            <g transform={`translate(${d.x} ${d.y + 112 * e}) scale(${e})`}>
              <MacaForma id="thumb" />
            </g>
          </g>
          <g clipPath="url(#thumb-desenho)">
            <Desenho dados={MACA} desenho={d} />
          </g>
          {/* o brilho magico do toquinho: raios curtos */}
          {Array.from({ length: b.raios }, (_, i) => {
            const a = (i / b.raios) * Math.PI * 2 + 0.2;
            const r1 = b.raioFora * (0.8 + 0.4 * random(`thumb-raio-${i}`));
            return (
              <path
                key={i}
                d={`M ${b.x + Math.cos(a) * b.raioDentro} ${b.y + Math.sin(a) * b.raioDentro} L ${b.x + Math.cos(a) * r1} ${b.y + Math.sin(a) * r1}`}
                stroke={PALETA.magico}
                strokeWidth={14}
                strokeLinecap="round"
              />
            );
          })}
          <Boneco boneco={p.teo} />
          <g transform={`translate(${p.gota.x} ${p.gota.y}) rotate(${p.gota.anguloGraus}) scale(${p.gota.escala})`}>
            <Gota />
          </g>
          {/* titulo: letra grossa branca com contorno, o "?!" no vermelho */}
          <g transform={`translate(${t.x} ${t.y}) rotate(${t.anguloGraus})`}>
            <TextoTraco
              texto={linha1}
              estilo={{
                letraPx: t.letraPx,
                espessura: 4.2,
                cor: "branco",
                contorno: { cor: "grafiteEscuro", espessura: 2.2 },
                sombra: { dx: 10, dy: 10, cor: "grafiteEscuro" },
              }}
            />
            <g transform={`translate(0 ${t.letraPx * 1.45})`}>
              <TextoTraco
                texto={linha2}
                estilo={{
                  letraPx: t.letraPx,
                  espessura: 4.2,
                  cor: "branco",
                  contorno: { cor: "grafiteEscuro", espessura: 2.2 },
                  sombra: { dx: 10, dy: 10, cor: "grafiteEscuro" },
                }}
              />
            </g>
            <g transform={`translate(${larguraTexto(linha2, t.letraPx) / 2 + t.letraPx * 0.6} ${t.letraPx * 1.4}) rotate(8)`}>
              <TextoTraco
                texto={t.destaque}
                estilo={{
                  letraPx: t.letraPx * 1.15,
                  espessura: 4.6,
                  cor: "magico",
                  contorno: { cor: "grafiteEscuro", espessura: 2.2 },
                  sombra: { dx: 10, dy: 10, cor: "grafiteEscuro" },
                }}
              />
            </g>
          </g>
        </svg>
      </Freeze>
    </AbsoluteFill>
  );
};

/** A thumb aprovada no roteiro (posicoes em px de 1280x720). */
export const THUMB_PADRAO: ThumbProps = {
  quadro: 40,
  teo: {
    semente: "teo-thumb",
    x: 300,
    y: 930,
    escala: 1.2,
    poses: [{ em: 0, pose: "ergueLapis" }],
    acompanhamentoSegundos: 0.07,
    idle: { respiracao: { amplitudePx: 0, cicloSegundos: 3.6 }, balanco: { graus: 0, cicloSegundos: 4 } },
    cabelo: {
      atrasoQuadros: 3,
      mola: "solta",
      ganhoRotacao: 1.4,
      susto: { graus: 9, esticar: 0.22, frequencia: 3, amortecimento: 4 },
      quique: { graus: 7, esticar: 0.3 },
    },
    lapisNaMao: { em: 0, comprimento: 10, escala: 2.3, anguloGraus: 0, deslocamento: { x: 0, y: 160 } },
    rosto: {
      trocaSegundos: 0.12,
      piscar: false,
      expressoes: [{ em: 0, olhos: "arregalado", sobrancelhas: "preocupadas", boca: "aberta" }],
      olhar: { inicial: { x: 0.6, y: -0.5 }, cabecaSegue: 0.3, atrasoCabecaSegundos: 0.1, chaves: [] },
    },
  },
  gota: { x: 168, y: 232, escala: 0.85, anguloGraus: 12 },
  brilho: { x: 492, y: 125, raios: 11, raioDentro: 105, raioFora: 160 },
  foco: {
    semente: "thumb-foco",
    em: -1,
    ate: 100,
    centro: { x: 492, y: 125 },
    raioLivrePx: 300,
    variacaoRaio: 0.15,
    quantas: 44,
    larguraPx: [10, 26],
    entradaSegundos: 0.01,
    saidaSegundos: 0.01,
    opacidade: 0.3,
  },
  maca: {
    corteX: 860,
    desenho: {
      semente: "thumb-maca",
      x: 860,
      y: 535,
      escala: 0.95,
      risco: { inicio: -5, duracao: 1, pausaEntreTracos: 0.1 },
      traco: {
        pressao: { espessura: 9, pontas: 0.4, variacao: 0.15 },
        irregularidade: { amplitude: 1.4, ondaPx: 70 },
        segundaPassada: null,
      },
      lapis: null,
      vida: {
        em: -2,
        entradaCorSegundos: 0.2,
        estalo: { intensidade: 1, limite: 0.14, frequencia: 2.6, amortecimento: 5 },
        ferver: { quadrosPorPasso: 3, amplitude: 3, ondaPx: 60 },
      },
    },
  },
  segurancas: [
    { x: 620, y: 760, escala: 0.9, opacidade: 0.75 },
    { x: 1010, y: 730, escala: 0.75, opacidade: 0.55 },
    { x: 1190, y: 770, escala: 0.95, opacidade: 0.75 },
  ],
  borracha: { x: 1110, y: 560, escala: 1.05, anguloGraus: -10 },
  titulo: { texto: "VIROU\nREAL", x: 860, y: 100, letraPx: 112, anguloGraus: -4, destaque: "?!" },
};
