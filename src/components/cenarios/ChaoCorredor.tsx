import React from "react";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { DESENHOS } from "../../desenhos";
import { RUA_MOLDURA } from "../../desenhos/rua";
import { PALETA } from "../../estilo/paleta";
import {
  Desenho,
  DesenhoStoryboard,
  estadoLapis,
  useAmostras,
} from "../traco/Desenho";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { PontaLapis } from "../traco/PontaLapis";
import { RuaNoite, RuaNoiteStoryboard } from "./RuaNoite";

// O ultimo traco (ep. 7, cena 3): o chao do corredor visto de CIMA (placas
// `papelSombra` com juntas a lapis), o braco do Teo entrando pelo pe da tela
// com o toquinho riscando a RUA dele (desenho `rua`, a assinatura da serie:
// contorno fecha, vermelho, fervura) e o braco de um seguranca descendo do
// alto para agarra-lo. Quando o desenho sai do chao (`someEm`), no lugar
// dele abre-se a PASSAGEM: um buraco no chao com a rua a noite la embaixo,
// como uma janela. O lapis perde a ponta em `lapis.semPontaEm` (sobra o toco
// de 1, sem ponta). Mundo comum parado; so o desenho magico ferve.

type Pt = { x: number; y: number };

export type ChaoStoryboard = {
  semente: string;
  /** Lado das placas do piso (px do palco). */
  placaPx: number;
  traco: EstiloLinha;
  /** O desenho da rua no chao (nome fixo: `rua`). */
  desenho: DesenhoStoryboard;
  /** O toquinho perde a ponta neste instante (o ultimo traco gastou a ponta). */
  semPontaEm?: number;
  /** O braco do Teo: do ombro (fora da tela) ate a mao, que segura o lapis. */
  braco: { ombro: Pt; larguraPx: number; maoRaioPx: number };
  /** O braco do seguranca: desce do ombro (fora da tela) ate `para` e recua. */
  agarra?: {
    ombro: Pt;
    de: Pt;
    para: Pt;
    em: number;
    segundos: number;
    recuaEm: number;
    recuaSegundos: number;
    larguraPx: number;
    maoRaioPx: number;
  };
  /** A passagem: abre em `em` (em `abreSegundos`) com a rua a noite dentro. */
  passagem: {
    em: number;
    abreSegundos: number;
    /** Parte da rua (palco da rua) que aparece no buraco, esticada nele. */
    regiao: { x: number; y: number; largura: number; altura: number };
    /** A espessura do chao cortado (px), vista na borda. */
    bordaPx: number;
    ruaNoite: RuaNoiteStoryboard;
  };
};

const PisoBase: React.FC<{ c: ChaoStoryboard }> = ({ c }) => {
  const linhas: React.ReactNode[] = [];
  const L = c.placaPx;
  for (let x = -2 * L; x < 1080 + 2 * L; x += L)
    linhas.push(
      <LinhaLapis
        key={`v${x}`}
        d={`M ${x} -1200 L ${x} 3100`}
        semente={`${c.semente}-v${x}`}
        estilo={c.traco}
        cor={PALETA.grafiteClaro}
      />,
    );
  for (let y = -4 * L; y < 1920 + 4 * L; y += L)
    linhas.push(
      <LinhaLapis
        key={`h${y}`}
        d={`M -1000 ${y} L 2080 ${y}`}
        semente={`${c.semente}-h${y}`}
        estilo={c.traco}
        cor={PALETA.grafiteClaro}
      />,
    );
  return (
    <g>
      <rect x={-1000} y={-1200} width={3080} height={4300} fill={PALETA.papelSombra} />
      {linhas}
    </g>
  );
};
const Piso = React.memo(PisoBase);

/**
 * Um braco de cima: a manga do ombro ate a mao (traco grosso) e a mao
 * redonda. `aberta`: a mao do seguranca, aberta para agarrar (palma clara com
 * contorno, quatro dedos e o polegar na direcao do braco) e o punho da manga.
 */
const Braco: React.FC<{
  ombro: Pt;
  mao: Pt;
  largura: number;
  raio: number;
  manga: string;
  maoCor: string;
  aberta?: boolean;
}> = ({ ombro, mao, largura, raio, manga, maoCor, aberta = false }) => {
  if (aberta) {
    const ang = (Math.atan2(mao.y - ombro.y, mao.x - ombro.x) * 180) / Math.PI;
    const r = raio;
    const contorno = { stroke: PALETA.grafiteEscuro, strokeWidth: 6, strokeLinejoin: "round" as const };
    return (
      <g>
        <path
          d={`M ${ombro.x} ${ombro.y} L ${mao.x} ${mao.y}`}
          stroke={manga}
          strokeWidth={largura}
          strokeLinecap="butt"
        />
        <g transform={`translate(${mao.x} ${mao.y}) rotate(${ang})`}>
          {/* o punho da manga (a camisa por baixo do sobretudo) */}
          <rect x={-r * 1.05} y={-largura * 0.42} width={r * 0.45} height={largura * 0.84} fill={PALETA.grafiteClaro} {...contorno} />
          {/* os dedos abertos para a frente e o polegar de lado */}
          {[-0.6, -0.2, 0.2, 0.6].map((f, i) => (
            <rect
              key={i}
              x={r * 0.2}
              y={f * r - r * 0.17}
              width={r * (1.25 - Math.abs(f) * 0.35)}
              height={r * 0.34}
              rx={r * 0.17}
              fill={maoCor}
              {...contorno}
            />
          ))}
          <rect x={-r * 0.1} y={-r * 1.25} width={r * 0.34} height={r * 0.8} rx={r * 0.17} transform={`rotate(-35 ${r * 0.07} ${-r * 0.85})`} fill={maoCor} {...contorno} />
          {/* a palma */}
          <ellipse cx={0} cy={0} rx={r * 0.75} ry={r * 0.82} fill={maoCor} {...contorno} />
        </g>
      </g>
    );
  }
  return (
  <g>
    <path
      d={`M ${ombro.x} ${ombro.y} L ${mao.x} ${mao.y}`}
      stroke={PALETA.grafiteEscuro}
      strokeWidth={largura + 8}
      strokeLinecap="round"
    />
    <path
      d={`M ${ombro.x} ${ombro.y} L ${mao.x} ${mao.y}`}
      stroke={manga}
      strokeWidth={largura}
      strokeLinecap="round"
    />
    <circle
      cx={mao.x}
      cy={mao.y}
      r={raio}
      fill={maoCor}
      stroke={PALETA.grafiteEscuro}
      strokeWidth={5}
    />
  </g>
  );
};

export const ChaoCorredor: React.FC<{ chao: ChaoStoryboard; t: number }> = ({
  chao: c,
  t,
}) => {
  const dados = DESENHOS.rua;
  const amostras = useAmostras(dados);
  const d = c.desenho;
  const lapis = estadoLapis(amostras, d, t);
  const semPonta = c.semPontaEm !== undefined && t >= c.semPontaEm;
  // o buraco: a moldura do desenho, no palco
  const P = c.passagem;
  const w = RUA_MOLDURA.largura * d.escala;
  const h = RUA_MOLDURA.altura * d.escala * (d.plano ?? 1);
  const abre =
    t < P.em ? 0 : suave(clamp01((t - P.em) / Math.max(1e-3, P.abreSegundos)));
  const hb = h * abre;
  const id = `passagem-${c.semente}`;
  const R = P.regiao;
  const A = c.agarra;
  let maoSeg: Pt | null = null;
  if (A && t >= A.em) {
    const vai = suave(clamp01((t - A.em) / Math.max(1e-3, A.segundos)));
    const volta = suave(
      clamp01((t - A.recuaEm) / Math.max(1e-3, A.recuaSegundos)),
    );
    const u = vai * (1 - volta);
    maoSeg = { x: lerp(A.de.x, A.para.x, u), y: lerp(A.de.y, A.para.y, u) };
  }
  return (
    <g>
      <Piso c={c} />
      {abre > 0 ? (
        <g>
          <defs>
            <clipPath id={id}>
              <rect x={d.x - w / 2} y={d.y - hb / 2} width={w} height={hb} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id})`}>
            <g
              transform={`translate(${d.x - w / 2} ${d.y - h / 2}) scale(${w / R.largura} ${h / R.altura}) translate(${-R.x} ${-R.y})`}
            >
              {/* fundo opaco (o papel do Palco da cena 4): o piso nao aparece por baixo da rua */}
              <rect
                x={R.x - R.largura}
                y={R.y - R.altura}
                width={R.largura * 3}
                height={R.altura * 3}
                fill={PALETA.papel}
              />
              <RuaNoite noite={P.ruaNoite} id={`${id}-rua`} />
            </g>
            {/* a espessura do chao cortado: a borda de cima e a da esquerda */}
            <path
              d={`M ${d.x - w / 2} ${d.y - hb / 2} L ${d.x + w / 2} ${d.y - hb / 2} L ${d.x + w / 2 - P.bordaPx} ${d.y - hb / 2 + P.bordaPx} L ${d.x - w / 2 + P.bordaPx} ${d.y - hb / 2 + P.bordaPx} Z`}
              fill={PALETA.grafite}
            />
            <path
              d={`M ${d.x - w / 2} ${d.y - hb / 2} L ${d.x - w / 2 + P.bordaPx} ${d.y - hb / 2 + P.bordaPx} L ${d.x - w / 2 + P.bordaPx} ${d.y + hb / 2} L ${d.x - w / 2} ${d.y + hb / 2} Z`}
              fill={PALETA.grafiteEscuro}
            />
          </g>
          <rect
            x={d.x - w / 2}
            y={d.y - hb / 2}
            width={w}
            height={hb}
            fill="none"
            stroke={PALETA.grafiteEscuro}
            strokeWidth={8}
          />
        </g>
      ) : null}
      <Desenho dados={dados} desenho={d} desenharLapis={false} />
      {lapis && d.lapis ? (
        <>
          <PontaLapis
            x={lapis.ponta.x}
            y={lapis.ponta.y}
            anguloGraus={lapis.anguloGraus}
            comprimento={lapis.comprimento}
            escala={d.lapis.escala}
            semPonta={semPonta}
          />
          <Braco
            ombro={c.braco.ombro}
            mao={lapis.pegada}
            largura={c.braco.larguraPx}
            raio={c.braco.maoRaioPx}
            manga={PALETA.grafite}
            maoCor={PALETA.branco}
          />
        </>
      ) : null}
      {A && maoSeg ? (
        <Braco
          ombro={A.ombro}
          mao={maoSeg}
          largura={A.larguraPx}
          raio={A.maoRaioPx}
          manga={PALETA.grafiteEscuro}
          maoCor={PALETA.grafiteClaro}
          aberta
        />

      ) : null}
    </g>
  );
};
