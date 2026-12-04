import React from "react";
import { Camera2D } from "../components/camera/Camera2D";
import { Palco, Papel } from "../components/palco/Palco";
import { CenaPapelStoryboard } from "../storyboard";

// Papel liso, so com camera. Base para as primeiras cenas.
export const CenaPapel: React.FC<{ cena: CenaPapelStoryboard }> = ({ cena }) => (
  <Palco>
    <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
      <Papel />
    </Camera2D>
  </Palco>
);
