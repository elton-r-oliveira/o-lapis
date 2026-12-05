import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import { Beco } from "../components/cenarios/Beco";
import { Perseguidor } from "../components/personagens/Perseguidor";
import { Palco, Papel } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaBecoStoryboard } from "../storyboard";
import { alvoDoTeo } from "./alvoCamera";

// Beco (ep. 2, cena 5). Camadas: papel -> beco (parede de tijolos, parede do
// fundo, chao) -> perseguidores (do fundo para a frente, pela faixa do chao)
// -> Teo -> tela escura no corte final (fora da camera, cobre o quadro).
export const CenaBeco: React.FC<{ cena: CenaBecoStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const perseguidores = [...(cena.perseguidores ?? [])].sort(
    (a, b) => a.y - b.y,
  );
  const atras = perseguidores.filter((p) => p.y <= cena.teo.y);
  const frente = perseguidores.filter((p) => p.y > cena.teo.y);
  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
        alvo={alvoDoTeo(cena.teo, cena.perseguidores)}
      >
        <Papel />
        <Beco beco={cena.beco} />
        {atras.map((p, k) => (
          <Perseguidor key={`a${k}`} perseguidor={p} />
        ))}
        <Boneco boneco={cena.teo} />
        {frente.map((p, k) => (
          <Perseguidor key={`f${k}`} perseguidor={p} />
        ))}
      </Camera2D>
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect
          x={0}
          y={0}
          width={LARGURA_PALCO}
          height={ALTURA_PALCO}
          fill={PALETA.grafiteEscuro}
        />
      ) : null}
    </Palco>
  );
};
