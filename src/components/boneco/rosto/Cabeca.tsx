import React from "react";
import { PALETA } from "../../../estilo/paleta";
import { PROPORCOES } from "../proporcoes";
import { Cabelo, EstadoCabelo } from "./Cabelo";
import {
  alturaAbertura,
  lerpParams,
  OLHOS,
  ParamsRosto,
  pathBoca,
  pathOlho,
  pathSobrancelha,
} from "./estados";

// Cabeca redonda branca com contorno de grafite e o rosto (pecas separadas).
// Origem no centro da cabeca. `rosto = null`: cabeca lisa (perseguidores).
// Componente so de desenho: recebe parametros ja resolvidos (ver Boneco.tsx).

const R = PROPORCOES.cabecaRaio;
const P = PROPORCOES.rosto;
const TRACO = PALETA.grafiteEscuro;

const Olho: React.FC<{ lado: -1 | 1; p: ParamsRosto; idClip: string }> = ({ lado, p, idClip }) => {
  // piscadela: so este olho fecha
  const pisc = p.piscadela && p.piscadela.lado === lado ? p.piscadela.fech : 0;
  const o = pisc > 0 ? lerpParams(p.olhos, OLHOS.fechado, pisc) : p.olhos;
  const d = pathOlho(o);
  const passeioX = Math.max(0, o.rx - o.pupila - 3);
  const passeioY = Math.max(0, alturaAbertura(o) - o.pupila - 2);
  // centro vertical da abertura (o olho semicerrado tem o centro mais baixo)
  const centroY = (o.cima + o.baixo) * 0.375;
  return (
    <g transform={`translate(${lado * P.olhoX} ${P.olhoY})`}>
      <clipPath id={idClip}>
        <path d={d} />
      </clipPath>
      <path
        d={d}
        fill={PALETA.branco}
        stroke={TRACO}
        strokeWidth={P.contornoOlho}
        strokeLinejoin="round"
      />
      <circle
        cx={p.olharX * passeioX}
        cy={centroY + p.olharY * passeioY}
        r={o.pupila}
        fill={TRACO}
        clipPath={`url(#${idClip})`}
      />
    </g>
  );
};

const Sobrancelhas: React.FC<{ p: ParamsRosto }> = ({ p }) => {
  const s = p.sobrancelhas;
  const comum = {
    fill: "none",
    stroke: TRACO,
    strokeWidth: P.sobrancelha,
    strokeLinecap: "round" as const,
  };
  return (
    <>
      {/* esquerda da tela: ponta de dentro e +x; rotate positivo baixa a ponta de dentro */}
      <g transform={`translate(${-P.olhoX} ${P.olhoY + s.eY}) rotate(${s.eAng})`}>
        <path d={pathSobrancelha(s.eComp, s.eCurv)} {...comum} />
      </g>
      {/* direita: espelhada */}
      <g transform={`translate(${P.olhoX} ${P.olhoY + s.dY}) scale(-1 1) rotate(${s.dAng})`}>
        <path d={pathSobrancelha(s.dComp, s.dCurv)} {...comum} />
      </g>
    </>
  );
};

export const Cabeca: React.FC<{
  rosto: ParamsRosto | null;
  /** null = sem cabelo. */
  cabelo: EstadoCabelo | null;
  /** Prefixo unico (semente do personagem) para os ids de clipPath. */
  id: string;
}> = ({ rosto, cabelo, id }) => {
  const idSeguro = id.replace(/[^a-zA-Z0-9_-]/g, "_");
  return (
    <g>
      <circle
        r={R}
        fill={PALETA.branco}
        stroke={PALETA.grafite}
        strokeWidth={PROPORCOES.espessura.contornoCabeca}
      />
      {rosto ? (
        <g transform={`translate(${rosto.virar * R * P.virar} 0)`}>
          <Sobrancelhas p={rosto} />
          <Olho lado={-1} p={rosto} idClip={`${idSeguro}-olhoE`} />
          <Olho lado={1} p={rosto} idClip={`${idSeguro}-olhoD`} />
          <path
            transform={`translate(0 ${P.bocaY})`}
            d={pathBoca(rosto.boca)}
            fill={TRACO}
            stroke={TRACO}
            strokeWidth={P.contornoBoca}
            strokeLinejoin="round"
          />
        </g>
      ) : null}
      {cabelo ? <Cabelo estado={cabelo} /> : null}
    </g>
  );
};
