import React from "react";
import { Palco } from "../components/palco/Palco";
import { Vinheta } from "../components/vinheta/Vinheta";
import { FONTES, NomeFonte } from "../estilo/fontes";
import { PALETA } from "../estilo/paleta";
import { TesteVinhetaProps } from "./TesteVinheta";

// Laboratorio: o titulo da vinheta nas tres fontes candidatas, uma embaixo da
// outra (o formato e vertical), com a mesma animacao da cena (letras, estalo,
// tracinhos, sublinhado, lapis), sem o Teo. Para escolher a fonte: troque
// FONTE_VINHETA em scripts/gera-storyboard-ep1.js.
// Le a cena "vinheta" do storyboard (mesmo calculateMetadata do TesteVinheta).

const CANDIDATAS: NomeFonte[] = ["baloo2", "fredoka", "nunito"];
/** Linha de base de cada candidata (palco) e largura do titulo nesta folha. */
const LINHAS = [560, 1140, 1720];
const LARGURA = 900;

export const ComparaFontesVinheta: React.FC<TesteVinhetaProps> = ({ cena }) => {
  if (!cena) return null;
  const v = cena.vinheta;
  return (
    <Palco>
      {CANDIDATAS.map((fonte, i) => (
        <g key={fonte}>
          <Vinheta
            vinheta={{
              ...v,
              semente: `${v.semente}-${fonte}`,
              titulo: { ...v.titulo, fonte, y: LINHAS[i], larguraPx: LARGURA },
              mostrarTeo: false,
            }}
          />
          <text
            x={40}
            y={LINHAS[i] - 330}
            fontFamily={FONTES[fonte].familia}
            fontWeight={FONTES[fonte].peso}
            fontSize={38}
            fill={PALETA.grafite}
          >
            {`${i + 1}. ${FONTES[fonte].nome}`}
          </text>
        </g>
      ))}
    </Palco>
  );
};
