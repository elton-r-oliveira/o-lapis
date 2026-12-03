import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraFixa } from "../components/camera/CameraFixa";
import { ASSENTO_CRIANCA, Sala } from "../components/cenarios/Sala";
import { PALETA } from "../components/paleta";
import { Crianca } from "../components/personagens/Crianca";
import {
  assentosReflexoTela,
  CenarioTela,
  CenarioTelaPrimeiroPlano,
  LayoutReflexoTela,
} from "../components/tela/CenarioTela";
import { DesligarTubo } from "../components/tela/DesligarTubo";
import { Vec3 } from "../storyboard";
import { LAYOUT_SALA_TESTE, MascoteSentadoPlaceholder } from "./TesteTelaNova";

// Composicao de TESTE (temporaria): cena "reflexo" no enquadramento da abertura
// (Sala inteira com a TV desligada), e o DesligarTubo sobre a sala miniatura.
// Nao le storyboard/timestamps (nao e cena de historia).

export type VarianteTesteReflexo =
  | "silhueta"
  | "mascote"
  | "mascotePerto"
  | "desligar30"
  | "desligar70"
  | "desligar95";

export type TesteReflexoProps = { variante?: VarianteTesteReflexo };

// Camera da cena "sala" no inicio (abertura).
const POSICAO: Vec3 = [0.28, -1.13, 10.5];
const ALVO: Vec3 = [-0.72, -0.96, 0];
const FOV = 44;
// Camera de perto (so para inspecionar o reflexo).
const POSICAO_PERTO: Vec3 = [0, 0.25, 4.2];
const ALVO_PERTO: Vec3 = [0, 0.25, 0];

const FRACAO_LINHA = 0.6;
const MARGEM_LEGENDA_SALA = 0.15;

// Proposta de layout do "reflexo" (valores que vao para o storyboard).
export const LAYOUT_REFLEXO_TESTE: LayoutReflexoTela = {
  inclinacao: 0.15,
  corParede: "azulMarinho",
  yRodape: null,
  sofa: { x: 0, y: -1.044, escala: 0.75, corEncosto: "azulMarinhoClaro" },
  abajur: { x: -0.8, y: -0.2, escala: 0.22 },
  crianca: { x: 0.27, altura: 0.9, ladoFio: "esquerda" },
  mascote: { x: -0.33 },
  camada: { cor: "preto", opacidade: 0.5 },
  brilho: { cor: "azulMarinhoClaro", opacidade: 0.2, angulo: 55, largura: 0.2, x: 0.85, y: 0.75 },
};

// PLACEHOLDER do mascote sentado: capsula amarela do tamanho medido
// (assento -> ponta da orelha 1.13, largura +-0.23) e pernas abaixo do assento.
const MascoteReflexoPlaceholder: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const raio = 0.23;
  const altura = 1.13;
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

const Reflexo: React.FC<{ comMascote: boolean }> = ({ comMascote }) => {
  const { mascote } = assentosReflexoTela(LAYOUT_REFLEXO_TESTE);
  return (
    <>
      <CenarioTela tipo="reflexo" margemLegenda={0} layout={LAYOUT_REFLEXO_TESTE} />
      {comMascote ? <MascoteReflexoPlaceholder x={mascote.x} y={mascote.y} /> : null}
      <CenarioTelaPrimeiroPlano tipo="reflexo" margemLegenda={0} layout={LAYOUT_REFLEXO_TESTE} />
    </>
  );
};

const SalaMiniatura: React.FC = () => (
  <>
    <CenarioTela tipo="sala" margemLegenda={MARGEM_LEGENDA_SALA} layout={LAYOUT_SALA_TESTE} />
    <MascoteSentadoPlaceholder layout={LAYOUT_SALA_TESTE} />
    <CenarioTelaPrimeiroPlano
      tipo="sala"
      margemLegenda={MARGEM_LEGENDA_SALA}
      layout={LAYOUT_SALA_TESTE}
    />
  </>
);

export const TesteReflexo: React.FC<TesteReflexoProps> = ({ variante = "silhueta" }) => {
  const { width, height } = useVideoConfig();
  const perto = variante === "mascotePerto";
  const posicao = perto ? POSICAO_PERTO : POSICAO;
  const alvo = perto ? ALVO_PERTO : ALVO;

  let conteudo: React.ReactNode;
  let tvDesligada = true;
  if (variante.startsWith("desligar")) {
    const progresso = Number(variante.replace("desligar", "")) / 100;
    tvDesligada = false;
    conteudo = (
      <DesligarTubo progresso={progresso} fracaoLinha={FRACAO_LINHA}>
        <SalaMiniatura />
      </DesligarTubo>
    );
  } else {
    conteudo = <Reflexo comMascote={variante !== "silhueta"} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: posicao }}>
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraFixa posicao={posicao} alvo={alvo} fov={FOV} />
        <Sala conteudoTela={conteudo} tvDesligada={tvDesligada} />
        {perto ? null : <Crianca position={ASSENTO_CRIANCA} />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
