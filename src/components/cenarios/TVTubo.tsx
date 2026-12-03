import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import { BackSide, Group, Material, Mesh, Plane, Vector3 } from "three";
import { PALETA } from "../paleta";

// TV de tubo (CRT) flat, layout vertical pensado para 9:16.
// Gabinete (bounding box) centrado na origem, tela voltada para +Z.
// Tela centrada em x = 0 na parte de cima da frente; abaixo dela, uma faixa
// horizontal centralizada com knob, grade do alto-falante (3 frisos) e knob.
// Gabinete 2.6 x 2.64 x 2. Destaques amarelos: knobs (e a tela, quando acesa).
// O componente nao tem logica de tempo: a cena decide a cor da tela e o que
// aparece nela (`children`, desenhado no espaco da tela; ver TELA_TV).

const CONTORNO = 0.035;

// Dimensoes do gabinete
const LARGURA = 2.6;
const ALTURA = 2.64;
const PROFUNDIDADE = 2;
const FRENTE = PROFUNDIDADE / 2;

// Tela (centrada na horizontal, na parte de cima; faixa de controles embaixo)
const TELA_X = 0;
const TELA_Y = 0.25;
const TELA_L = 2.0;
const TELA_A = 1.6;
const BISEL = 0.12;

type Vec3 = [number, number, number];

// Geometria publica da tela, para a cena posicionar conteudo e camera.
// O conteudo (`children`) e desenhado num grupo com origem no centro da tela,
// logo a frente da superficie abaulada; ocupa [-largura/2, largura/2] x [-altura/2, altura/2].
export const TELA_TV = {
  x: TELA_X,
  y: TELA_Y,
  largura: TELA_L,
  altura: TELA_A,
  zConteudo: FRENTE + 0.15,
  /** Largura externa da tela incluindo o bisel. */
  larguraBisel: TELA_L + BISEL * 2,
  /** Altura externa da tela incluindo o bisel. */
  alturaBisel: TELA_A + BISEL * 2,
} as const;

// Recorta tudo o que estiver dentro do grupo no retangulo interno da tela,
// para o conteudo nunca invadir o bisel (nem por paralaxe com a camera fora do eixo).
// Planos em coordenadas de mundo: a TV fica na origem, sem transformacao.
const RECUO_RECORTE = 0.03; // margem para dentro da borda, cobre a paralaxe

const RecorteTela: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const ref = useRef<Group>(null);
  const gl = useThree((s) => s.gl);
  const planos = useMemo(() => {
    const meiaL = TELA_L / 2 - RECUO_RECORTE;
    const meiaA = TELA_A / 2 - RECUO_RECORTE;
    return [
      new Plane(new Vector3(1, 0, 0), -(TELA_X - meiaL)),
      new Plane(new Vector3(-1, 0, 0), TELA_X + meiaL),
      new Plane(new Vector3(0, 1, 0), -(TELA_Y - meiaA)),
      new Plane(new Vector3(0, -1, 0), TELA_Y + meiaA),
    ];
  }, []);

  // useCurrentFrame faz este componente re-renderizar A CADA FRAME. Sem isso, no
  // render em sequencia (mesma aba para varios frames) meshes montadas no meio do
  // video (troca de cenario, estatica) ficavam sem recorte e vazavam pela moldura.
  // O layout effect do pai roda depois dos filhos, entao ja ve as meshes novas.
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
    ref.current?.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
      for (const m of mats) {
        if (m.clippingPlanes !== planos) {
          m.clippingPlanes = planos;
          m.needsUpdate = true;
        }
      }
    });
  }, [frame, gl, planos]);

  return <group ref={ref}>{children}</group>;
};

// Caixa com contorno preto (casco invertido levemente maior).
const Caixa: React.FC<{
  tamanho: Vec3;
  position?: Vec3;
  rotation?: Vec3;
  cor: string;
  corLados?: string;
  contorno?: number;
}> = ({ tamanho, position, rotation, cor, corLados, contorno = CONTORNO }) => {
  const [w, h, d] = tamanho;
  const lados = corLados ?? cor;
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        {/* ordem das faces: +x, -x, +y, -y, +z, -z */}
        <meshBasicMaterial attach="material-0" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-1" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-2" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-3" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-4" color={cor} toneMapped={false} />
        <meshBasicMaterial attach="material-5" color={lados} toneMapped={false} />
      </mesh>
      {contorno > 0 ? (
        <mesh>
          <boxGeometry
            args={[w + contorno * 2, h + contorno * 2, d + contorno * 2]}
          />
          <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// Knob cilindrico voltado para +Z, com marcador preto.
const Knob: React.FC<{ position: Vec3; anguloMarcador: number; cor: string }> = ({
  position,
  anguloMarcador,
  cor,
}) => {
  const raio = 0.17;
  const altura = 0.12;
  return (
    <group position={position}>
      <group rotation={[Math.PI / 2, 0, 0]} position={[0, 0, altura / 2]}>
        <mesh>
          <cylinderGeometry args={[raio, raio, altura, 32]} />
          <meshBasicMaterial color={cor} toneMapped={false} />
        </mesh>
        <mesh>
          <cylinderGeometry
            args={[raio + CONTORNO, raio + CONTORNO, altura + CONTORNO * 2, 32]}
          />
          <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
        </mesh>
      </group>
      {/* marcador */}
      <mesh
        position={[0, 0, altura + 0.002]}
        rotation={[0, 0, anguloMarcador]}
      >
        <planeGeometry args={[0.04, raio * 1.6]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Haste da antena: cilindro fino partindo da base, inclinado em Z.
const Haste: React.FC<{ inclinacao: number }> = ({ inclinacao }) => {
  const comprimento = 1.3;
  return (
    <group rotation={[0, 0, inclinacao]}>
      <mesh position={[0, comprimento / 2, 0]}>
        <cylinderGeometry args={[0.03, 0.03, comprimento, 12]} />
        {/* haste clara para destacar do fundo azul-marinho escuro */}
        <meshBasicMaterial color={PALETA.azulMarinhoClaro} toneMapped={false} />
      </mesh>
      <mesh position={[0, comprimento, 0]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshBasicMaterial color={PALETA.azulMarinhoClaro} toneMapped={false} />
      </mesh>
      <mesh position={[0, comprimento, 0]}>
        <sphereGeometry args={[0.07 + CONTORNO, 16, 12]} />
        <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const TVTubo: React.FC<{
  /** Cor da superficie do tubo. Padrao: apagada (azul-marinho de fundo). */
  corTela?: string;
  /** Conteudo da tela (imagem acesa, numero, personagem...). */
  children?: React.ReactNode;
  /** Cor dos knobs. Padrao: amarelo (destaque). */
  corBotoes?: string;
}> = ({ corTela = PALETA.azulMarinhoFundo, children, corBotoes = PALETA.amarelo }) => {

  const topo = ALTURA / 2;
  const base = -ALTURA / 2;
  // Faixa de controles: centro vertical entre a borda de baixo do bisel e a base.
  const faixaY = (TELA_Y - TELA_A / 2 - BISEL + base) / 2;
  const knobX = 0.75;

  return (
    <group>
      {/* Gabinete: frente azul-marinho, lados mais claros para dar volume */}
      <Caixa
        tamanho={[LARGURA, ALTURA, PROFUNDIDADE]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinhoClaro}
        contorno={0.05}
      />

      {/* Traseira do tubo (parte afunilada atras do gabinete) */}
      <Caixa
        tamanho={[LARGURA * 0.6, ALTURA * 0.6, 0.6]}
        position={[0, 0, -FRENTE - 0.3]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinhoClaro}
      />

      {/* Bisel preto da tela */}
      <mesh position={[TELA_X, TELA_Y, FRENTE + 0.03]}>
        <boxGeometry args={[TELA_L + BISEL * 2, TELA_A + BISEL * 2, 0.06]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>

      {/* Tela: levemente abaulada (calota achatada) */}
      <group
        position={[TELA_X, TELA_Y, FRENTE + 0.06]}
        scale={[TELA_L / 2, TELA_A / 2, 0.08]}
      >
        {/* hemisferio superior (+Y) girado para apontar para +Z */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color={corTela} toneMapped={false} />
        </mesh>
      </group>
      {/* Retangulo de fundo da tela para preencher os cantos */}
      <mesh position={[TELA_X, TELA_Y, FRENTE + 0.061]}>
        <planeGeometry args={[TELA_L, TELA_A]} />
        <meshBasicMaterial color={corTela} toneMapped={false} />
      </mesh>

      {/* Conteudo da tela */}
      <group position={[TELA_X, TELA_Y, TELA_TV.zConteudo]}>
        <RecorteTela>{children}</RecorteTela>
      </group>

      {/* Faixa de controles: knob, grade, knob */}
      <Knob position={[-knobX, faixaY, FRENTE]} anguloMarcador={0.6} cor={corBotoes} />
      <Knob position={[knobX, faixaY, FRENTE]} anguloMarcador={-0.9} cor={corBotoes} />

      {/* Grade do alto-falante: 3 frisos pretos, no centro da faixa */}
      {[-1, 0, 1].map((i) => (
        <mesh key={i} position={[0, faixaY - i * 0.12, FRENTE + 0.002]}>
          <planeGeometry args={[0.6, 0.05]} />
          <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
        </mesh>
      ))}

      {/* Pezinhos */}
      {[-1, 1].map((lado) => (
        <Caixa
          key={lado}
          tamanho={[0.35, 0.18, 0.5]}
          position={[lado * (LARGURA / 2 - 0.4), base - 0.09 - 0.05, 0]}
          cor={PALETA.azulMarinhoClaro}
          corLados={PALETA.azulMarinho}
        />
      ))}

      {/* Antena em V */}
      <group position={[0, topo + 0.05, -0.2]}>
        <mesh>
          <sphereGeometry args={[0.18, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color={PALETA.azulMarinhoClaro} toneMapped={false} />
        </mesh>
        <Haste inclinacao={0.45} />
        <Haste inclinacao={-0.45} />
      </group>
    </group>
  );
};
