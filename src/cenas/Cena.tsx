import React from "react";
import { CenaPapelStoryboard, CenaStoryboard } from "../storyboard";
import { CenaBeco } from "./CenaBeco";
import { CenaPapel } from "./CenaPapel";
import { CenaQuarto } from "./CenaQuarto";
import { CenaRua } from "./CenaRua";
import { CenaSalas } from "./CenaSalas";
import { CenaPortal } from "./CenaPortal";
import { CenaVinheta } from "./CenaVinheta";
import { CenaLaboratorio } from "./CenaLaboratorio";
import { CenaVigilancia } from "./CenaVigilancia";
import { CenaArmario } from "./CenaArmario";
import { CenaMural } from "./CenaMural";
import { CenaCerco } from "./CenaCerco";
import { CenaRuaNoite } from "./CenaRuaNoite";
import { AbsoluteFill } from "remotion";
import { CamadaHQ } from "../components/efeitos/CamadaHQ";
import type { BonecoStoryboard } from "../components/boneco/Boneco";
import type { PerseguidorStoryboard } from "../components/personagens/Perseguidor";

// Escolhe o componente de cena pelo campo `cenario` do storyboard e, se a cena
// tiver `hq`, desenha a camada de HQ por cima (fora da camera).
export const Cena: React.FC<{ cena: CenaStoryboard }> = ({ cena }) => {
  if (!cena.hq) return <CenaSo cena={cena} />;
  const comAtores = cena as {
    teo?: Omit<BonecoStoryboard, "x" | "y" | "escala"> | null;
    perseguidores?: Omit<PerseguidorStoryboard, "x" | "y" | "escala">[];
  };
  return (
    <AbsoluteFill>
      <CenaSo cena={cena} />
      <CamadaHQ hq={cena.hq} teo={comAtores.teo ?? null} perseguidores={comAtores.perseguidores} />
    </AbsoluteFill>
  );
};

const CenaSo: React.FC<{ cena: CenaStoryboard }> = ({ cena }) => {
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
    case "salas":
      return <CenaSalas cena={cena} />;
    case "portal":
      return <CenaPortal cena={cena} />;
    case "laboratorio":
      return <CenaLaboratorio cena={cena} />;
    case "vigilancia":
      return <CenaVigilancia cena={cena} />;
    case "armario":
      return <CenaArmario cena={cena} />;
    case "mural":
      return <CenaMural cena={cena} />;
    case "cerco":
      return <CenaCerco cena={cena} />;
    case "ruaNoite":
      return <CenaRuaNoite cena={cena} />;

    default:
      // cenario ainda nao implementado (episodio em producao): papel liso
      return <CenaPapel cena={cena as unknown as CenaPapelStoryboard} />;
  }
};
