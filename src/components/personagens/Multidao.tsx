import React from "react";
import { PALETA } from "../../estilo/paleta";

// Figuras PARADAS de frente (ep. 6, o cerco): o mesmo seguranca de
// sobretudo e chapeu (Perseguidor) e o mesmo cientista de jaleco e oculos
// (Cientista), sem rosto, sem nenhum movimento. Desenho puro (sem relogio):
// dezenas delas custam pouco, porque nao redesenham a cada quadro. Mesmas
// medidas dos modelos animados; origem no chao, entre os pes.

const PERNAS = (
  <>
    <rect
      x={-34}
      y={-112}
      width={24}
      height={112}
      fill={PALETA.grafiteEscuro}
    />
    <rect x={10} y={-112} width={24} height={112} fill={PALETA.grafiteEscuro} />
  </>
);

export const SegurancaParado: React.FC = () => (
  <g>
    {PERNAS}
    <path
      d="M -62 -330 L 62 -330 L 80 -100 L -80 -100 Z"
      fill={PALETA.grafiteEscuro}
    />
    <line
      x1={0}
      y1={-300}
      x2={0}
      y2={-104}
      stroke={PALETA.grafite}
      strokeWidth={5}
    />
    <ellipse cx={0} cy={-382} rx={44} ry={48} fill={PALETA.grafite} />
    <path d="M -64 -330 L -40 -372 L -18 -330 Z" fill={PALETA.grafiteEscuro} />
    <path d="M 64 -330 L 40 -372 L 18 -330 Z" fill={PALETA.grafiteEscuro} />
    <ellipse cx={0} cy={-418} rx={76} ry={13} fill={PALETA.grafiteEscuro} />
    <path
      d="M -42 -418 L -36 -480 Q 0 -492 36 -480 L 42 -418 Z"
      fill={PALETA.grafiteEscuro}
    />
    <rect x={-41} y={-434} width={82} height={10} fill={PALETA.grafite} />
  </g>
);

const JALECO =
  "M -60 -330 Q -66 -330 -67 -320 L -80 -58 L 80 -58 Q 80 -58 80 -58 L 67 -320 Q 66 -330 60 -330 Z";

export const CientistaParado: React.FC = () => (
  <g>
    {PERNAS}
    {/* bracos soltos ao lado do corpo (mangas brancas) */}
    {[-1, 1].map((l) => (
      <g key={l}>
        <path
          d={`M ${l * 58} -318 L ${l * 76} -150`}
          stroke={PALETA.grafite}
          strokeWidth={36}
          strokeLinecap="round"
        />
        <path
          d={`M ${l * 58} -318 L ${l * 76} -150`}
          stroke={PALETA.branco}
          strokeWidth={24}
          strokeLinecap="round"
        />
        <circle cx={l * 78} cy={-138} r={15} fill={PALETA.grafite} />
      </g>
    ))}
    <path
      d={JALECO}
      fill={PALETA.branco}
      stroke={PALETA.grafite}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M 0 -178 L -20 -56 L 20 -56 Z" fill={PALETA.grafiteEscuro} />
    <line
      x1={0}
      y1={-262}
      x2={0}
      y2={-178}
      stroke={PALETA.grafite}
      strokeWidth={4}
    />
    <path d="M -24 -328 L 0 -262 L 24 -328 Z" fill={PALETA.grafiteEscuro} />
    <path
      d="M -30 -330 L -40 -300 L -2 -260"
      fill="none"
      stroke={PALETA.grafite}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path
      d="M 30 -330 L 40 -300 L 2 -260"
      fill="none"
      stroke={PALETA.grafite}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <ellipse cx={0} cy={-382} rx={44} ry={48} fill={PALETA.grafite} />
    <line
      x1={-6}
      y1={-386}
      x2={6}
      y2={-386}
      stroke={PALETA.grafiteEscuro}
      strokeWidth={5}
    />
    {[-22, 22].map((x) => (
      <ellipse
        key={x}
        cx={x}
        cy={-386}
        rx={16}
        ry={14}
        fill={PALETA.grafiteClaro}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={6}
      />
    ))}
  </g>
);

export type FiguraMultidao = {
  tipo: "seguranca" | "cientista";
  x: number;
  y: number;
  escala: number;
};

const MultidaoBase: React.FC<{ figuras: FiguraMultidao[] }> = ({ figuras }) => (
  <g>
    {figuras.map((f, i) => (
      <g
        key={i}
        transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) scale(${f.escala.toFixed(4)})`}
      >
        {f.tipo === "seguranca" ? <SegurancaParado /> : <CientistaParado />}
      </g>
    ))}
  </g>
);

/** Um grupo de figuras paradas (so redesenha se a lista mudar). */
export const Multidao = React.memo(MultidaoBase);
