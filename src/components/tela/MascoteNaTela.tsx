import React, { useLayoutEffect, useRef } from "react";
import {
  Group,
  LessEqualDepth,
  Material,
  Mesh,
  NotEqualStencilFunc,
  ReplaceStencilOp,
} from "three";
import {
  ALTURA_MASCOTE,
  ExpressaoMascote,
  MascoteCoelho,
  PoseMascote,
} from "../personagens/MascoteCoelho";
import { AnimacaoMascote, MascoteAnimado } from "../personagens/MascoteAnimado";

// O mascote "dentro" de uma tela: escalado para caber na altura disponivel e
// achatado em Z. Como os materiais sao flat (sem luz), o achatamento nao muda
// nada visto de frente, mas faz ele parecer uma imagem na tela e nao um boneco
// saindo dela. Origem no centro da area da tela; pes apoiados na borda de baixo.

const OCUPACAO_ALTURA = 0.88; // fracao da altura da tela ocupada pelo mascote
const ACHATAMENTO_Z = 0.05;
const MARGEM_BASE = 0.04; // fracao da altura da tela

export const MascoteNaTela: React.FC<{
  alturaTela: number;
  expressao: ExpressaoMascote;
  inclinacaoCabeca: number;
  /** Animacoes de espera (do storyboard). Ausente = mascote parado. */
  animacao?: AnimacaoMascote;
  /**
   * Deslocamento [x, y] no espaco da tela, a partir da posicao padrao (centro,
   * ORIGEM do mascote na base: pes em pe, assento sentado).
   */
  deslocamento?: [number, number];
  /** Pose do mascote (padrao "empe"). Mesma escala nas duas poses. */
  pose?: PoseMascote;
  /** Multiplicador de tamanho (padrao 1), em torno da origem; proporcoes iguais. */
  escalaExtra?: number;
  /** Rosto sombrio, 0 a 1 (padrao 0 = rosto normal). Ver MascoteCoelho/SOMBRIO_MAXIMO. */
  sombrio?: number;
  /**
   * Opacidade do mascote inteiro (padrao 1). Abaixo de 1 o mascote e desenhado
   * duas vezes: uma copia so de profundidade e depois a copia visivel, translucida,
   * que so passa onde e a superficie mais da frente. Assim cada pixel mistura UMA
   * camada com o fundo real e as pecas nao aparecem umas atraves das outras.
   */
  opacidade?: number;
}> = ({
  alturaTela,
  expressao,
  inclinacaoCabeca,
  animacao,
  deslocamento = [0, 0],
  pose,
  escalaExtra = 1,
  sombrio = 0,
  opacidade = 1,
}) => {
  const escala = ((alturaTela * OCUPACAO_ALTURA) / ALTURA_MASCOTE) * escalaExtra;
  const base = -alturaTela / 2 + alturaTela * MARGEM_BASE;
  if (opacidade <= 0) return null;
  const corpo = animacao ? (
    <MascoteAnimado
      pose={pose}
      expressao={expressao}
      inclinacaoCabeca={inclinacaoCabeca}
      animacao={animacao}
      sombrio={sombrio}
    />
  ) : (
    <MascoteCoelho
      pose={pose}
      expressao={expressao}
      inclinacaoCabeca={inclinacaoCabeca}
      sombrio={sombrio}
    />
  );
  return (
    <group
      position={[deslocamento[0], base + deslocamento[1], 0.01]}
      scale={[escala, escala, escala * ACHATAMENTO_Z]}
    >
      {opacidade >= 1 ? (
        corpo
      ) : (
        <>
          <PassoMateriais modo="profundidade" opacidade={opacidade}>
            {corpo}
          </PassoMateriais>
          <PassoMateriais modo="cor" opacidade={opacidade}>
            {corpo}
          </PassoMateriais>
        </>
      )}
    </group>
  );
};

// Ajusta os materiais de uma copia do mascote (roda a cada render, para pegar
// materiais recriados quando cor/forma mudam):
//  - "profundidade": nao pinta cor, so grava profundidade (passe opaco);
//  - "cor": translucida, depthFunc <= (so a superficie mais da frente) e stencil
//    (cada pixel uma vez so).
// renderOrder fica 0, para a camada translucida do reflexo (mais a frente)
// continuar sendo desenhada DEPOIS do mascote.
const PassoMateriais: React.FC<{
  modo: "profundidade" | "cor";
  opacidade: number;
  children: React.ReactNode;
}> = ({ modo, opacidade, children }) => {
  const ref = useRef<Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
      for (const m of mats) {
        if (modo === "profundidade") {
          if (m.colorWrite) {
            m.colorWrite = false;
            m.needsUpdate = true;
          }
        } else {
          if (!m.transparent || m.depthFunc !== LessEqualDepth || !m.stencilWrite) {
            m.transparent = true;
            m.depthFunc = LessEqualDepth;
            // Stencil: cada pixel e pintado UMA vez, mesmo onde pecas achatadas
            // empatam em profundidade (coxa/joelho/pe). Precisa de gl.stencil.
            m.stencilWrite = true;
            m.stencilRef = 1;
            m.stencilFunc = NotEqualStencilFunc;
            m.stencilZPass = ReplaceStencilOp;
            m.needsUpdate = true;
          }
          m.opacity = opacidade;
        }
      }
    });
  });
  return <group ref={ref}>{children}</group>;
};
