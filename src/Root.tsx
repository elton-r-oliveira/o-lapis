import React from "react";
import { Composition, Folder } from "remotion";
import { EpisodioComposition } from "./Episodio";
import { TestePortal } from "./laboratorio/TestePortal";
import { TestePerseguicao } from "./laboratorio/TestePerseguicao";
import {
  TESTE_CAMARA_CONTROLE_PADRAO,
  TesteCamaraControle,
} from "./laboratorio/TesteCamaraControle";
import {
  TESTE_CIENTISTA_COSTAS_PADRAO,
  TESTE_CIENTISTA_PADRAO,
  TesteCientista,
  TesteCientistaCostas,
} from "./laboratorio/TesteCientista";
import { TESTE_MARTELO_PADRAO, TesteMartelo } from "./laboratorio/TesteMartelo";
import {
  TESTE_MARTELO_UMA_MAO_PADRAO,
  TesteMarteloUmaMao,
} from "./laboratorio/TesteMarteloUmaMao";
import { TESTE_LABORATORIO_PADRAO, TesteLaboratorio } from "./laboratorio/TesteLaboratorio";
import { FichaPoses, FichaRosto } from "./laboratorio/Fichas";
import { TESTE_BONECO_PADRAO, TesteBoneco } from "./laboratorio/TesteBoneco";
import { TESTE_CABELO_PADRAO } from "./laboratorio/TesteCabelo";
import { TESTE_TRACO_PADRAO, TesteTraco } from "./laboratorio/TesteTraco";
import { TESTE_MESA_PADRAO, TesteMesa } from "./laboratorio/TesteMesa";
import { ComparaFontesVinheta } from "./laboratorio/ComparaFontesVinheta";
import { TESTE_CORRIDA_PADRAO, TesteCorrida } from "./laboratorio/TesteCorrida";
import {
  TESTE_SALAS_OLIVA_PADRAO,
  TesteSalasOliva,
} from "./laboratorio/TesteSalasOliva";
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
  { id: "Ep4", pasta: "episodios/ep4" },
  { id: "Ep5", pasta: "episodios/ep5" },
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
          id="TesteLaboratorio"
          component={TesteLaboratorio}
          durationInFrames={16 * 30}
          {...FORMATO}
          defaultProps={TESTE_LABORATORIO_PADRAO}
        />
        <Composition
          id="TesteCamaraControle"
          component={TesteCamaraControle}
          durationInFrames={2 * 30}
          {...FORMATO}
          defaultProps={TESTE_CAMARA_CONTROLE_PADRAO}
        />
        <TestePortal />
        <TestePerseguicao />
        <Composition
          id="TesteCientista"
          component={TesteCientista}
          durationInFrames={11 * 30}
          {...FORMATO}
          defaultProps={TESTE_CIENTISTA_PADRAO}
        />
        <Composition
          id="TesteCientistaCostas"
          component={TesteCientistaCostas}
          durationInFrames={6 * 30}
          {...FORMATO}
          defaultProps={TESTE_CIENTISTA_COSTAS_PADRAO}
        />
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
        <Composition
          id="TesteSalasOliva"
          component={TesteSalasOliva}
          durationInFrames={12 * 30}
          {...FORMATO}
          defaultProps={TESTE_SALAS_OLIVA_PADRAO}
        />
        <Composition
          id="TesteMartelo"
          component={TesteMartelo}
          durationInFrames={10 * 30}
          {...FORMATO}
          defaultProps={TESTE_MARTELO_PADRAO}
        />
        <Composition
          id="TesteMarteloUmaMao"
          component={TesteMarteloUmaMao}
          durationInFrames={10 * 30}
          {...FORMATO}
          defaultProps={TESTE_MARTELO_UMA_MAO_PADRAO}
        />
      </Folder>
    </>
  );
};
