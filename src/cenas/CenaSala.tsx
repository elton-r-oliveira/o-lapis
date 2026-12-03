import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraAproximacao } from "../components/camera/CameraAproximacao";
import { CameraFixa } from "../components/camera/CameraFixa";
import { ASSENTO_CRIANCA, Sala } from "../components/cenarios/Sala";
import { TELA_TV } from "../components/cenarios/TVTubo";
import { PALETA } from "../components/paleta";
import { Crianca } from "../components/personagens/Crianca";
import { BaloFala } from "../components/tela/BaloFala";
import { CenarioTela, CenarioTelaPrimeiroPlano } from "../components/tela/CenarioTela";
import { DesligarTubo } from "../components/tela/DesligarTubo";
import { EstaticaTela } from "../components/tela/EstaticaTela";
import { CenaSalaStoryboard, TelaSalaStoryboard, duracaoCenaFrames } from "../storyboard";
import { Conteudo, FOV_PADRAO } from "./CenaTV";

// Cena reutilizavel "sala": crianca de costas no sofa, TV ligada a direita.
// Camera, conteudo da tela e estado da crianca vem do storyboard.
// A Sala nao pode receber transformacao (o recorte da tela usa coordenadas de mundo).
// A TV e a crianca ficam paradas; so a camera se move.

// Numero exibido no balao no instante t (null = balao escondido).
const numeroDaContagem = (
  t: number,
  c: NonNullable<TelaSalaStoryboard["contagem"]>,
): number | null => {
  if (t < c.inicioSegundos || c.intervaloSegundos <= 0) return null;
  const passo = Math.floor((t - c.inicioSegundos) / c.intervaloSegundos);
  return Math.min(c.ate, c.de + passo);
};

const ConteudoTelaSala: React.FC<{ tela: TelaSalaStoryboard }> = ({ tela }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const cenarioAtivo = (tela.cenarios ?? [])
    .filter((c) => c.aPartirDeSegundos <= t)
    .sort((a, b) => a.aPartirDeSegundos - b.aPartirDeSegundos)
    .pop();

  const numero = tela.contagem ? numeroDaContagem(t, tela.contagem) : null;

  const inicioEstatica = tela.estatica ? Math.round(tela.estatica.inicioSegundos * fps) : 0;
  const mostrarEstatica =
    tela.estatica !== undefined &&
    frame >= inicioEstatica &&
    frame < inicioEstatica + tela.estatica.frames;

  const imagem = (
    <>
      {tela.fundo ? (
        <mesh>
          <planeGeometry args={[TELA_TV.largura, TELA_TV.altura]} />
          <meshBasicMaterial color={PALETA[tela.fundo]} toneMapped={false} />
        </mesh>
      ) : null}
      {cenarioAtivo ? (
        <CenarioTela {...cenarioAtivo} margemLegenda={tela.margemLegenda ?? 0} />
      ) : null}
      <Conteudo conteudo={tela.conteudo} />
      {cenarioAtivo ? (
        // Partes do cenario na frente do mascote (ex.: frente da almofada cobrindo as pernas).
        <CenarioTelaPrimeiroPlano {...cenarioAtivo} margemLegenda={tela.margemLegenda ?? 0} />
      ) : null}
      {numero !== null ? <BaloFala texto={String(numero)} /> : null}
      {mostrarEstatica ? <EstaticaTela semente={frame} /> : null}
    </>
  );

  // TV de tubo desligando: a imagem vira uma linha e depois um ponto.
  const d = tela.desligar;
  if (d && t >= d.inicioSegundos && t < d.inicioSegundos + d.duracaoSegundos) {
    const progresso = d.duracaoSegundos > 0 ? (t - d.inicioSegundos) / d.duracaoSegundos : 1;
    return (
      <DesligarTubo progresso={progresso} fracaoLinha={d.fracaoLinha}>
        {imagem}
      </DesligarTubo>
    );
  }
  return imagem;
};

export const CenaSala: React.FC<{ cena: CenaSalaStoryboard }> = ({ cena }) => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const desligadaEm = cena.tela.tvDesligadaAPartirDeSegundos;
  const tvDesligada = desligadaEm !== undefined && frame / fps >= desligadaEm;
  const { camera } = cena;
  const posicaoInicial = camera.tipo === "fixa" ? camera.posicao : camera.de;
  const fov = camera.fov ?? FOV_PADRAO;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov, position: posicaoInicial }}
        // stencil: usado pelo fade de entrada do mascote (MascoteNaTela).
        gl={{ stencil: true }}
      >
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        {camera.tipo === "fixa" ? (
          <CameraFixa posicao={camera.posicao} alvo={camera.alvo} fov={fov} />
        ) : (
          <CameraAproximacao
            de={camera.de}
            para={camera.para}
            alvo={camera.alvo}
            alvoPara={camera.alvoPara}
            fov={fov}
            easing={camera.easing}
            balanco={camera.balanco}
            inicioFrames={Math.round((camera.inicioSegundos ?? 0) * fps)}
            duracaoFrames={duracaoCenaFrames(cena, fps)}
          />
        )}
        <Sala conteudoTela={<ConteudoTelaSala tela={cena.tela} />} tvDesligada={tvDesligada} />
        {cena.crianca ? (
          <Crianca position={ASSENTO_CRIANCA} expressao={cena.crianca.expressao} />
        ) : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
