import React from "react";
import { Camera2D } from "../components/camera/Camera2D";
import { Palco, Papel } from "../components/palco/Palco";
import { Vinheta } from "../components/vinheta/Vinheta";
import { CenaVinhetaStoryboard } from "../storyboard";

// Vinheta final: papel creme, titulo escrito a lapis (ver Vinheta.tsx).
export const CenaVinheta: React.FC<{ cena: CenaVinhetaStoryboard }> = ({ cena }) => (
  <Palco>
    <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
      <Papel />
      <Vinheta vinheta={cena.vinheta} />
    </Camera2D>
  </Palco>
);
