import React from "react";
import { Composition, Folder } from "remotion";
import { EpisodioComposition } from "./Episodio";
import { FichaPoses, FichaRosto } from "./laboratorio/Fichas";
import { TESTE_BONECO_PADRAO, TesteBoneco } from "./laboratorio/TesteBoneco";
import { TESTE_CABELO_PADRAO } from "./laboratorio/TesteCabelo";
import { TESTE_TRACO_PADRAO, TesteTraco } from "./laboratorio/TesteTraco";
import { TESTE_MESA_PADRAO, TesteMesa } from "./laboratorio/TesteMesa";
import { ComparaFontesVinheta } from "./laboratorio/ComparaFontesVinheta";
import { TESTE_CORRIDA_PADRAO, TesteCorrida } from "./laboratorio/TesteCorrida";
import {
  metadataTesteVinheta,
  TESTE_VINHETA_PADRAO,
  TesteVinheta,
} from "./laboratorio/TesteVinheta";

// Episodios registrados: cada um le public/<pasta>/storyboard.json.
// Entra aqui quando o storyboard do episodio existir.
const EPISODIOS: { id: string; pasta: string }[] = [
  { id: "Ep1", pasta: "episodios/ep1" },
  { id: "Ep2", pasta: "episodios/ep2" },
  { id: "Ep3", pasta: "episodios/ep3" },
];

const FORMATO = { fps: 30, width: 1080, height: 1920 } as const;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODIOS.map((ep) => (
        <EpisodioComposition key={ep.id} id={ep.id} pasta={ep.pasta} />
      ))}
      <Folder name="laboratorio">
        <Composition
          id="FichaRosto"
          component={FichaRosto}
          durationInFrames={1}
          {...FORMATO}
        />
        <Composition
          id="FichaPoses"
          component={FichaPoses}
          durationInFrames={1}
          {...FORMATO}
        />
        <Composition
          id="TesteBoneco"
          component={TesteBoneco}
          durationInFrames={13 * 30}
          {...FORMATO}
          defaultProps={TESTE_BONECO_PADRAO}
        />
        <Composition
          id="TesteCabelo"
          component={TesteBoneco}
          durationInFrames={10 * 30}
          {...FORMATO}
          defaultProps={TESTE_CABELO_PADRAO}
        />
        <Composition
          id="TesteTraco"
          component={TesteTraco}
          durationInFrames={Math.round(10.5 * 30)}
          {...FORMATO}
          defaultProps={TESTE_TRACO_PADRAO}
        />
        <Composition
          id="TesteMesa"
          component={TesteMesa}
          durationInFrames={10 * 30}
          {...FORMATO}
          defaultProps={TESTE_MESA_PADRAO}
        />
        <Composition
          id="TesteCorrida"
          component={TesteCorrida}
          durationInFrames={12 * 30}
          {...FORMATO}
          defaultProps={TESTE_CORRIDA_PADRAO}
        />
        <Composition
          id="TesteVinheta"
          component={TesteVinheta}
          durationInFrames={4 * 30}
          {...FORMATO}
          defaultProps={TESTE_VINHETA_PADRAO}
          calculateMetadata={metadataTesteVinheta}
        />
        <Composition
          id="ComparaFontesVinheta"
          component={ComparaFontesVinheta}
          durationInFrames={4 * 30}
          {...FORMATO}
          defaultProps={TESTE_VINHETA_PADRAO}
          calculateMetadata={metadataTesteVinheta}
        />
      </Folder>
    </>
  );
};
