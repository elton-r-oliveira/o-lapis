import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraFixa } from "../components/camera/CameraFixa";
import { Sala } from "../components/cenarios/Sala";
import { TELA_TV } from "../components/cenarios/TVTubo";
import { PALETA } from "../components/paleta";
import { BaloFala } from "../components/tela/BaloFala";
import {
  assentoSofaTela,
  CenarioTela,
  CenarioTelaPrimeiroPlano,
  LayoutSalaTela,
} from "../components/tela/CenarioTela";
import { EstaticaTela } from "../components/tela/EstaticaTela";
import { MascoteNaTela } from "../components/tela/MascoteNaTela";
import { Vec3 } from "../storyboard";

// Composicao de TESTE (temporaria): fundos novos da tela (CenarioTela),
// estatica e balao de fala, com a tela preenchendo a largura do quadro.
// Nao le storyboard/timestamps (nao e cena de historia).

export type VarianteTesteTela =
  | "arcoIris"
  | "sala"
  | "estatica"
  | "balao10"
  | "balao7";

export type TesteTelaNovaProps = {
  variante?: VarianteTesteTela;
  /** Desenha uma linha-guia em y = 1280 px (inicio do terco inferior). */
  guia?: boolean;
};

const POSICAO: Vec3 = [0, 0.25, 5.5];
const ALVO: Vec3 = [0, 0.25, 0];
const FOV = 44;
const MARGEM_LEGENDA = 0.15;

// Proposta de layout da "sala" (valores que vao para o storyboard):
// mascote SENTADO no sofa visto de frente, abajur e movel nas laterais.
export const LAYOUT_SALA_TESTE: LayoutSalaTela = {
  escala: 0.28,
  yRodape: -0.25,
  inclinacao: 0.15,
  sofa: { x: 0, y: -0.85, escala: 1.75, vista: "frente" },
  abajur: { x: -0.72, y: -0.25, escala: 0.65 },
  movel: { x: 0.66, y: -0.25, escala: 0.72 },
};

// PLACEHOLDER do mascote sentado (a pose real e feita por outro agente):
// capsula amarela de 1.1 de altura com a base no assento e duas "pernas"
// descendo abaixo da linha do assento (devem sumir atras da frente do sofa).
export const MascoteSentadoPlaceholder: React.FC<{ layout: LayoutSalaTela }> = ({ layout }) => {
  const { x, y } = assentoSofaTela(layout, MARGEM_LEGENDA);
  const raio = 0.25;
  const altura = 1.1;
  return (
    <group position={[x, y, 0.015]} scale={[1, 1, 0.02]}>
      <mesh position={[0, altura / 2, 0]}>
        <capsuleGeometry args={[raio, altura - raio * 2, 8, 24]} />
        <meshBasicMaterial color={PALETA.amarelo} toneMapped={false} />
      </mesh>
      {[-0.1, 0.1].map((px) => (
        <mesh key={px} position={[px, -0.12, 0]}>
          <capsuleGeometry args={[0.06, 0.2, 6, 12]} />
          <meshBasicMaterial color={PALETA.amarelo} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

const SalaComMascote: React.FC<{ balao?: string }> = ({ balao }) => (
  <>
    <CenarioTela tipo="sala" margemLegenda={MARGEM_LEGENDA} layout={LAYOUT_SALA_TESTE} />
    <MascoteSentadoPlaceholder layout={LAYOUT_SALA_TESTE} />
    <CenarioTelaPrimeiroPlano
      tipo="sala"
      margemLegenda={MARGEM_LEGENDA}
      layout={LAYOUT_SALA_TESTE}
    />
    {balao ? <BaloFala texto={balao} /> : null}
  </>
);

const Mascote: React.FC = () => (
  <MascoteNaTela alturaTela={TELA_TV.altura} expressao="neutra" inclinacaoCabeca={0} />
);

export const TesteTelaNova: React.FC<TesteTelaNovaProps> = ({
  variante = "arcoIris",
  guia = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  let conteudo: React.ReactNode;
  switch (variante) {
    case "sala":
      conteudo = <SalaComMascote />;
      break;
    case "estatica":
      conteudo = (
        <>
          <CenarioTela tipo="arcoIris" margemLegenda={MARGEM_LEGENDA} />
          <Mascote />
          <EstaticaTela semente={frame} />
        </>
      );
      break;
    case "balao10":
      conteudo = (
        <>
          <CenarioTela tipo="arcoIris" margemLegenda={MARGEM_LEGENDA} />
          <Mascote />
          <BaloFala texto="10" />
        </>
      );
      break;
    case "balao7":
      conteudo = <SalaComMascote balao="7" />;
      break;
    default:
      conteudo = (
        <>
          <CenarioTela tipo="arcoIris" margemLegenda={MARGEM_LEGENDA} />
          <Mascote />
        </>
      );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: POSICAO }}>
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraFixa posicao={POSICAO} alvo={ALVO} fov={FOV} />
        <Sala conteudoTela={conteudo} />
      </ThreeCanvas>
      {guia ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: (height * 2) / 3 - 1,
            height: 2,
            backgroundColor: PALETA.amarelo,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
