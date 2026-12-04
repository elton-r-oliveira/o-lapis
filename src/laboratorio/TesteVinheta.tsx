import React from "react";
import { CalculateMetadataFunction } from "remotion";
import { CenaVinheta } from "../cenas/CenaVinheta";
import { carregarStoryboard, CenaVinhetaStoryboard } from "../storyboard";

// Laboratorio: a vinheta final do episodio, sozinha. Le a MESMA cena do
// storyboard (cenario "vinheta"), mesmo desligada no episodio. `comTeo` liga e
// desliga o Teo; o nome do canal fica em src/estilo/canal.ts.

export type TesteVinhetaProps = {
  pasta: string;
  comTeo: boolean;
  cena: CenaVinhetaStoryboard | null;
};

export const TESTE_VINHETA_PADRAO: TesteVinhetaProps = {
  pasta: "episodios/ep1",
  comTeo: true,
  cena: null,
};

export const metadataTesteVinheta: CalculateMetadataFunction<TesteVinhetaProps> = async ({ props }) => {
  const sb = await carregarStoryboard(props.pasta, true);
  const cena = sb.cenas.find((c): c is CenaVinhetaStoryboard => c.cenario === "vinheta");
  if (!cena) throw new Error(`TesteVinheta: ${props.pasta} nao tem cena "vinheta"`);
  return {
    props: { ...props, cena },
    durationInFrames: Math.max(1, Math.round(cena.duracaoSegundos * sb.fps)),
  };
};

export const TesteVinheta: React.FC<TesteVinhetaProps> = ({ cena, comTeo }) =>
  cena ? (
    <CenaVinheta
      cena={{ ...cena, vinheta: { ...cena.vinheta, mostrarTeo: comTeo } }}
    />
  ) : null;
