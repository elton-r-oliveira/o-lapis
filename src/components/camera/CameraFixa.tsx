import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { PerspectiveCamera } from "three";
import { Vec3 } from "../../storyboard";

// Camera parada numa posicao, olhando para o alvo.
// Atencao: a regra 7 do CLAUDE.md pede camera sempre em movimento; esta camera
// existe para cenas em que o usuario pediu explicitamente camera parada.
export const CameraFixa: React.FC<{ posicao: Vec3; alvo: Vec3; fov: number }> = ({
  posicao,
  alvo,
  fov,
}) => {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    if (camera instanceof PerspectiveCamera) camera.fov = fov;
    camera.position.set(posicao[0], posicao[1], posicao[2]);
    camera.lookAt(alvo[0], alvo[1], alvo[2]);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, posicao, alvo, fov]);

  return null;
};
