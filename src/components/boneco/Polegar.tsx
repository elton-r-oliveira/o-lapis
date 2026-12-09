import React from "react";
import { PALETA } from "../../estilo/paleta";
import { PROPORCOES } from "./proporcoes";

// O polegar do joinha (ep. 6): a mao do boneco e uma bolinha; com o polegar
// para cima ela vira um punho de "joinha". Desenhado como objeto na mao
// (`objetoNaMao`, por baixo do punho): pivo na origem, topo para cima (-y).
// Mesma cor e contorno da mao. Use `anguloGraus` 180 (topo seguindo o
// antebraco, alem da mao).

export const Polegar: React.FC = () => (
  <rect
    x={-8}
    y={-36}
    width={16}
    height={34}
    rx={8}
    fill={PALETA.branco}
    stroke={PALETA.grafite}
    strokeWidth={PROPORCOES.espessura.contornoMao}
  />
);
