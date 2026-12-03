import React from "react";
import { CalculateMetadataFunction, Composition, Series } from "remotion";
import { Cena } from "./cenas/Cena";
import { InicioCenaSegundos } from "./tempoCena";
import { carregarStoryboard, duracaoCenaFrames, Storyboard } from "./storyboard";

// Composicao principal: monta as cenas de public/storyboard.json em sequencia.
// Trocas de cena sao cortes secos (Series sem transicao).

type Props = {
  storyboard: Storyboard | null;
};

// Tamanho, fps e duracao total vem do storyboard.
const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const storyboard = await carregarStoryboard();
  const total = storyboard.cenas.reduce(
    (soma, cena) => soma + duracaoCenaFrames(cena, storyboard.fps),
    0,
  );
  return {
    props: { storyboard },
    fps: storyboard.fps,
    width: storyboard.largura,
    height: storyboard.altura,
    durationInFrames: Math.max(1, total),
  };
};

export const Canal327: React.FC<Props> = ({ storyboard }) => {
  if (!storyboard) return null;
  let inicioFrames = 0;
  return (
    <Series>
      {storyboard.cenas.map((cena) => {
        const duracao = duracaoCenaFrames(cena, storyboard.fps);
        const inicio = inicioFrames / storyboard.fps;
        inicioFrames += duracao;
        return (
          <Series.Sequence key={cena.id} name={cena.id} durationInFrames={duracao}>
            <InicioCenaSegundos.Provider value={inicio}>
              <Cena cena={cena} />
            </InicioCenaSegundos.Provider>
          </Series.Sequence>
        );
      })}
    </Series>
  );
};

// Valores abaixo sao so placeholders; calculateMetadata substitui pelo storyboard.
export const Canal327Composition: React.FC = () => (
  <Composition
    id="Canal327"
    component={Canal327}
    durationInFrames={1}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ storyboard: null }}
    calculateMetadata={calculateMetadata}
  />
);
