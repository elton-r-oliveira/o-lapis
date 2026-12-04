import React from "react";
import { PALETA } from "../../estilo/paleta";
import { bracoFK, doisOssosIK, pathMembro, Ponto } from "./membros";
import { PoseValores } from "./poses";
import { PROPORCOES as PR } from "./proporcoes";
import { Cabeca } from "./rosto/Cabeca";
import { EstadoCabelo } from "./rosto/Cabelo";
import { ParamsRosto } from "./rosto/estados";

// Desenho do boneco a partir de valores JA resolvidos (pose, rosto, idle).
// Nenhuma animacao aqui: quem calcula os valores no frame e Boneco.tsx.
// Origem no chao, entre os pes.

export type EstadoBoneco = {
  pose: PoseValores;
  rosto: ParamsRosto | null;
  /** null = sem cabelo (perseguidores). */
  cabelo: EstadoCabelo | null;
  /** Subida dos ombros/cabeca pela respiracao (px). */
  respiracao: number;
  /** Deformacao [sx, sy], pivo nos pes. */
  deformacao: [number, number];
  /**
   * Figurino (HISTORIA.md regra 5): perseguidores sao o mesmo boneco de
   * sobretudo e chapeu. `virar` (-1..1): sem rosto, a cabeca vira pela copa
   * e pela aba do chapeu e pela gola.
   */
  figurino?: { tipo: "sobretudo"; virar: number } | null;
};

const CORES = {
  moletom: PALETA.grafite,
  calca: PALETA.grafiteEscuro,
  sapato: PALETA.grafiteEscuro,
  pele: PALETA.branco,
  contorno: PALETA.grafite,
};

const T = PR.tronco;

// Moletom: trapezio com ombros arredondados. Origem no quadril; base um pouco
// abaixo do quadril para cobrir o cos da calca.
const pathTronco = (
  altura: number,
  barraY: number = T.barraAbaixoQuadril,
  b: number = T.meiaLarguraBarra,
) => {
  const o = T.meiaLarguraOmbros;
  const r = T.raioOmbro;
  return [
    `M ${-b} ${barraY}`,
    `L ${b} ${barraY}`,
    `L ${o} ${-altura + r}`,
    `Q ${o} ${-altura} ${o - r} ${-altura}`,
    `L ${-o + r} ${-altura}`,
    `Q ${-o} ${-altura} ${-o} ${-altura + r}`,
    "Z",
  ].join(" ");
};

// Sobretudo e chapeu dos perseguidores (sobre o mesmo boneco).
const SOBRETUDO = { barraAbaixoQuadril: 150, meiaLarguraBarra: 80 };
const R_CAB = PR.cabecaRaio;

/** Gola levantada: o lado para onde a cabeca vira sobe mais. */
const Gola: React.FC<{ altura: number; virar: number }> = ({
  altura,
  virar: v,
}) => {
  const o = T.meiaLarguraOmbros;
  const y = -altura;
  const sobe = (lado: number) =>
    46 + (Math.sign(v) === lado ? 26 * Math.abs(v) : 0);
  return (
    <>
      <path
        d={`M ${-o + 4} ${y + 6} L ${-o * 0.55 + 10 * v} ${y - sobe(-1)} L ${-o * 0.15} ${y + 6} Z`}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M ${o - 4} ${y + 6} L ${o * 0.55 + 10 * v} ${y - sobe(1)} L ${o * 0.15} ${y + 6} Z`}
        fill={PALETA.grafiteEscuro}
      />
      {/* abertura do casaco */}
      <line
        x1={8 * v}
        y1={y + 30}
        x2={10 * v}
        y2={SOBRETUDO.barraAbaixoQuadril - 4}
        stroke={PALETA.grafite}
        strokeWidth={6}
      />
    </>
  );
};

/** Chapeu sobre a cabeca (origem no centro dela). Copa e aba deslizam ao virar. */
const Chapeu: React.FC<{ virar: number }> = ({ virar: v }) => {
  const R = R_CAB;
  const av = Math.abs(v);
  const dx = 0.42 * R * v;
  const abaY = -R * 0.62;
  const copaW = R * 0.78;
  return (
    <g>
      <ellipse
        cx={0.2 * R * v}
        cy={abaY}
        rx={R * (1.42 - 0.22 * av)}
        ry={R * 0.16}
        fill={PALETA.grafiteEscuro}
      />
      <path
        d={`M ${dx - copaW} ${abaY} L ${dx - copaW * 0.88} ${abaY - R * 0.82} Q ${dx} ${abaY - R * 0.98} ${dx + copaW * 0.88} ${abaY - R * 0.82} L ${dx + copaW} ${abaY} Z`}
        fill={PALETA.grafiteEscuro}
      />
      <rect
        x={dx - copaW * 0.98}
        y={abaY - R * 0.24}
        width={copaW * 1.96}
        height={R * 0.14}
        fill={PALETA.grafite}
      />
    </g>
  );
};

const Braco: React.FC<{
  ombro: Ponto;
  angulo: number;
  dobra: number;
  /** Alcancar um ponto (coords do tronco) com IK; peso 0 = so a pose, 1 = no alvo. */
  alvo?: { pt: Ponto; peso: number };
  /** Lado para onde o cotovelo dobra no IK (-1 esquerda da tela, +1 direita). */
  lado: 1 | -1;
  /** clipPath do tronco: a separacao so aparece onde o braco passa sobre o moletom. */
  clipSeparacao: string | null;
  /** Objeto na mao (ex.: lapis), desenhado no referencial do antebraco: origem na mao, +y = do cotovelo para a mao. Fica por baixo do punho. */
  naMao?: (rotacaoAntebracoGraus: number) => React.ReactNode;
  cor: string;
}> = ({ ombro, angulo, dobra, alvo, lado, clipSeparacao, naMao, cor }) => {
  const fk = bracoFK(ombro, angulo, dobra, PR.braco, PR.antebraco);
  let { cotovelo, mao } = fk;
  if (alvo && alvo.peso > 0) {
    mao = {
      x: fk.mao.x + (alvo.pt.x - fk.mao.x) * alvo.peso,
      y: fk.mao.y + (alvo.pt.y - fk.mao.y) * alvo.peso,
    };
    cotovelo = doisOssosIK(ombro, mao, PR.braco, PR.antebraco, lado);
    // fora de alcance: a mao fica na ponta do braco esticado
    const dx = mao.x - ombro.x;
    const dy = mao.y - ombro.y;
    const d = Math.hypot(dx, dy);
    const max = PR.braco + PR.antebraco;
    if (d > max)
      mao = { x: ombro.x + (dx / d) * max, y: ombro.y + (dy / d) * max };
  }
  // Separacao do tronco (mesma cor do moletom): contorno cor de papel por baixo
  // SO do antebraco (metade final da curva, que passa pelo cotovelo em t = 0.5),
  // com ponta reta no cotovelo para nao morder o moletom perto da axila.
  const ctrl = {
    x: 2 * cotovelo.x - (ombro.x + mao.x) / 2,
    y: 2 * cotovelo.y - (ombro.y + mao.y) / 2,
  };
  const ctrlAntebraco = { x: (ctrl.x + mao.x) / 2, y: (ctrl.y + mao.y) / 2 };
  const rotAntebraco =
    (Math.atan2(mao.y - cotovelo.y, mao.x - cotovelo.x) * 180) / Math.PI - 90;
  return (
    <>
      {clipSeparacao ? (
        <path
          d={`M ${cotovelo.x} ${cotovelo.y} Q ${ctrlAntebraco.x} ${ctrlAntebraco.y} ${mao.x} ${mao.y}`}
          fill="none"
          stroke={PALETA.papel}
          strokeWidth={PR.espessura.braco + PR.espessura.separacao * 2}
          strokeLinecap="butt"
          clipPath={`url(#${clipSeparacao})`}
        />
      ) : null}
      <path
        d={pathMembro(ombro, cotovelo, mao)}
        fill="none"
        stroke={cor}
        strokeWidth={PR.espessura.braco}
        strokeLinecap="round"
      />
      {naMao ? (
        <g transform={`translate(${mao.x} ${mao.y}) rotate(${rotAntebraco})`}>
          {naMao(rotAntebraco)}
        </g>
      ) : null}
      <circle
        cx={mao.x}
        cy={mao.y}
        r={PR.mao}
        fill={CORES.pele}
        stroke={CORES.contorno}
        strokeWidth={PR.espessura.contornoMao}
      />
    </>
  );
};

const Perna: React.FC<{ quadril: Ponto; pe: Ponto; lado: 1 | -1 }> = ({
  quadril,
  pe,
  lado,
}) => {
  // a perna termina no tornozelo (acima do chao), o sapato fica por baixo
  const tornozelo: Ponto = { x: pe.x, y: pe.y - PR.pe.ry };
  const joelho = doisOssosIK(quadril, tornozelo, PR.coxa, PR.canela, lado);
  return (
    <>
      <path
        d={pathMembro(quadril, joelho, tornozelo)}
        fill="none"
        stroke={CORES.calca}
        strokeWidth={PR.espessura.perna}
        strokeLinecap="round"
      />
      <ellipse
        cx={pe.x + lado * PR.pe.avanco}
        cy={pe.y - PR.pe.ry}
        rx={PR.pe.rx}
        ry={PR.pe.ry}
        fill={CORES.sapato}
      />
    </>
  );
};

/**
 * camada: "tudo" (padrao); "corpo" = tudo menos os bracos; "bracos" = so os
 * bracos. Use as duas ultimas para por o corpo atras de uma mesa e os bracos na frente.
 */
export type CamadaBoneco = "tudo" | "corpo" | "bracos";

export const BonecoVisual: React.FC<{
  estado: EstadoBoneco;
  id: string;
  camada?: CamadaBoneco;
  /** Mao direita da tela alcancando um ponto (coords do boneco, origem nos pes). */
  alvoMaoD?: { pt: Ponto; peso: number };
  /** false = sem a linha cor de papel entre braco e moletom (ex.: bracos sobre uma mesa, tronco escondido). */
  separacao?: boolean;
  /** Objeto na mao direita da tela (ver Braco.naMao). */
  naMaoD?: (rotacaoAntebracoGraus: number) => React.ReactNode;
  /** true = braco esquerdo da tela desenhado NA FRENTE da cabeca (mao na boca). */
  maoENaFrente?: boolean;
  /** Corrida de lado: os dois joelhos dobram para este lado (+1/-1, no boneco). Ausente = para fora. */
  joelhos?: 1 | -1;
  /** Algo preso a cabeca (ex.: suor), origem no centro dela; recebe a rotacao acumulada (graus) e o raio. */
  naCabeca?: (rotacaoGraus: number, raio: number) => React.ReactNode;
}> = ({
  estado,
  id,
  camada = "tudo",
  alvoMaoD,
  separacao = true,
  naMaoD,
  maoENaFrente = false,
  joelhos,
  naCabeca,
}) => {
  const corpo = camada !== "bracos";
  const uid = React.useId();
  const clipTronco = `${id}-tronco-${camada}-${uid}`.replace(
    /[^a-zA-Z0-9_-]/g,
    "_",
  );
  const bracos = camada !== "corpo";
  const { pose, rosto, cabelo, respiracao, deformacao } = estado;
  const fig = estado.figurino ?? null;
  const corRoupa = fig ? PALETA.grafiteEscuro : CORES.moletom;
  const quadril: Ponto = {
    x: pose.quadrilX,
    y: -PR.quadrilAltura + pose.quadrilY,
  };
  // respiracao: o tronco estica um pouco para cima e leva ombros e cabeca junto
  const altura = T.altura + respiracao;
  // sobretudo: desce ate o joelho e abre um pouco na barra
  const dTronco = fig
    ? pathTronco(
        altura,
        SOBRETUDO.barraAbaixoQuadril,
        SOBRETUDO.meiaLarguraBarra,
      )
    : pathTronco(altura);
  const ombroY = -altura + PR.ombro.recuoY;
  const ombroX = T.meiaLarguraOmbros - PR.ombro.recuoX;
  const topoPescoco = -altura;
  const centroCabeca =
    topoPescoco - PR.pescoco - PR.cabecaRaio + PR.cabecaSobrePescoco;

  // alvo da mao no espaco do tronco (desfaz deformacao, quadril e rotacao)
  let alvoTronco: { pt: Ponto; peso: number } | undefined;
  if (alvoMaoD) {
    const lx = alvoMaoD.pt.x / deformacao[0] - quadril.x;
    const ly = alvoMaoD.pt.y / deformacao[1] - quadril.y;
    const r = (-pose.tronco * Math.PI) / 180;
    alvoTronco = {
      pt: {
        x: lx * Math.cos(r) - ly * Math.sin(r),
        y: lx * Math.sin(r) + ly * Math.cos(r),
      },
      peso: alvoMaoD.peso,
    };
  }

  const bracoE = (
    <Braco
      clipSeparacao={separacao ? clipTronco : null}
      ombro={{ x: -ombroX, y: ombroY }}
      angulo={pose.ombroE}
      dobra={pose.cotoveloE}
      lado={-1}
      cor={corRoupa}
    />
  );

  return (
    <g transform={`scale(${deformacao[0]} ${deformacao[1]})`}>
      {corpo ? (
        <>
          {/* pernas e cos da calca */}
          <Perna
            quadril={{ x: quadril.x - PR.quadrilLargura, y: quadril.y }}
            pe={{ x: pose.peEX, y: -pose.peEY }}
            lado={joelhos ?? -1}
          />
          <Perna
            quadril={{ x: quadril.x + PR.quadrilLargura, y: quadril.y }}
            pe={{ x: pose.peDX, y: -pose.peDY }}
            lado={joelhos ?? 1}
          />
          <rect
            x={quadril.x - PR.quadrilLargura - PR.cos.folgaX}
            y={quadril.y - PR.cos.acimaQuadril}
            width={(PR.quadrilLargura + PR.cos.folgaX) * 2}
            height={PR.cos.altura}
            rx={PR.cos.raio}
            fill={CORES.calca}
          />
        </>
      ) : null}
      {/* tronco, bracos e cabeca giram juntos no quadril */}
      <g
        transform={`translate(${quadril.x} ${quadril.y}) rotate(${pose.tronco})`}
      >
        {corpo ? (
          <>
            <line
              x1={0}
              y1={topoPescoco + 4}
              x2={0}
              y2={centroCabeca}
              stroke={CORES.contorno}
              strokeWidth={PR.espessura.pescoco}
            />
            <path d={dTronco} fill={corRoupa} />
            {fig ? <Gola altura={altura} virar={fig.virar} /> : null}
          </>
        ) : null}
        {bracos ? (
          <>
            <clipPath id={clipTronco}>
              <path d={dTronco} />
            </clipPath>
            {maoENaFrente ? null : bracoE}
            <Braco
              clipSeparacao={separacao ? clipTronco : null}
              ombro={{ x: ombroX, y: ombroY }}
              angulo={pose.ombroD}
              dobra={pose.cotoveloD}
              alvo={alvoTronco}
              naMao={naMaoD}
              // cotovelo baixo, perto do corpo (postura de escrever)
              lado={-1}
              cor={corRoupa}
            />
          </>
        ) : null}
        {/* cabeca: pivo na base do pescoco */}
        {corpo ? (
          <g transform={`translate(0 ${topoPescoco}) rotate(${pose.cabeca})`}>
            {/* a deformacao estica o corpo, mas a cabeca continua redonda */}
            <g
              transform={`translate(0 ${centroCabeca - topoPescoco}) scale(${1 / deformacao[0]} ${1 / deformacao[1]})`}
            >
              <Cabeca rosto={rosto} cabelo={cabelo} id={id} />
              {fig ? <Chapeu virar={fig.virar} /> : null}
              {naCabeca?.(pose.tronco + pose.cabeca, PR.cabecaRaio)}
            </g>
          </g>
        ) : null}
        {bracos && maoENaFrente ? bracoE : null}
      </g>
    </g>
  );
};
