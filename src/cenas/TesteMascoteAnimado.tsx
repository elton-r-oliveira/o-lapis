import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraFixa } from "../components/camera/CameraFixa";
import { Sala } from "../components/cenarios/Sala";
import { TELA_TV } from "../components/cenarios/TVTubo";
import { PALETA } from "../components/paleta";
import { AnimacaoMascote } from "../components/personagens/MascoteAnimado";
import {
  ExpressaoMascote,
  PoseMascote,
} from "../components/personagens/MascoteCoelho";
import { MascoteNaTela } from "../components/tela/MascoteNaTela";
import { Vec3 } from "../storyboard";

// Composicao de TESTE (temporaria): confere as animacoes de espera do mascote
// na tela da TV. Valores fixos aceitaveis aqui (nao e cena de historia); sao
// o conjunto "aceno" e o da cena "mascote-na-tv"; a/b/c sao os gestos das
// cenas novas. Com pose "sentado" o assento sobe SENTADO_ASSENTO_TELA da base
// da tela (so para o teste; na cena quem decide e o storyboard/cenario).

/** Fracao da altura da tela entre a base padrao e o assento (teste sentado). */
const SENTADO_ASSENTO_TELA = 0.12;

const CAMERA_POSICAO: Vec3 = [0, 0.25, 5.5];
const CAMERA_ALVO: Vec3 = [0, 0.25, 0];
const CAMERA_FOV = 44;

const IDLE: Pick<AnimacaoMascote, "respiracao" | "balanco"> = {
  respiracao: { amplitude: 0.04, cicloSegundos: 2 },
  balanco: { anguloGraus: 3, cicloSegundos: 3 },
};

// Conjuntos de inspecao (--props='{"conjunto":"a"}').
const CONJUNTOS = {
  // cena atual "mascote-na-tv"
  aceno: {
    ...IDLE,
    aceno: {
      inicioSegundos: 1,
      fimSegundos: 3,
      balancos: 2,
      subidaSegundos: 0.35,
      amplitudeGraus: 18,
    },
  },
  a: {
    ...IDLE,
    gestos: [
      { tipo: "palmas", inicioSegundos: 0.3, duracaoSegundos: 0.8, vezes: 2 },
      { tipo: "pulinho", inicioSegundos: 1.3, duracaoSegundos: 0.7, altura: 0.2 },
      { tipo: "inclinarCorpo", inicioSegundos: 2.2, duracaoSegundos: 0.9, anguloGraus: 12 },
    ],
  },
  b: {
    ...IDLE,
    gestos: [
      { tipo: "maosNosOlhos", inicioSegundos: 0, subidaSegundos: 0.4, fimSegundos: null, descidaSegundos: 0 },
    ],
  },
  c: {
    ...IDLE,
    gestos: [
      { tipo: "maosNosOlhos", inicioSegundos: 0, subidaSegundos: 0, fimSegundos: 0, descidaSegundos: 0.5 },
      { tipo: "inclinarCabeca", inicioSegundos: 0.8, duracaoSegundos: 0.5, valor: 0.15 },
    ],
  },
} satisfies Record<string, AnimacaoMascote>;

export type TesteMascoteAnimadoProps = {
  conjunto?: keyof typeof CONJUNTOS;
  expressao?: ExpressaoMascote;
  /** Pulinho do conjunto "a" com outra altura (teste de enquadramento). */
  alturaPulo?: number;
  /** Pose do mascote (--props='{"pose":"sentado"}'). */
  pose?: PoseMascote;
};

export const TesteMascoteAnimado: React.FC<TesteMascoteAnimadoProps> = ({
  conjunto = "aceno",
  expressao = "neutra",
  alturaPulo,
  pose = "empe",
}) => {
  const { width, height } = useVideoConfig();
  const base: AnimacaoMascote = CONJUNTOS[conjunto];
  const animacao: AnimacaoMascote =
    alturaPulo === undefined
      ? base
      : {
          ...base,
          gestos: base.gestos?.map((g) =>
            g.tipo === "pulinho" ? { ...g, altura: alturaPulo } : g,
          ),
        };
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: CAMERA_FOV, position: CAMERA_POSICAO }}
      >
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraFixa
          posicao={CAMERA_POSICAO}
          alvo={CAMERA_ALVO}
          fov={CAMERA_FOV}
        />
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
                inclinacaoCabeca={0}
                animacao={animacao}
                pose={pose}
                deslocamento={
                  pose === "sentado"
                    ? [0, TELA_TV.altura * SENTADO_ASSENTO_TELA]
                    : [0, 0]
                }
              />
            </>
          }
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
