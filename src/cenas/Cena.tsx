import React from "react";
import { CenaStoryboard } from "../storyboard";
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
  }
};
