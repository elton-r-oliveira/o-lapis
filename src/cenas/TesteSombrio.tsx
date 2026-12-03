import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraFixa } from "../components/camera/CameraFixa";
import { Sala } from "../components/cenarios/Sala";
import { TELA_TV } from "../components/cenarios/TVTubo";
import { PALETA } from "../components/paleta";
import { AnimacaoMascote } from "../components/personagens/MascoteAnimado";
import {
  ALTURA_ASSENTO_EM_PE,
  ALTURA_MASCOTE,
  ExpressaoMascote,
  PoseMascote,
} from "../components/personagens/MascoteCoelho";
import {
  ALTURA_SILHUETA,
  SilhuetaCrianca,
} from "../components/personagens/SilhuetaCrianca";
import { MascoteNaTela } from "../components/tela/MascoteNaTela";
import { Vec3 } from "../storyboard";

// Composicao de TESTE (temporaria): `sombrio` do mascote sentado na tela da TV
// indo de 0 (frame 0) a 1 (ultimo frame), com a SilhuetaCrianca ao lado.
// Valores fixos aceitaveis aqui (nao e cena de historia; nao le storyboard).
// Props de inspecao: --props='{"sombrio":0.5,"quadro":"close"}'.

/** Mesmo assento do TesteMascoteAnimado sentado (fracao da altura da tela). */
const SENTADO_ASSENTO_TELA = 0.12;
const OCUPACAO_ALTURA = 0.88; // igual a MascoteNaTela
const MARGEM_BASE = 0.04; // igual a MascoteNaTela
/** Centro da cabeca acima do assento, em unidades do mascote (aprox., so para mirar a camera). */
const CABECA_ACIMA_ASSENTO = 2.05 + 0.58 * 0.96 - ALTURA_ASSENTO_EM_PE;

const ESCALA_MASCOTE = (TELA_TV.altura * OCUPACAO_ALTURA) / ALTURA_MASCOTE;
const ASSENTO_Y =
  -TELA_TV.altura / 2 +
  TELA_TV.altura * MARGEM_BASE +
  TELA_TV.altura * SENTADO_ASSENTO_TELA;
const CABECA_MUNDO: Vec3 = [
  TELA_TV.x,
  TELA_TV.y + ASSENTO_Y + CABECA_ACIMA_ASSENTO * ESCALA_MASCOTE,
  TELA_TV.zConteudo,
];

/** Silhueta: altura na tela (fracao da altura da tela) e posicao x. */
const SILHUETA_ALTURA_TELA = 0.42;
const SILHUETA_X = 0.68;

const QUADROS = {
  /** TV inteira (mesmo enquadramento do TesteMascoteAnimado). */
  geral: { posicao: [0, 0.25, 5.5] as Vec3, alvo: [0, 0.25, 0] as Vec3, fov: 44 },
  /** Cabeca com ~300 px de altura. */
  tv: {
    posicao: [0, 0.3, 3.5] as Vec3,
    alvo: [0, 0.3, 0] as Vec3,
    fov: 44,
  },
  /** Close do rosto. */
  close: {
    posicao: [CABECA_MUNDO[0], CABECA_MUNDO[1], CABECA_MUNDO[2] + 1.5] as Vec3,
    alvo: CABECA_MUNDO,
    fov: 30,
  },
  /** Silhueta da crianca de perto. */
  silhueta: {
    posicao: [SILHUETA_X, TELA_TV.y + ASSENTO_Y + 0.3, TELA_TV.zConteudo + 1.6] as Vec3,
    alvo: [SILHUETA_X, TELA_TV.y + ASSENTO_Y + 0.3, TELA_TV.zConteudo] as Vec3,
    fov: 30,
  },
} as const;

const IDLE: AnimacaoMascote = {
  respiracao: { amplitude: 0.04, cicloSegundos: 2 },
  balanco: { anguloGraus: 3, cicloSegundos: 3 },
};
const PARADO: AnimacaoMascote = {
  respiracao: { amplitude: 0, cicloSegundos: 0 },
  balanco: { anguloGraus: 0, cicloSegundos: 0 },
};

export type TesteSombrioProps = {
  /** Fixa o sombrio (ausente = 0 -> 1 ao longo do video). */
  sombrio?: number;
  quadro?: keyof typeof QUADROS;
  expressao?: ExpressaoMascote;
  inclinacaoCabeca?: number;
  /** false = mascote sem respiracao/balanco (comparar frames vizinhos). */
  idle?: boolean;
  /** Pose do mascote (padrao "sentado"; "empe" para conferir a outra pose). */
  pose?: PoseMascote;
};

export const TesteSombrio: React.FC<TesteSombrioProps> = ({
  sombrio: sombrioFixo,
  quadro = "geral",
  expressao = "neutra",
  inclinacaoCabeca = 0,
  idle = true,
  pose = "sentado",
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const sombrio = sombrioFixo ?? frame / Math.max(1, durationInFrames - 1);
  const cam = QUADROS[quadro];
  const escalaSilhueta = (TELA_TV.altura * SILHUETA_ALTURA_TELA) / ALTURA_SILHUETA;
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: cam.fov, position: cam.posicao }}
      >
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraFixa posicao={cam.posicao} alvo={cam.alvo} fov={cam.fov} />
        <Sala
          conteudoTela={
            <>
              <mesh>
                <planeGeometry args={[TELA_TV.largura, TELA_TV.altura]} />
                <meshBasicMaterial
                  color={PALETA.azulMarinhoClaro}
                  toneMapped={false}
                />
              </mesh>
              <MascoteNaTela
                alturaTela={TELA_TV.altura}
                expressao={expressao}
                inclinacaoCabeca={inclinacaoCabeca}
                animacao={idle ? IDLE : PARADO}
                pose={pose}
                deslocamento={
                  pose === "sentado"
                    ? [0, TELA_TV.altura * SENTADO_ASSENTO_TELA]
                    : [0, 0]
                }
                sombrio={sombrio}
              />
              <SilhuetaCrianca
                position={[SILHUETA_X, ASSENTO_Y, 0.004]}
                escala={escalaSilhueta}
                ladoFio="esquerda"
              />
            </>
          }
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
