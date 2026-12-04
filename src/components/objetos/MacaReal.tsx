import React from "react";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { DesenhoStoryboard, noPalco } from "../traco/Desenho";

// A maca que o desenho virou: objeto REAL, sem olhos e sem traco de lapis.
// Volume chapado (HISTORIA.md, regra 2): tom escuro de base, tom de luz
// deslocado para cima/esquerda, brilho, sombra chapada no papel.
// Sai do papel: comeca deitada no plano da folha (mesma forma do desenho),
// salta levantando ate ficar em pe, e pousa com um achatamento elastico.
// Mesmo sistema de coordenadas do desenho da maca (src/desenhos/maca.ts).

export type RealStoryboard = {
  /** Instante em que sai do papel (o desenho some nesse instante: use `someEm` igual). */
  em: number;
  saltoSegundos: number;
  /** Altura do salto (px do desenho). */
  alturaPx: number;
  /** Fracao do salto usada para "levantar" do plano da folha ate ficar em pe. */
  levantar: number;
  /** Estica no voo (0-1, deformacao maxima). */
  esticar: number;
  pouso: { limite: number; frequencia: number; amortecimento: number };
};

const CORPO =
  "M 0 -92 C -40 -128 -140 -112 -138 -22 C -136 58 -82 120 -32 112 C -14 110 -7 103 0 103 C 7 103 14 110 32 112 C 82 120 136 58 138 -22 C 140 -112 40 -128 0 -92 Z";
const CABINHO = "M -2 -94 C 0 -118 5 -138 14 -156";
const FOLHA = "M 8 -126 C 28 -160 68 -162 88 -142 C 66 -122 32 -116 8 -126 Z";
/** Base da maca (onde ela encosta no papel), em coords do desenho. */
export const BASE_Y = 112;
/** Centro visual da maca (coords do desenho, origem no centro do desenho): para pegar e segurar. */
export const CENTRO_MACA = { x: 0, y: 8 };
const RAIO_SOMBRA = 100;

// Mordida: tres circulos na borda esquerda-baixa (lado do rosto do Teo, longe
// do brilho). A maca e 100% REAL por dentro: o buraco nao mostra o fundo, mostra
// polpa creme, com sombra de profundidade, miolo e duas sementes. Tudo e filho da
// maca (herda posicao, escala e rotacao) e fica DENTRO do contorno dela (clip do corpo).
const CORTE = [
  { x: -118, y: -5, r: 54 },
  { x: -126, y: 44, r: 60 },
  { x: -112, y: 94, r: 46 },
];
/** Linha da casca entre o vermelho e a polpa (borda dos dentes). */
const LINHA_CASCA_PX = 5;
/** Polpa clara: circulos menores, puxados para fora; sobra uma meia-lua de sombra do lado de dentro. */
const POLPA_RECUO_PX = 9;
const POLPA_DESLOCA_X = -7;
const POLPA = CORTE.map((c) => ({ x: c.x + POLPA_DESLOCA_X, y: c.y, r: c.r - POLPA_RECUO_PX }));
/** Miolo (amendoa mais escura) e sementes, dentro da polpa. */
const MIOLO = "M -104 8 C -89 20 -89 68 -104 80 C -119 68 -119 20 -104 8 Z";
const SEMENTE = "M 0 -9 C 5 -3 6 4 0 8 C -6 4 -5 -3 0 -9 Z";
const SEMENTES = [
  { x: -104, y: 32, giro: -8 },
  { x: -103, y: 58, giro: 10 },
];
/** Borda externa da polpa (onde o contorno da maca passa pela mordida): separa do fundo. */
const BORDA_POLPA_PX = 8;

/**
 * A maca real com a BASE em (0, 0), em coords do desenho (a escala fica com
 * quem chama). `mordida`: com a mordida (polpa, miolo e sementes por dentro).
 */
export const MacaForma: React.FC<{ id: string; mordida?: boolean }> = ({
  id,
  mordida = false,
}) => {
  // id unico por instancia: o recorte nunca aponta para o clipPath de outra maca
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const idLimpo = `${id.replace(/[^a-zA-Z0-9_-]/g, "_")}-${uid}`;
  const idClip = `maca-corpo-${idLimpo}`;
  const idPolpa = `maca-polpa-${idLimpo}`;
  return (
    <g transform={`translate(0 ${-BASE_Y})`}>
      <defs>
        <clipPath id={idClip}>
          <path d={CORPO} />
        </clipPath>
        {mordida ? (
          <clipPath id={idPolpa}>
            {POLPA.map((c, k) => (
              <circle key={k} cx={c.x} cy={c.y} r={c.r} />
            ))}
          </clipPath>
        ) : null}
      </defs>
      <g>
        {/* cabinho e folha atras do corpo */}
        <path
          d={CABINHO}
          fill="none"
          stroke={PALETA.grafiteEscuro}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path d={FOLHA} fill={PALETA.realFolha} />
        {/* volume: base escura + luz deslocada para cima/esquerda */}
        <path d={CORPO} fill={PALETA.realVermelhoEscuro} />
        <g clipPath={`url(#${idClip})`}>
          <path
            d={CORPO}
            fill={PALETA.realVermelho}
            transform="translate(-16 -12) scale(0.92)"
          />
          <ellipse
            cx={-70}
            cy={-48}
            rx={26}
            ry={13}
            transform="rotate(-35 -70 -48)"
            fill={PALETA.realVermelhoClaro}
          />
          <ellipse
            cx={-84}
            cy={-62}
            rx={8}
            ry={5}
            transform="rotate(-35 -84 -62)"
            fill={PALETA.branco}
          />
          {mordida ? (
            // dentro do clip do corpo: nada da mordida sai do contorno da maca
            <g>
              {/* linha da casca (borda dos dentes); a uniao de baixo esconde os arcos internos */}
              {CORTE.map((c, k) => (
                <circle
                  key={`casca-${k}`}
                  cx={c.x}
                  cy={c.y}
                  r={c.r + LINHA_CASCA_PX}
                  fill={PALETA.realVermelhoEscuro}
                />
              ))}
              {/* sombra da polpa: a profundidade do buraco, do lado de dentro */}
              {CORTE.map((c, k) => (
                <circle
                  key={`sombra-${k}`}
                  cx={c.x}
                  cy={c.y}
                  r={c.r}
                  fill={PALETA.realPolpaSombra}
                />
              ))}
              <g clipPath={`url(#${idPolpa})`}>
                {/* polpa clara */}
                <rect x={-200} y={-200} width={400} height={400} fill={PALETA.realPolpa} />
                {/* borda externa da polpa, onde o contorno da maca passa */}
                <path
                  d={CORPO}
                  fill="none"
                  stroke={PALETA.realPolpaSombra}
                  strokeWidth={BORDA_POLPA_PX}
                />
                {/* miolo e sementes */}
                <path d={MIOLO} fill={PALETA.realMiolo} />
                {SEMENTES.map((sd, k) => (
                  <path
                    key={`semente-${k}`}
                    d={SEMENTE}
                    transform={`translate(${sd.x} ${sd.y}) rotate(${sd.giro})`}
                    fill={PALETA.realSemente}
                  />
                ))}
              </g>
            </g>
          ) : null}
        </g>
        {/* covinha do topo */}
        <path
          d="M -24 -97 Q 0 -84 24 -97"
          fill="none"
          stroke={PALETA.realVermelhoEscuro}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

/** Onde a maca pousada fica (palco): base e centro. */
export const macaPousada = (b: DesenhoStoryboard) => {
  const base = noPalco(b, { x: 0, y: BASE_Y });
  return {
    base,
    centro: { x: base.x, y: base.y - (BASE_Y - CENTRO_MACA.y) * b.escala },
  };
};

export const MacaReal: React.FC<{
  real: RealStoryboard;
  desenho: DesenhoStoryboard;
  /** Some da mesa neste instante (ex.: o Teo pegou). */
  ate?: number;
  mordida?: boolean;
}> = ({ real: r, desenho: b, ate, mordida = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < r.em || (ate !== undefined && t >= ate)) return null;

  const plano = b.plano ?? 1;
  const u = clamp01((t - r.em) / r.saltoSegundos);
  // altura do salto (parabola) e "levantar" do plano da folha ate em pe
  const h = 4 * u * (1 - u);
  const sobe = -r.alturaPx * h;
  const deitada = lerp(plano, 1, suave(u / Math.max(0.01, r.levantar)));
  // estica nas partes rapidas do voo; no pouso, achata e oscila
  const voo = u < 1 ? r.esticar * Math.abs(1 - 2 * u) * Math.min(1, u * 6) : 0;
  const pouso = pulsoElastico(
    t - r.em - r.saltoSegundos,
    -r.pouso.limite,
    r.pouso.frequencia,
    r.pouso.amortecimento,
  );
  const [sx, sy] = escalaDeformacao(voo + pouso);

  // a base fica onde estava a parte de baixo do desenho na folha
  const { base } = macaPousada(b);
  const sombraEscala = 1 - 0.5 * h;

  return (
    <g>
      {/* sombra chapada no papel */}
      <ellipse
        cx={base.x}
        cy={base.y}
        rx={RAIO_SOMBRA * b.escala * sombraEscala}
        ry={RAIO_SOMBRA * b.escala * plano * 0.5 * sombraEscala}
        fill={PALETA.papelSombra}
      />
      <g
        transform={`translate(${base.x} ${base.y + sobe * b.escala}) scale(${b.escala * sx} ${b.escala * sy * deitada})`}
      >
        <MacaForma id={b.semente} mordida={mordida} />
      </g>
    </g>
  );
};
