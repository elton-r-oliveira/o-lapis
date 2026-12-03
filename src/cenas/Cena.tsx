import React from "react";
import { CenaStoryboard } from "../storyboard";
import { CenaSala } from "./CenaSala";
import { CenaTV } from "./CenaTV";

// Escolhe o componente de cena pelo campo `cenario` do storyboard.
export const Cena: React.FC<{ cena: CenaStoryboard }> = ({ cena }) => {
  switch (cena.cenario) {
    case "tv-tubo":
      return <CenaTV cena={cena} />;
    case "sala":
      return <CenaSala cena={cena} />;
  }
};
