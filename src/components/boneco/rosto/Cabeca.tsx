import React from "react";
import { PALETA } from "../../../estilo/paleta";
import { PROPORCOES } from "../proporcoes";
import { Cabelo, EstadoCabelo } from "./Cabelo";
import {
  alturaAbertura,
  dentesBoca,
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

/**
 * De costas: o cabelo no alto da cabeca, ja no formato dela (sem clipPath, que
 * falha no Studio quando o mesmo id aparece em outra cena): a borda de baixo em
 * ondas suaves de um lado a outro da cabeca e o arco do topo da propria cabeca.
 */
const BORDA_COSTAS = -0.45 * R;
const X_BORDA = Math.sqrt(R * R - BORDA_COSTAS * BORDA_COSTAS);
const D_TOPO_COSTAS = (() => {
  const ondas = 3;
  const passo = (2 * X_BORDA) / ondas;
  let d = `M ${-X_BORDA} ${BORDA_COSTAS}`;
  for (let n = 0; n < ondas; n++) {
    const x0 = -X_BORDA + n * passo;
    d += ` Q ${x0 + passo / 2} ${BORDA_COSTAS + 9} ${x0 + passo} ${BORDA_COSTAS}`;
  }
  // volta pelo topo da cabeca (arco menor, por cima)
  d += ` A ${R} ${R} 0 0 0 ${-X_BORDA} ${BORDA_COSTAS} Z`;
  return d;
})();
const P = PROPORCOES.rosto;
const TRACO = PALETA.grafiteEscuro;

const Olho: React.FC<{ lado: -1 | 1; p: ParamsRosto; idClip: string }> = ({
  lado,
  p,
  idClip,
}) => {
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
      <g
        transform={`translate(${-P.olhoX} ${P.olhoY + s.eY}) rotate(${s.eAng})`}
      >
        <path d={pathSobrancelha(s.eComp, s.eCurv)} {...comum} />
      </g>
      {/* direita: espelhada */}
      <g
        transform={`translate(${P.olhoX} ${P.olhoY + s.dY}) scale(-1 1) rotate(${s.dAng})`}
      >
        <path d={pathSobrancelha(s.dComp, s.dCurv)} {...comum} />
      </g>
    </>
  );
};

// Boca: forma chapada na cor do traco; com `dentes` > 0, uma faixa branca de
// dentes cerrados (linha da mordida e dois vaos) recortada pela boca.
const Boca: React.FC<{ p: ParamsRosto; idClip: string }> = ({ p, idClip }) => {
  const b = p.boca;
  const d = pathBoca(b);
  const { meio, meiaAltura } = dentesBoca(b);
  const comDentes = b.dentes > 0.02;
  const traco = {
    stroke: TRACO,
    strokeWidth: P.contornoBoca,
    strokeLinejoin: "round" as const,
  };
  return (
    <g transform={`translate(0 ${P.bocaY})`}>
      <path d={d} fill={TRACO} {...traco} />
      {comDentes ? (
        <>
          <clipPath id={idClip}>
            <path d={d} />
          </clipPath>
          <g clipPath={`url(#${idClip})`}>
            <rect
              x={-b.larg - 4}
              y={meio - meiaAltura}
              width={2 * b.larg + 8}
              height={2 * meiaAltura}
              fill={PALETA.branco}
            />
            <line
              x1={-b.larg}
              y1={meio}
              x2={b.larg}
              y2={meio}
              stroke={TRACO}
              strokeWidth={3}
            />
            {[-0.34, 0.34].map((k) => (
              <line
                key={k}
                x1={k * b.larg}
                y1={meio - meiaAltura}
                x2={k * b.larg}
                y2={meio + meiaAltura}
                stroke={TRACO}
                strokeWidth={3}
              />
            ))}
          </g>
          <path d={d} fill="none" {...traco} />
        </>
      ) : null}
    </g>
  );
};

/** Oculos redondos: dois aros grandes em volta dos olhos e a ponte entre eles. */
// aro bem maior que o olho e fino: o contorno do olho e a pupila (o olhar)
// continuam lendo dentro dele
const RAIO_ARO = 34;
const Oculos: React.FC = () => (
  <g fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={4.5}>
    <circle cx={-P.olhoX} cy={P.olhoY} r={RAIO_ARO} />
    <circle cx={P.olhoX} cy={P.olhoY} r={RAIO_ARO} />
    <path d={`M ${-P.olhoX + RAIO_ARO} ${P.olhoY - 4} Q 0 ${P.olhoY - 14} ${P.olhoX - RAIO_ARO} ${P.olhoY - 4}`} strokeLinecap="round" />
  </g>
);

export const Cabeca: React.FC<{
  rosto: ParamsRosto | null;
  /** null = sem cabelo. */
  cabelo: EstadoCabelo | null;
  /** Prefixo unico (semente do personagem) para os ids de clipPath. */
  id: string;
  /** Visto de costas: sem rosto (cabeca branca e as mesmas 3 pontas do cabelo). */
  costas?: boolean;
  /** Oculos redondos de cientista (disfarce, ep. 5): aros sobre os olhos, seguem a virada do rosto. */
  oculos?: boolean;
}> = ({ rosto, cabelo, id, costas, oculos }) => {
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
          <Boca p={rosto} idClip={`${idSeguro}-boca`} />
          {oculos ? <Oculos /> : null}
        </g>
      ) : null}
      {/* de costas: so uma faixa fina de cabelo no alto (embaixo das pontas),
          com a borda de baixo em ondas suaves; ja no formato da cabeca */}
      {costas && cabelo ? (
        <>
          <path d={D_TOPO_COSTAS} fill={PALETA.grafiteEscuro} />
          <circle
            r={R}
            fill="none"
            stroke={PALETA.grafite}
            strokeWidth={PROPORCOES.espessura.contornoCabeca}
          />
        </>
      ) : null}
      {cabelo ? <Cabelo estado={cabelo} /> : null}
    </g>
  );
};
