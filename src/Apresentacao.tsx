import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Composition, Sequence } from "remotion";
import { CenaPagina } from "./cenas/CenaPagina";
import {
  carregarApresentacao,
  duracaoCenaPagina,
  EpisodiosCarregados,
  StoryboardApresentacao,
} from "./storyboardApresentacao";

// Video de apresentacao da serie (16:9, roteiro-apresentacao-16x9.md): monta as
// cenas de public/episodios/apresentacao/storyboard.json em sequencia (corte
// seco). Os clipes 9:16 dentro dele sao as composicoes dos episodios, com o
// storyboard de cada um carregado aqui (calculateMetadata), sem o audio deles.

type Props = {
  pasta: string;
  dados: { apresentacao: StoryboardApresentacao; episodios: EpisodiosCarregados } | null;
};

const calculateMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const dados = await carregarApresentacao(props.pasta);
  const sb = dados.apresentacao;
  const total = sb.cenas.reduce((s, c) => s + duracaoCenaPagina(c, sb.fps), 0);
  return {
    props: { ...props, dados },
    fps: sb.fps,
    width: sb.largura,
    height: sb.altura,
    durationInFrames: Math.max(1, total),
  };
};

export const Apresentacao: React.FC<Props> = ({ dados }) => {
  if (!dados) return null;
  const { apresentacao: sb, episodios } = dados;
  let de = 0;
  return (
    <AbsoluteFill>
      {sb.cenas.map((cena) => {
        const dur = duracaoCenaPagina(cena, sb.fps);
        const inicio = de;
        de += dur;
        return (
          <Sequence key={cena.id} name={cena.id} from={inicio} durationInFrames={dur}>
            <CenaPagina cena={cena} episodios={episodios} pastas={sb.episodios} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// Placeholders; calculateMetadata le o storyboard.
export const ApresentacaoComposition: React.FC = () => (
  <Composition
    id="Apresentacao"
    component={Apresentacao}
    durationInFrames={1}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ pasta: "episodios/apresentacao", dados: null }}
    calculateMetadata={calculateMetadata}
  />
);
