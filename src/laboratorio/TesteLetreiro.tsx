import React from "react";
import { AbsoluteFill } from "remotion";
import { PALETA } from "../estilo/paleta";
import { TextoTraco } from "../components/hq/TextoTraco";

// Folha do letreiro de HQ em tracos (video de apresentacao): todos os glifos,
// os acentos do portugues e os estilos (cartao, onomatopeia com contorno).
export const TesteLetreiro: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PALETA.papel }}>
    <svg width="100%" height="100%" viewBox="0 0 1920 1080">
      <g transform="translate(960 160)">
        <TextoTraco texto={"ABCDEFGHIJKLMNOPQRSTUVWXYZ\n0123456789 .,!?:·-%\""} estilo={{ letraPx: 60 }} />
      </g>
      <g transform="translate(960 420)">
        <TextoTraco texto={"TÉO NÃO É SÓ ÀS VEZES\nCAÇA, INSTRUÇÕES, VOCÊ, ÚNICO"} estilo={{ letraPx: 60 }} />
      </g>
      <g transform="translate(960 760)">
        <TextoTraco
          texto="TUM! VIROU REAL?!"
          estilo={{
            letraPx: 140,
            espessura: 4.4,
            cor: "branco",
            contorno: { cor: "grafiteEscuro", espessura: 2.4 },
            sombra: { dx: 10, dy: 10, cor: "grafiteEscuro" },
          }}
        />
      </g>
    </svg>
  </AbsoluteFill>
);
