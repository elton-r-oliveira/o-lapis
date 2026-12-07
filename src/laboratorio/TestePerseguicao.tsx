import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { Episodio } from "../Episodio";
import { carregarStoryboard, duracaoCenaFrames, Storyboard } from "../storyboard";

// Teste da PERSEGUICAO do fim do Ep4 (cameras de vigilancia + o armario):
// le o storyboard do Ep4 e monta so as cenas da perseguicao (CAM 04, CAM 07,
// CAM 12 e por dentro do armario), sem a narracao. Mexer nos numeros direto em
// public/episodios/ep4/storyboard.json: este teste e o episodio leem o mesmo.

const PASTA = "episodios/ep4";
const CENAS = ["cam-corredor-1", "cam-corredor-2", "cam-armarios", "armario"];

type Props = { pasta: string; storyboard: Storyboard | null };

const metadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const sb = await carregarStoryboard(props.pasta);
  const storyboard: Storyboard = {
    ...sb,
    narracao: undefined,
    cenas: sb.cenas.filter((c) => CENAS.includes(c.id)),
  };
  const total = storyboard.cenas.reduce((s, c) => s + duracaoCenaFrames(c, storyboard.fps), 0);
  return {
    props: { ...props, storyboard },
    fps: storyboard.fps,
    width: storyboard.largura,
    height: storyboard.altura,
    durationInFrames: Math.max(1, total),
  };
};

export const TestePerseguicao: React.FC = () => (
  <Composition
    id="TestePerseguicao"
    component={Episodio}
    durationInFrames={1}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ pasta: PASTA, storyboard: null }}
    calculateMetadata={metadata}
  />
);
