import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import { maosDoTeo } from "./maosDoTeo";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import {
  CorredorCerco,
  FundoReacao,
  MaoApertaLapis,
} from "../components/cenarios/CorredorCerco";
import { ChaoCorredor } from "../components/cenarios/ChaoCorredor";
import { Palco } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaCercoStoryboard } from "../storyboard";

// O cerco (ep. 6, cena 4), em planos com corte seco (`cerco.planos`):
//  - "corredor": o Teo de costas no primeiro plano, o corredor e as luzes
//    acendendo do fundo para ele, revelando a multidao parada;
//  - "reacao": o Teo de frente, o corredor de tras com a porta clara e as
//    sombras de mais gente chegando;
//  - "mao": o close da mao apertando o lapis.
// O Teo e o mesmo boneco nos dois primeiros planos; `teoNoPlano` reposiciona
// e aumenta ele no quadro (em volta dos pes).

export const CenaCerco: React.FC<{ cena: CenaCercoStoryboard }> = ({
  cena,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = cena.cerco;
  const plano =
    c.planos.reduce<(typeof c.planos)[number] | null>(
      (acc, p) => (t >= p.em ? p : acc),
      null,
    ) ?? c.planos[0];
  const maos = maosDoTeo(cena, cena.teo, t);
  const tp = plano.teo;
  const teo = (
    <g
      transform={
        tp
          ? `translate(${tp.x} ${tp.y}) scale(${tp.escala}) translate(${-cena.teo.x} ${-cena.teo.y})`
          : undefined
      }
    >
      <Boneco
        boneco={cena.teo}
        desenhoNaMao={maos.naMaoEsquerda}
        objetoNaMaoD={maos.borrachaNaMao}
      />
    </g>
  );
  return (
    <Palco>
      <rect
        x={0}
        y={0}
        width={LARGURA_PALCO}
        height={ALTURA_PALCO}
        fill={PALETA.grafiteEscuro}
      />
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
      >
        {plano.tipo === "corredor" ? (
          <>
            <CorredorCerco cerco={c} t={t} />
            {teo}
          </>
        ) : plano.tipo === "chao" && cena.chao ? (
          <ChaoCorredor chao={cena.chao} t={t} />
        ) : plano.tipo === "reacao" ? (

          <>
            <FundoReacao cerco={c} t={t} />
            {teo}
          </>
        ) : (
          <>
            <rect
              x={-2000}
              y={-2000}
              width={5000}
              height={6000}
              fill={PALETA.papel}
            />
            <MaoApertaLapis cerco={c} t={t} />
          </>
        )}
      </Camera2D>
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect
          x={0}
          y={0}
          width={LARGURA_PALCO}
          height={ALTURA_PALCO}
          fill={PALETA.grafiteEscuro}
        />
      ) : null}
    </Palco>
  );
};
