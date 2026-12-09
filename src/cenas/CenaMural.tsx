import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import { Camera2D } from "../components/camera/Camera2D";
import { Mural } from "../components/cenarios/Mural";
import { Palco } from "../components/palco/Palco";
import { CenaMuralStoryboard } from "../storyboard";
import { maosDoTeo } from "./maosDoTeo";

// O mural de experimentos (ep. 6, cena 3): a parede parada (ver Mural) e o
// Teo na frente dela, com o toco numa mao e a borracha na outra. So a camera
// e o Teo mudam com o quadro.

export const CenaMural: React.FC<{ cena: CenaMuralStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { borrachaNaMao, naMaoEsquerda } = maosDoTeo(cena, cena.teo, t);
  return (
    <Palco>
      <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
        <Mural mural={cena.mural} />
        <Boneco boneco={cena.teo} desenhoNaMao={naMaoEsquerda} objetoNaMaoD={borrachaNaMao} />
      </Camera2D>
    </Palco>
  );
};
