import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ALTURA_PALCO, Camera2D, LARGURA_PALCO } from "../components/camera/Camera2D";
import { InteriorArmario } from "../components/cenarios/InteriorArmario";
import { Palco } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaArmarioStoryboard } from "../storyboard";

// Por dentro do armario (ep. 4, fim da perseguicao): camera normal (sem a
// camera de vigilancia), o Teo escondido no escuro, as frestas de luz e as
// sombras dos segurancas passando. Ver InteriorArmario.

export const CenaArmario: React.FC<{ cena: CenaArmarioStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <Palco>
      <rect x={0} y={0} width={LARGURA_PALCO} height={ALTURA_PALCO} fill={PALETA.grafiteEscuro} />
      <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
        <InteriorArmario armario={cena.armario} id={cena.id} />
      </Camera2D>
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect x={0} y={0} width={LARGURA_PALCO} height={ALTURA_PALCO} fill={PALETA.grafiteEscuro} />
      ) : null}
    </Palco>
  );
};
