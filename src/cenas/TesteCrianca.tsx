import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraAproximacao } from "../components/camera/CameraAproximacao";
import { PALETA } from "../components/paleta";
import {
  AcaoCrianca,
  Crianca,
  ExpressaoCrianca,
} from "../components/personagens/Crianca";
import { Vec3 } from "../storyboard";

// Composicao de TESTE (temporaria) da crianca vista de costas. Tempos fixos
// aceitaveis aqui: nao e cena de historia, nao le storyboard/timestamps.

const CAMERA_DE: Vec3 = [0.2, 1.35, 4.4];
const CAMERA_PARA: Vec3 = [-0.2, 1.3, 4.1];
const CAMERA_ALVO: Vec3 = [0, 0.68, 0];
const GIRO_MAX = (30 * Math.PI) / 180;

// Props opcionais so para inspecao (ex.: --props='{"expressao":"sonolenta","giro":0}').
export type TesteCriancaProps = {
  expressao?: ExpressaoCrianca;
  acao?: AcaoCrianca;
  progresso?: number;
  giro?: number;
};

export const TesteCrianca: React.FC<TesteCriancaProps> = ({
  expressao = "atenta",
  acao = "parada",
  progresso,
  giro: giroFixo,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames - 1);
  // vai de -30 a +30 graus ao longo da composicao
  const giro = giroFixo ?? -GIRO_MAX * Math.cos(t * Math.PI);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 35, position: CAMERA_DE }}>
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraAproximacao
          de={CAMERA_DE}
          para={CAMERA_PARA}
          alvo={CAMERA_ALVO}
          duracaoFrames={durationInFrames}
        />
        <Crianca
          expressao={expressao}
          acao={acao}
          progresso={progresso ?? t}
          rotation={[0, giro, 0]}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
