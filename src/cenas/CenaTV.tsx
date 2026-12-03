import { ThreeCanvas } from "@remotion/three";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraAproximacao } from "../components/camera/CameraAproximacao";
import { TELA_TV, TVTubo } from "../components/cenarios/TVTubo";
import { PALETA } from "../components/paleta";
import { MascoteNaTela } from "../components/tela/MascoteNaTela";
import { NumeroSeteSegmentos } from "../components/tela/NumeroSeteSegmentos";
import { ProgramaInfantil } from "../components/tela/ProgramaInfantil";
import { CenaTVStoryboard, ConteudoTela, SombrioStoryboard, duracaoCenaFrames } from "../storyboard";

// Cena reutilizavel "tv-tubo": TV + camera + o que estiver na tela.
// Tudo (tempos, camera, conteudo) vem do objeto da cena no storyboard.
// useCurrentFrame() aqui e relativo ao inicio da cena (dentro de <Series.Sequence>).

const ALTURA_NUMERO = 0.45; // fracao da altura da tela
export const FOV_PADRAO = 40;

export const Conteudo: React.FC<{ conteudo: ConteudoTela }> = ({ conteudo }) => {
  switch (conteudo.tipo) {
    case "nenhum":
      return null;
    case "numero":
      return (
        <group position={[0, 0, 0.005]}>
          <NumeroSeteSegmentos
            texto={conteudo.texto}
            altura={TELA_TV.altura * ALTURA_NUMERO}
            cor={PALETA[conteudo.cor]}
          />
        </group>
      );
    case "programa":
      return <ProgramaInfantil numero={conteudo.numero} />;
    case "mascote":
      return <MascoteDaTela conteudo={conteudo} />;
  }
};

// Valor do rosto sombrio no instante t (fixo ou rampa do storyboard).
const valorSombrio = (s: number | SombrioStoryboard | undefined, t: number): number => {
  if (s === undefined) return 0;
  if (typeof s === "number") return s;
  const dur = s.fimSegundos - s.inicioSegundos;
  const u = dur <= 0 ? (t >= s.inicioSegundos ? 1 : 0) : Math.min(1, Math.max(0, (t - s.inicioSegundos) / dur));
  return s.de + (s.para - s.de) * Math.pow(u, Math.max(1, s.potencia));
};

// Opacidade do fade de entrada no instante t (1 sem entrada).
const opacidadeEntrada = (
  e: Extract<ConteudoTela, { tipo: "mascote" }>["entrada"],
  t: number,
): number => {
  if (!e) return 1;
  if (e.duracaoSegundos <= 0) return t >= e.inicioSegundos ? 1 : 0;
  const u = Math.min(1, Math.max(0, (t - e.inicioSegundos) / e.duracaoSegundos));
  return Math.pow(u, Math.max(1, e.potencia));
};

// Mascote na tela, com a posicao trocando nos tempos do storyboard (`posicoes`).
const MascoteDaTela: React.FC<{
  conteudo: Extract<ConteudoTela, { tipo: "mascote" }>;
}> = ({ conteudo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const posicao = (conteudo.posicoes ?? [])
    .filter((p) => p.aPartirDeSegundos <= t)
    .sort((a, b) => a.aPartirDeSegundos - b.aPartirDeSegundos)
    .pop();
  if (posicao?.visivel === false) return null;
  return (
    <MascoteNaTela
      alturaTela={TELA_TV.altura}
      expressao={conteudo.expressao}
      inclinacaoCabeca={conteudo.inclinacaoCabeca}
      animacao={conteudo.animacao}
      deslocamento={posicao ? [posicao.x, posicao.y] : [0, 0]}
      pose={posicao?.pose}
      escalaExtra={posicao?.escala}
      sombrio={valorSombrio(conteudo.sombrio, t)}
      opacidade={opacidadeEntrada(conteudo.entrada, t)}
    />
  );
};

export const CenaTV: React.FC<{ cena: CenaTVStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const { tela, camera } = cena;

  // Abertura da imagem: 0 = apagada, 1 = tela cheia.
  let abertura = 0;
  if (tela.acendeEmSegundos !== null) {
    const inicio = tela.acendeEmSegundos * fps;
    const dur = tela.efeitoAcenderSegundos * fps;
    abertura =
      dur <= 0
        ? frame >= inicio
          ? 1
          : 0
        : interpolate(frame, [inicio, inicio + dur], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
  }

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.azulMarinhoFundo }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: camera.fov ?? FOV_PADRAO, position: camera.de }}
      >
        <color attach="background" args={[PALETA.azulMarinhoFundo]} />
        <CameraAproximacao
          de={camera.de}
          para={camera.para}
          alvo={camera.alvo}
          alvoPara={camera.alvoPara}
          fov={camera.fov ?? FOV_PADRAO}
          easing={camera.easing}
          balanco={camera.balanco}
          duracaoFrames={duracaoCenaFrames(cena, fps)}
        />
        <TVTubo>
          {abertura > 0 ? (
            // Efeito de tubo ligando: a imagem abre a partir de uma linha horizontal.
            <group scale={[1, Math.max(0.02, abertura), 1]}>
              <mesh>
                <planeGeometry args={[TELA_TV.largura, TELA_TV.altura]} />
                <meshBasicMaterial color={PALETA[tela.fundo]} toneMapped={false} />
              </mesh>
              <Conteudo conteudo={tela.conteudo} />
            </group>
          ) : null}
        </TVTubo>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
