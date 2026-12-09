import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { AvancoRapido } from "./animacao/AvancoRapido";
import { Cena } from "./cenas/Cena";
import { InicioCenaSegundos } from "./tempoCena";
import { carregarStoryboard, CenaStoryboard, duracaoCenaFrames, Storyboard } from "./storyboard";

// Composicao de um episodio: monta as cenas de
// public/episodios/<ep>/storyboard.json em sequencia. Cada cena comeca no seu
// tempo (sincronia com a fala). Com `transicao: dissolver`, a cena entra por
// cima da anterior, que fica um pouco mais na tela por baixo.

type Props = {
  /** Pasta do episodio dentro de public/, ex.: "episodios/ep1". */
  pasta: string;
  storyboard: Storyboard | null;
};

// Tamanho, fps e duracao total vem do storyboard.
const calculateMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const storyboard = await carregarStoryboard(props.pasta);
  const total = storyboard.cenas.reduce(
    (soma, cena) => soma + duracaoCenaFrames(cena, storyboard.fps),
    0,
  );
  return {
    props: { ...props, storyboard },
    fps: storyboard.fps,
    width: storyboard.largura,
    height: storyboard.altura,
    durationInFrames: Math.max(1, total),
  };
};

const framesTransicao = (cena: CenaStoryboard | undefined, fps: number) =>
  cena?.transicao ? Math.max(0, Math.round(cena.transicao.segundos * fps)) : 0;

/** Opacidade de entrada da cena (dissolver). */
const Entrada: React.FC<{ quadros: number; children: React.ReactNode }> = ({
  quadros,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacidade =
    quadros > 0
      ? interpolate(frame, [0, quadros], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  return <AbsoluteFill style={{ opacity: opacidade }}>{children}</AbsoluteFill>;
};

export const Episodio: React.FC<Props> = ({ pasta, storyboard }) => {
  if (!storyboard) return null;
  const { fps, cenas } = storyboard;
  let inicioFrames = 0;
  return (
    <AbsoluteFill>
      {storyboard.narracao ? <Audio src={staticFile(`${pasta}/${storyboard.narracao}`)} /> : null}
      {cenas.map((cena, i) => {
        const duracao = duracaoCenaFrames(cena, fps);
        const de = inicioFrames;
        inicioFrames += duracao;
        // a cena fica na tela por baixo enquanto a proxima dissolve por cima
        const extra = framesTransicao(cenas[i + 1], fps);
        return (
          <Sequence key={cena.id} name={cena.id} from={de} durationInFrames={duracao + extra}>
            <InicioCenaSegundos.Provider value={cena.relogioSegundos ?? de / fps}>
              <Entrada quadros={framesTransicao(cena, fps)}>
                <AvancoRapido avanco={cena.avancoRapido} semente={cena.id}>
                  <Cena cena={cena} />
                </AvancoRapido>
              </Entrada>
            </InicioCenaSegundos.Provider>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// Valores abaixo sao placeholders; calculateMetadata substitui pelo storyboard.
export const EpisodioComposition: React.FC<{ id: string; pasta: string }> = ({ id, pasta }) => (
  <Composition
    id={id}
    component={Episodio}
    durationInFrames={1}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ pasta, storyboard: null }}
    calculateMetadata={calculateMetadata}
  />
);
