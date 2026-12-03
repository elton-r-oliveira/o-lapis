import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ASSENTO_CRIANCA, CAMERA_SALA, Sala } from "../components/cenarios/Sala";
import { PALETA } from "../components/paleta";
import { Crianca } from "../components/personagens/Crianca";

// Composicao de TESTE (temporaria): confere o enquadramento da Sala com a
// camera fixa CAMERA_SALA e a Crianca em ASSENTO_CRIANCA.

const OlharPara: React.FC<{ alvo: [number, number, number] }> = ({ alvo }) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.lookAt(alvo[0], alvo[1], alvo[2]);
    camera.updateProjectionMatrix();
  }, [camera, alvo]);
  return null;
};

export const TesteSala: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: CAMERA_SALA.fov, position: CAMERA_SALA.posicao }}
      >
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <OlharPara alvo={CAMERA_SALA.alvo} />
        <Sala />
        <Crianca position={ASSENTO_CRIANCA} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
