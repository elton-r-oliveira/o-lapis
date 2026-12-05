import React from "react";
import { CenaPapelStoryboard, CenaStoryboard } from "../storyboard";
import { CenaBeco } from "./CenaBeco";
import { CenaPapel } from "./CenaPapel";
import { CenaQuarto } from "./CenaQuarto";
import { CenaRua } from "./CenaRua";
import { CenaVinheta } from "./CenaVinheta";

// Escolhe o componente de cena pelo campo `cenario` do storyboard.
export const Cena: React.FC<{ cena: CenaStoryboard }> = ({ cena }) => {
  switch (cena.cenario) {
    case "papel":
      return <CenaPapel cena={cena} />;
    case "rua":
      return <CenaRua cena={cena} />;
    case "quarto":
      return <CenaQuarto cena={cena} />;
    case "vinheta":
      return <CenaVinheta cena={cena} />;
    case "beco":
      return <CenaBeco cena={cena} />;
    default:
      // cenario ainda nao implementado (episodio em producao): papel liso
      return <CenaPapel cena={cena as unknown as CenaPapelStoryboard} />;
  }
};
