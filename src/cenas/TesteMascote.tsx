import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraAproximacao } from "../components/camera/CameraAproximacao";
import { PALETA } from "../components/paleta";
import {
  ALTURA_ASSENTO_EM_PE,
  ExpressaoMascote,
  MascoteCoelho,
  PoseMascote,
} from "../components/personagens/MascoteCoelho";
import { Vec3 } from "../storyboard";

// Composicao de TESTE (turnaround do mascote). Tempos fixos aceitaveis aqui:
// nao e cena de historia, nao le storyboard/timestamps.

const CAMERA_DE: Vec3 = [0.35, 2.0, 8.6];
const CAMERA_PARA: Vec3 = [-0.35, 1.9, 8.1];
const CAMERA_ALVO: Vec3 = [0, 1.75, 0];

const EXPRESSOES: ExpressaoMascote[] = ["neutra", "sorrindo", "encarando"];
const SEGUNDOS_POR_EXPRESSAO = 1.6;
const SEGUNDOS_POR_CICLO_INCLINACAO = 2.5;
/** Sentado: giro em Y de vai-e-vem (+-GIRO_SENTADO_GRAUS), um ciclo por video. */
const GIRO_SENTADO_GRAUS = 40;

// Props opcionais so para inspecao (ex.: --props='{"expressao":"sorrindo","giro":0}').
export type TesteMascoteProps = {
  expressao?: ExpressaoMascote;
  giro?: number;
  /** "sentado": turnaround de +-40 graus; assento na altura do quadril em pe (mesmo enquadramento). */
  pose?: PoseMascote;
};

export const TesteMascote: React.FC<TesteMascoteProps> = ({
  expressao: expressaoFixa,
  giro: giroFixo,
  pose = "empe",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  const sentado = pose === "sentado";
  const giro =
    giroFixo ??
    (sentado
      ? ((GIRO_SENTADO_GRAUS * Math.PI) / 180) *
        Math.sin((2 * Math.PI * frame) / durationInFrames)
      : interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]));
  const indice = Math.min(
    EXPRESSOES.length - 1,
    Math.floor(frame / (SEGUNDOS_POR_EXPRESSAO * fps)),
  );
  const inclinacao =
    (1 - Math.cos((2 * Math.PI * frame) / (SEGUNDOS_POR_CICLO_INCLINACAO * fps))) / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 40, position: CAMERA_DE }}>
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraAproximacao
          de={CAMERA_DE}
          para={CAMERA_PARA}
          alvo={CAMERA_ALVO}
          duracaoFrames={durationInFrames}
        />
        <MascoteCoelho
          expressao={expressaoFixa ?? EXPRESSOES[indice]}
          inclinacaoCabeca={inclinacao}
          rotation={[0, giro, 0]}
          pose={pose}
          position={[0, sentado ? ALTURA_ASSENTO_EM_PE : 0, 0]}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
