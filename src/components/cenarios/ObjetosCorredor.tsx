import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Objetos soltos no corredor (ep. 5), desenhados como "adesivos" em px do
// boneco (a cena poe no chao do corredor 3D com a escala da profundidade, como
// os personagens). Origem no chao, no pe do objeto.
//  - CABIDE de pe (vestiario): haste, tres pes, dois ganchos; pendurados, o
//    JALECO de cientista (branco, contorno grafite, como o dos cientistas) e os
//    OCULOS redondos. Cada um some quando o Teo pega (`jalecoAte`, `oculosAte`).
//  - JALECO SOLTO: o mesmo jaleco voando (gira) e, no chao, amarrotado.
// Mundo comum: grafite e papel (o jaleco e branco como o dos cientistas).

/** Jaleco pendurado pela gola, origem no gancho (px do boneco). */
const D_JALECO =
  "M -30 0 L 30 0 L 82 26 L 96 150 L 74 156 L 70 70 L 66 372 L -66 372 L -70 70 L -74 156 L -96 150 L -82 26 Z";
/** Jaleco amarrotado no chao, origem no chao (px do boneco). */
const D_JALECO_CHAO =
  "M -150 0 C -158 -30 -120 -52 -80 -46 C -60 -78 -10 -70 10 -50 C 40 -82 110 -64 120 -38 C 160 -34 168 -6 150 0 Z";

export const JalecoPendurado: React.FC = () => (
  <g>
    <path d={D_JALECO} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={5} strokeLinejoin="round" />
    {/* abertura da frente e lapelas */}
    <path d="M 0 8 L 0 368" stroke={PALETA.grafite} strokeWidth={4} />
    <path d="M -28 2 L 0 70 L 28 2" fill="none" stroke={PALETA.grafite} strokeWidth={4} strokeLinejoin="round" />
    {/* bolso */}
    <rect x={18} y={120} width={30} height={26} fill="none" stroke={PALETA.grafite} strokeWidth={4} />
  </g>
);

export const JalecoNoChao: React.FC = () => (
  <g>
    <path d={D_JALECO_CHAO} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -70 -20 C -40 -30 -10 -24 10 -34" fill="none" stroke={PALETA.grafite} strokeWidth={4} />
    <path d="M 30 -16 C 60 -26 90 -20 110 -28" fill="none" stroke={PALETA.grafite} strokeWidth={4} />
  </g>
);

/**
 * Jaleco VOANDO (pano, nao placa): corpo aberto que ondula e muda de forma
 * enquanto voa, mangas soltas abanando. `t` = segundos desde que soltou; o
 * pano estala em poses (12/s), como o resto do desenho. Origem no meio do pano.
 */
export const JalecoVoando: React.FC<{ t: number; semente: string }> = ({ t, semente }) => {
  const pose = Math.floor(t * 12);
  const w = (k: number, f: number) => Math.sin(pose * f + k) * 1;
  const j = (k: string) => (random(`${semente}-${k}-${pose}`) - 0.5) * 2;
  // contorno do pano: gola em cima, barra em baixo, lados ondulando
  const e = -78 + 10 * w(0, 1.3);
  const d = 78 + 10 * w(1, 1.1);
  const barra = 150 + 14 * w(2, 1.7);
  const corpo =
    `M ${-30 + 6 * j("a")} -150 Q 0 ${-138 + 8 * w(3, 2)} ${30 + 6 * j("b")} -150 ` +
    `C ${d} -120 ${d - 30 * w(4, 1.5)} -40 ${d + 8 * j("c")} 20 ` +
    `C ${d + 20 * w(5, 1.2)} 80 ${d - 10} 120 ${d + 12 * j("d")} ${barra} ` +
    `C ${40} ${barra - 30 * w(6, 1.9)} ${-20} ${barra + 30 * w(7, 1.4)} ${e + 10 * j("e")} ${barra - 10} ` +
    `C ${e - 16 * w(8, 1.6)} 100 ${e + 20} 40 ${e} -20 ` +
    `C ${e - 12} -80 ${e + 30} -130 ${-30 + 6 * j("a")} -150 Z`;
  // mangas: cada uma um tubo que sai do ombro e abana
  const manga = (lado: 1 | -1, k: number) => {
    const ox = lado * 62;
    const oy = -128;
    const a = ((lado * (60 + 50 * w(k, 1.8)) + 10 * j(`m${k}`)) * Math.PI) / 180;
    const meio = { x: ox + lado * 50 * Math.cos(a * 0.5), y: oy + 60 * Math.sin(a * 0.5) };
    const ponta = { x: ox + lado * 110 * Math.cos(a), y: oy + 110 * Math.sin(Math.abs(a)) - 40 * w(k + 1, 2.1) };
    return `M ${ox} ${oy} Q ${meio.x} ${meio.y} ${ponta.x} ${ponta.y}`;
  };
  const dobra = `M ${-10 + 10 * w(9, 1.3)} -120 C ${20 * w(10, 1.1)} -40 ${-20 * w(11, 1.7)} 40 ${8 * w(12, 1.2)} ${barra - 20}`;
  return (
    <g>
      {[manga(-1, 13), manga(1, 17)].map((m, i) => (
        <g key={i}>
          <path d={m} fill="none" stroke={PALETA.grafite} strokeWidth={54} strokeLinecap="round" />
          <path d={m} fill="none" stroke={PALETA.branco} strokeWidth={44} strokeLinecap="round" />
        </g>
      ))}
      <path d={corpo} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={5} strokeLinejoin="round" />
      <path d={dobra} fill="none" stroke={PALETA.grafite} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/**
 * Jaleco CAIDO POR CIMA de alguem (cobre a cabeca e os ombros como um lencol,
 * mangas penduradas dos lados). Origem no alto da cabeca de quem foi coberto.
 */
export const JalecoCobrindo: React.FC<{ t: number; semente: string }> = ({ t, semente }) => {
  const pose = Math.floor(t * 12);
  const j = (k: string) => (random(`${semente}-${k}-${pose}`) - 0.5) * 2;
  const pano =
    `M -70 40 C -78 -20 -50 -34 0 -34 C 50 -34 78 -20 70 40 ` +
    `C 90 120 96 200 ${104 + 4 * j("a")} 250 Q 70 ${236 + 6 * j("b")} 40 262 Q 0 ${240 + 6 * j("c")} -36 262 ` +
    `Q -70 ${236 + 6 * j("d")} ${-104 + 4 * j("e")} 250 C -96 200 -90 120 -70 40 Z`;
  return (
    <g>
      {[-1, 1].map((l) => (
        <g key={l}>
          <path d={`M ${l * 80} 70 Q ${l * 118} 160 ${l * (110 + 4 * j(`m${l}`))} 250`} fill="none" stroke={PALETA.grafite} strokeWidth={50} strokeLinecap="round" />
          <path d={`M ${l * 80} 70 Q ${l * 118} 160 ${l * (110 + 4 * j(`m${l}`))} 250`} fill="none" stroke={PALETA.branco} strokeWidth={40} strokeLinecap="round" />
        </g>
      ))}
      <path d={pano} fill={PALETA.branco} stroke={PALETA.grafite} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -30 10 C -40 80 -30 160 -46 230" fill="none" stroke={PALETA.grafite} strokeWidth={4} />
      <path d="M 26 0 C 40 90 30 170 50 236" fill="none" stroke={PALETA.grafite} strokeWidth={4} />
    </g>
  );
};

const OculosPendurados: React.FC = () => (
  <g fill="none" stroke={PALETA.grafiteEscuro} strokeWidth={6}>
    {/* pendurados pela haste: os dois aros um pouco tortos */}
    <path d="M 0 0 L -6 34" strokeLinecap="round" />
    <circle cx={-26} cy={56} r={22} />
    <circle cx={22} cy={60} r={22} />
    <path d="M -4 52 Q 0 46 0 56" strokeLinecap="round" />
  </g>
);

/** Cabide de pe com o jaleco e os oculos (px do boneco, origem no chao). */
export const Cabide: React.FC<{
  alturaPx: number;
  semente: string;
  traco: EstiloLinha;
  comJaleco: boolean;
  comOculos: boolean;
}> = ({ alturaPx: h, semente, traco, comJaleco, comOculos }) => {
  const topo = -h;
  return (
    <g>
      {/* tres pes, a haste, a bola do topo e os dois ganchos (um traco cada) */}
      <LinhaLapis d={`M 0 ${-30} L -90 0`} semente={`${semente}-pe-e`} estilo={traco} cor={PALETA.grafiteEscuro} />
      <LinhaLapis d={`M 0 ${-30} L 90 0`} semente={`${semente}-pe-d`} estilo={traco} cor={PALETA.grafiteEscuro} />
      <LinhaLapis d={`M 0 ${-30} L 14 -8`} semente={`${semente}-pe-m`} estilo={traco} cor={PALETA.grafiteEscuro} />
      <LinhaLapis d={`M 0 ${-30} L 0 ${topo + 20}`} semente={`${semente}-haste`} estilo={traco} cor={PALETA.grafiteEscuro} />
      <circle cx={0} cy={topo + 10} r={14} fill={PALETA.grafiteEscuro} />
      <LinhaLapis
        d={`M 0 ${topo + 60} C 40 ${topo + 40} 70 ${topo + 30} 74 ${topo + 54}`}
        semente={`${semente}-gancho-d`}
        estilo={traco}
        cor={PALETA.grafiteEscuro}
      />
      <LinhaLapis
        d={`M 0 ${topo + 60} C -40 ${topo + 40} -70 ${topo + 30} -74 ${topo + 54}`}
        semente={`${semente}-gancho-e`}
        estilo={traco}
        cor={PALETA.grafiteEscuro}
      />
      {comJaleco ? (
        <g transform={`translate(74 ${topo + 50})`}>
          <JalecoPendurado />
        </g>
      ) : null}
      {comOculos ? (
        <g transform={`translate(-74 ${topo + 52})`}>
          <OculosPendurados />
        </g>
      ) : null}
    </g>
  );
};
