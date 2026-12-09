import type { BonecoStoryboard } from "../components/boneco/Boneco";
import { Polegar } from "../components/boneco/Polegar";
import { Borracha, tamanhoBorracha } from "../components/objetos/Borracha";
import { LAPIS, PontaLapis } from "../components/traco/PontaLapis";
import type { CenaLaboratorioStoryboard } from "../storyboard";

// O que o Teo tem nas maos (eps. 5 e 6, mudanca de historia): a BORRACHA na
// mao direita da tela (presa ao antebraco, como o lapis) e o TOCO na esquerda
// (o `teo.objetoNaMao`), ou o polegar do joinha no lugar do toco.
// Devolve as duas funcoes de desenho para o <Boneco> (objetoNaMaoD e desenhoNaMao).

export type MaosStoryboard = Pick<CenaLaboratorioStoryboard, "borracha" | "tocoNaMao" | "polegar">;

export const maosDoTeo = (
  cena: MaosStoryboard,
  teo: BonecoStoryboard,
  t: number,
  espelhado = teo.espelhar ?? false,
) => {
  const bo = cena.borracha;
  const tamanho = bo ? tamanhoBorracha(bo.tamanhos, t) : 100;
  const comEtiqueta = !!bo?.etiqueta && t < bo.etiqueta.ate;
  const nm = bo?.naMao;
  const borrachaNaMao =
    nm && t >= nm.em && t < (nm.ate ?? Infinity)
      ? (rot: number) => {
          const ang = nm.mundo ? nm.anguloGraus - rot : nm.anguloGraus;
          return (
            <g
              transform={`translate(${nm.deslocamento.x} ${nm.deslocamento.y}) rotate(${ang}) scale(${nm.escala})`}
            >
              <Borracha
                tamanho={tamanho}
                etiqueta={comEtiqueta}
                rotMundoGraus={rot + ang}
                balancoGraus={6 * Math.sin(t * 5)}
                espelhado={espelhado}
              />
            </g>
          );
        }
      : null;
  const pg = cena.polegar;
  const O = teo.objetoNaMao;
  const toco = cena.tocoNaMao;
  const naMaoEsquerda =
    O && (toco || pg)
      ? () =>
          pg && t >= pg.em && t < pg.ate ? (
            <g
              transform={`rotate(${pg.anguloGraus - O.anguloGraus}) scale(${pg.escala / O.escala})`}
            >
              <Polegar />
            </g>
          ) : toco && t >= (toco.em ?? -Infinity) ? (
            <g
              transform={`rotate(${(toco.anguloGraus ?? O.anguloGraus) - O.anguloGraus}) scale(${(toco.escala ?? O.escala) / O.escala})`}
            >
              <PontaLapis
                x={0}
                y={(LAPIS.grafite + LAPIS.madeira + toco.comprimento) / 2}
                anguloGraus={0}
                comprimento={toco.comprimento}
                semPonta={toco.semPonta}
              />
            </g>
          ) : null
      : null;
  return { borrachaNaMao, naMaoEsquerda, tamanho, comEtiqueta };
};
