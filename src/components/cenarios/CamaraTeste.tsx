import React from "react";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { Porta, PortaStoryboard } from "./Porta";

// Camara de testes (ep. 4): o Teo sai de uma parede MONITORADA e os cientistas
// olham por um janelao de observacao. Vista de lado, olhando a parede do fundo.
// Na esquerda, o bloco grosso da parede monitorada (listras de aviso, regua de
// medida, sensores com cabos e um contorno tracejado pintado onde ele sai); na
// parede do fundo, o janelao com o interior da sala de controle atras do vidro;
// no chao, um X de fita, cabos, a camera num tripe e um holofote apontados para
// a parede. So grafite: mundo comum, nada treme.
//
// Tres camadas, para a cena pôr os cientistas ATRAS do vidro:
//   "fundo" -> cientistas (recortados por `coordenadas.janela`) -> "vidro"
//   -> "frente" (holofote e tripe) -> Teo.
// A cena recorta o Teo em `faceSaidaX` (so aparece o que esta a direita).
//
// As pecas da parede monitorada, do tripe, do holofote e da fita sao exportadas
// em coordenadas LOCAIS (origem no pe da face / no chao) para a SalaControle
// desenhar a mesma camara espelhada e menor do outro lado do vidro.

export type Linha = (d: string, chave: string, cor: string, leve?: boolean) => React.ReactNode;

export const fazLinha =
  (semente: string, traco: EstiloLinha, tracoLeve: EstiloLinha): Linha =>
  (d, chave, cor, leve = false) => (
    <LinhaLapis key={chave} d={d} semente={`${semente}-${chave}`} estilo={leve ? tracoLeve : traco} cor={cor} />
  );

/** Retangulo de janela/vidro (canto superior esquerdo e tamanho, px do palco). */
export type RetanguloPalco = { x: number; y: number; largura: number; altura: number };

/** Sensor preso na face: `dx` = distancia da face (px, para dentro do bloco), `alturaPx` acima do chao. */
export type SensorParede = { dx: number; alturaPx: number };

/** Tudo da parede monitorada, em px "locais" (escala 1). */
export type ParedeMonitoradaStoryboard = {
  /** Faixa de listras de aviso na quina da face (largura, px). Padrao 46. */
  listraPx?: number;
  /** Faixa de listras no rodape (altura acima do chao, px). Padrao 90; 0 = sem. */
  rodapePx?: number;
  /** Contorno tracejado pintado onde ele sai: tamanho e quanto desce abaixo do chao (px). */
  alvo?: { largura: number; altura: number; fundoPx: number };
  /** Altura da regua de medida (px acima do chao). Padrao 800. */
  reguaPx?: number;
  sensores?: SensorParede[];
  /** Ate onde os cabos dos sensores correm no chao alem da face (px). Padrao 900. */
  cabosAtePx?: number;
  /** Fundura (px abaixo do chao) em que cada cabo deita no chao. */
  cabosFundoPx?: number[];
};

const ALVO_PADRAO = { largura: 260, altura: 760, fundoPx: 150 };
const SENSORES_PADRAO: SensorParede[] = [
  { dx: 200, alturaPx: 900 },
  { dx: 470, alturaPx: 560 },
  { dx: 150, alturaPx: 280 },
];

// ---------- pecas reutilizaveis (coordenadas locais) ----------

/** Listras diagonais numa faixa VERTICAL x in [a, b], y in [y0, y1] (chapadas). */
const listrasVerticais = (a: number, b: number, y0: number, y1: number, passo: number, cor: string, chave: string) => {
  const w = b - a;
  const out: React.ReactNode[] = [];
  for (let y = y0 - w, i = 0; y < y1 + passo; y += passo * 2, i++) {
    // paralelogramo a 45 graus, cortado nas pontas da faixa
    const ya = Math.max(y0, Math.min(y1, y));
    const yb = Math.max(y0, Math.min(y1, y + passo));
    const yc = Math.max(y0, Math.min(y1, y + passo - w));
    const yd = Math.max(y0, Math.min(y1, y - w));
    out.push(<path key={`${chave}-${i}`} d={`M ${a} ${ya} L ${a} ${yb} L ${b} ${yc} L ${b} ${yd} Z`} fill={cor} />);
  }
  return out;
};

/** Listras diagonais numa faixa HORIZONTAL x in [x0, x1], y in [a, b]. */
const listrasHorizontais = (x0: number, x1: number, a: number, b: number, passo: number, cor: string, chave: string) => {
  const h = b - a;
  const out: React.ReactNode[] = [];
  for (let x = x0 - h, i = 0; x < x1 + passo; x += passo * 2, i++) {
    const cl = (v: number) => Math.max(x0, Math.min(x1, v));
    out.push(
      <path
        key={`${chave}-${i}`}
        d={`M ${cl(x)} ${b} L ${cl(x + passo)} ${b} L ${cl(x + passo + h)} ${a} L ${cl(x + h)} ${a} Z`}
        fill={cor}
      />,
    );
  }
  return out;
};

/** Tracos de um retangulo tracejado (um path por traco). */
const tracejado = (x: number, y: number, w: number, h: number, traco: number, vao: number) => {
  const lados: [number, number, number, number][] = [
    [x, y, x + w, y],
    [x + w, y, x + w, y + h],
    [x + w, y + h, x, y + h],
    [x, y + h, x, y],
  ];
  const out: string[] = [];
  for (const [ax, ay, bx, by] of lados) {
    const L = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round((L + vao) / (traco + vao)));
    const t = (L - (n - 1) * vao) / n;
    for (let i = 0; i < n; i++) {
      const s0 = (i * (t + vao)) / L;
      const s1 = (i * (t + vao) + t) / L;
      out.push(`M ${ax + (bx - ax) * s0} ${ay + (by - ay) * s0} L ${ax + (bx - ax) * s1} ${ay + (by - ay) * s1}`);
    }
  }
  return out;
};

/**
 * Parede monitorada em coordenadas LOCAIS: face em x = 0, bloco para a
 * esquerda (x < 0), chao em y = 0 (y para baixo). `topo` < 0 e `fundo` > 0.
 * Para espelhar/encolher, envolva num <g transform>.
 */
export const ParedeMonitorada: React.FC<{
  parede: ParedeMonitoradaStoryboard;
  largura: number;
  topo: number;
  fundo: number;
  linha: Linha;
  chave: string;
}> = ({ parede: p, largura, topo, fundo, linha, chave }) => {
  const L = p.listraPx ?? 46;
  const rod = p.rodapePx ?? 90;
  const alvo = p.alvo ?? ALVO_PADRAO;
  const regua = p.reguaPx ?? 800;
  const sensores = p.sensores ?? SENSORES_PADRAO;
  const alcance = p.cabosAtePx ?? 900;
  const fundosCabo = p.cabosFundoPx ?? [60, 110, 170];
  const c = (s: string) => `${chave}-${s}`;
  const esq = -largura;
  // contorno do alvo: encostado na faixa de listras
  const ax1 = -L - 36;
  const ax0 = ax1 - alvo.largura;
  const ay0 = -alvo.altura;
  const ay1 = alvo.fundoPx;
  // regua: a esquerda do alvo
  const rx = ax0 - 70;
  const marcas: React.ReactNode[] = [];
  for (let k = 0, y = 0; y >= -regua; k++, y -= 40) {
    const longa = k % 5 === 0;
    marcas.push(linha(`M ${rx} ${y} L ${rx + (longa ? 46 : 22)} ${y}`, c(`regua-${k}`), PALETA.grafite, true));
  }
  return (
    <g>
      {/* o bloco: face da frente */}
      <rect x={esq} y={topo} width={largura} height={fundo - topo} fill={PALETA.papelSombra} />
      {/* listras do rodape (continuam a linha do chao da parede do fundo) */}
      {rod > 0 ? (
        <g>
          <rect x={esq} y={-rod} width={largura - L} height={rod} fill={PALETA.papel} />
          {listrasHorizontais(esq, -L, -rod, 0, 34, PALETA.grafiteEscuro, c("rod"))}
          {linha(`M ${esq} ${-rod} L ${-L} ${-rod}`, c("rod-cima"), PALETA.grafite)}
          {linha(`M ${esq} 0 L ${-L} 0`, c("rod-baixo"), PALETA.grafite)}
        </g>
      ) : null}
      {/* alvo pintado: contorno tracejado onde ele sai */}
      {tracejado(ax0, ay0, ax1 - ax0, ay1 - ay0, 44, 26).map((d, i) =>
        linha(d, c(`alvo-${i}`), PALETA.grafiteEscuro),
      )}
      {/* mira no meio do alvo (cruz pequena) */}
      {linha(`M ${(ax0 + ax1) / 2 - 26} ${ay0 + alvo.altura * 0.4} L ${(ax0 + ax1) / 2 + 26} ${ay0 + alvo.altura * 0.4}`, c("mira-h"), PALETA.grafite, true)}
      {linha(`M ${(ax0 + ax1) / 2} ${ay0 + alvo.altura * 0.4 - 26} L ${(ax0 + ax1) / 2} ${ay0 + alvo.altura * 0.4 + 26}`, c("mira-v"), PALETA.grafite, true)}
      {/* regua de medida */}
      {linha(`M ${rx} 0 L ${rx} ${-regua}`, c("regua"), PALETA.grafite)}
      {marcas}
      {/* faixa de listras na quina (a face por onde ele sai) */}
      <rect x={-L} y={topo} width={L} height={fundo - topo} fill={PALETA.papel} />
      {listrasVerticais(-L, 0, topo, fundo, 40, PALETA.grafiteEscuro, c("quina"))}
      {linha(`M ${-L} ${topo} L ${-L} ${fundo}`, c("quina-dentro"), PALETA.grafite)}
      {linha(`M 0 ${topo} L 0 ${fundo}`, c("face"), PALETA.grafite)}
      {/* sensores: caixinha, lente e luzinha; o cabo desce e corre pelo chao para fora */}
      {sensores.map((s, i) => {
        const sx = -s.dx;
        const sy = -s.alturaPx;
        const yc = fundosCabo[i % fundosCabo.length];
        const cabo = `M ${sx} ${sy + 26} L ${sx} ${yc - 50} Q ${sx} ${yc} ${sx + 50} ${yc} C ${sx + 300} ${yc + 6} ${alcance * 0.5} ${yc - 8} ${alcance} ${yc + 4}`;
        return (
          <g key={`s${i}`}>
            {linha(cabo, c(`cabo-${i}`), PALETA.grafiteEscuro, true)}
            <rect x={sx - 38} y={sy - 26} width={76} height={52} fill={PALETA.grafite} />
            {linha(dRetangulo(sx - 38, sy - 26, 76, 52), c(`sensor-${i}`), PALETA.grafiteEscuro)}
            <circle cx={sx + 8} cy={sy} r={14} fill={PALETA.grafiteEscuro} />
            <circle cx={sx + 4} cy={sy - 4} r={4} fill={PALETA.branco} />
            <circle cx={sx - 26} cy={sy - 15} r={5} fill={PALETA.branco} />
            {/* suporte preso na parede */}
            <rect x={sx - 10} y={sy - 40} width={20} height={14} fill={PALETA.grafiteEscuro} />
          </g>
        );
      })}
    </g>
  );
};

/** Camera de video num tripe; origem no chao, entre os pes; `direcao` 1 = lente para a direita. */
export const TripeCamera: React.FC<{ altura: number; direcao: 1 | -1; linha: Linha; chave: string }> = ({
  altura: h,
  direcao,
  linha,
  chave,
}) => {
  const c = (s: string) => `${chave}-${s}`;
  const corpo = dRetangulo(-70, -h - 92, 130, 86);
  const lente = `M 60 ${-h - 80} L 104 ${-h - 80} L 104 ${-h - 18} L 60 ${-h - 18} Z`;
  const para = `M 104 ${-h - 86} L 136 ${-h - 100} L 136 ${-h + 2} L 104 ${-h - 12} Z`;
  return (
    <g transform={`scale(${direcao} 1)`}>
      {/* pernas: duas abertas e a de tras, mais curta */}
      {linha(`M -4 ${-h + 30} L -96 0`, c("perna-e"), PALETA.grafiteEscuro)}
      {linha(`M 4 ${-h + 30} L 96 0`, c("perna-d"), PALETA.grafiteEscuro)}
      {linha(`M 0 ${-h + 30} L 18 -34`, c("perna-t"), PALETA.grafite)}
      {linha(`M 0 ${-h + 30} L 0 ${-h}`, c("coluna"), PALETA.grafiteEscuro)}
      <rect x={-34} y={-h - 6} width={68} height={14} fill={PALETA.grafiteEscuro} />
      {/* camera */}
      <path d={corpo} fill={PALETA.grafite} />
      <path d={lente} fill={PALETA.grafiteEscuro} />
      <path d={para} fill={PALETA.grafiteEscuro} />
      {linha(corpo, c("corpo"), PALETA.grafiteEscuro)}
      <rect x={-56} y={-h - 120} width={56} height={28} fill={PALETA.grafiteEscuro} />
      {linha(`M -76 ${-h - 60} L -100 ${-h - 60}`, c("visor"), PALETA.grafiteEscuro)}
      <circle cx={-48} cy={-h - 72} r={7} fill={PALETA.branco} />
    </g>
  );
};

/** Holofote num pe; origem no chao; `direcao` 1 = luz para a direita; `facho` = opacidade do facho (0 = sem). */
export const Holofote: React.FC<{
  altura: number;
  direcao: 1 | -1;
  inclinacaoGraus: number;
  facho: { comprimento: number; abertura: number; opacidade: number };
  linha: Linha;
  chave: string;
}> = ({ altura: h, direcao, inclinacaoGraus, facho, linha, chave }) => {
  const c = (s: string) => `${chave}-${s}`;
  const caixa = `M -56 -46 L 34 -58 L 34 58 L -56 46 Z`;
  return (
    <g transform={`scale(${direcao} 1)`}>
      {linha(`M -70 0 L 0 -90`, c("pe-e"), PALETA.grafiteEscuro)}
      {linha(`M 70 0 L 0 -90`, c("pe-d"), PALETA.grafiteEscuro)}
      {linha(`M 0 0 L 0 ${-h}`, c("haste"), PALETA.grafiteEscuro)}
      <g transform={`translate(0 ${-h}) rotate(${inclinacaoGraus})`}>
        {facho.opacidade > 0 ? (
          <path
            d={`M 34 -56 L ${facho.comprimento} ${-facho.abertura} L ${facho.comprimento} ${facho.abertura} L 34 56 Z`}
            fill={PALETA.branco}
            opacity={facho.opacidade}
          />
        ) : null}
        {/* garfo */}
        {linha(`M -10 70 L -10 -70`, c("garfo"), PALETA.grafiteEscuro)}
        <path d={caixa} fill={PALETA.grafite} />
        {linha(caixa, c("caixa"), PALETA.grafiteEscuro)}
        <ellipse cx={34} cy={0} rx={14} ry={56} fill={PALETA.branco} />
        {linha(`M 34 -58 L 34 58`, c("aro"), PALETA.grafiteEscuro)}
        {[-24, 0, 24].map((y, i) => linha(`M -56 ${y} L -74 ${y}`, c(`aleta-${i}`), PALETA.grafiteEscuro, true))}
      </g>
    </g>
  );
};

/** X de fita no chao (achatado pela perspectiva); origem no centro. */
export const FitaX: React.FC<{ tamanho: number; achatar: number }> = ({ tamanho: t, achatar }) => (
  <g>
    {[1, -1].map((s) => (
      <path
        key={s}
        d={`M ${-t} ${-t * achatar * s} L ${t} ${t * achatar * s}`}
        stroke={PALETA.grafite}
        strokeWidth={Math.max(6, t * 0.22)}
        strokeLinecap="butt"
        fill="none"
      />
    ))}
  </g>
);

// ---------- a camara ----------

export type CamaraTesteStoryboard = {
  semente: string;
  /** Pe da parede do fundo = linha do chao (y). */
  chaoY: number;
  topoY: number;
  chaoProfundidadePx: number;
  esquerda: number;
  direita: number;
  /** Parede monitorada da esquerda: `faceX` = face direita (o Teo sai por ela). */
  paredeTeste: { faceX: number; largura: number } & ParedeMonitoradaStoryboard;
  /** Janelao de observacao na parede do fundo (vidro = este retangulo). */
  janela: RetanguloPalco & {
    /** Espessura da moldura (px, padrao 30) e altura do peitoril (padrao 34). */
    molduraPx?: number;
    peitorilPx?: number;
    /** Topo do console da sala de controle, px ACIMA da borda de baixo do vidro (padrao 70). */
    consolePx?: number;
    /** Centros (x, palco) das costas de monitor sobre o console. */
    monitores?: number[];
  };
  /** Camera no tripe (x = centro dos pes, `fundoPx` abaixo do chao, `altura` da cabeca). */
  tripe?: { x: number; fundoPx: number; altura: number };
  holofote?: {
    x: number;
    fundoPx: number;
    altura: number;
    inclinacaoGraus: number;
    facho: { comprimento: number; abertura: number; opacidade: number };
  };
  fitaX?: { x: number; fundoPx: number; tamanho: number };
  /** Porta da direita (saida); mesmo componente da porta da rua. */
  porta?: PortaStoryboard;
  traco: EstiloLinha;
  tracoLeve: EstiloLinha;
};

/** Coordenadas uteis para a cena (recorte do Teo, vidro, console, porta). */
export const coordenadasCamaraTeste = (c: CamaraTesteStoryboard) => ({
  /** Face da parede monitorada: do Teo, so aparece o que esta a direita deste x. */
  faceSaidaX: c.paredeTeste.faceX,
  chaoY: c.chaoY,
  /** Retangulo do vidro (use como clipPath dos cientistas atras dele). */
  janela: { x: c.janela.x, y: c.janela.y, largura: c.janela.largura, altura: c.janela.altura },
  /** Topo do console atras do vidro: o que estiver abaixo deste y fica escondido pelo console. */
  consoleY: c.janela.y + c.janela.altura - (c.janela.consolePx ?? 70),
  porta: c.porta
    ? {
        x: c.porta.x,
        esquerda: c.porta.x - c.porta.largura / 2,
        direita: c.porta.x + c.porta.largura / 2,
        topoY: c.porta.baseY - c.porta.altura,
        baseY: c.porta.baseY,
      }
    : null,
});

/** Tinta do vidro + reflexos diagonais, dentro do retangulo `j` (sem moldura). */
export const VidroReflexos: React.FC<{ j: RetanguloPalco; id: string; tinta: number }> = ({ j, id, tinta }) => {
  const faixas: [number, number, number][] = [
    // [posicao (fracao da largura), largura (px), opacidade]
    [0.12, 70, 0.4],
    [0.24, 26, 0.35],
    [0.68, 46, 0.3],
  ];
  const incl = j.altura * 0.55;
  return (
    <g>
      <clipPath id={id}>
        <rect x={j.x} y={j.y} width={j.largura} height={j.altura} />
      </clipPath>
      <rect x={j.x} y={j.y} width={j.largura} height={j.altura} fill={PALETA.branco} opacity={tinta} />
      <g clipPath={`url(#${id})`}>
        {faixas.map(([f, w, o], i) => {
          const x = j.x + j.largura * f;
          return (
            <path
              key={i}
              d={`M ${x + incl} ${j.y} L ${x + incl + w} ${j.y} L ${x + w} ${j.y + j.altura} L ${x} ${j.y + j.altura} Z`}
              fill={PALETA.branco}
              opacity={o}
            />
          );
        })}
      </g>
    </g>
  );
};

/** Moldura grossa (anel chapado + contornos a lapis) e peitoril embaixo. */
export const MolduraJanela: React.FC<{
  j: RetanguloPalco;
  molduraPx: number;
  peitorilPx: number;
  linha: Linha;
  chave: string;
}> = ({ j, molduraPx: m, peitorilPx: pe, linha, chave }) => {
  const anel = `${dRetangulo(j.x - m, j.y - m, j.largura + 2 * m, j.altura + 2 * m)} ${dRetangulo(j.x, j.y, j.largura, j.altura)}`;
  const yb = j.y + j.altura + m;
  return (
    <g>
      <path d={anel} fill={PALETA.papelSombra} fillRule="evenodd" />
      {linha(dRetangulo(j.x - m, j.y - m, j.largura + 2 * m, j.altura + 2 * m), `${chave}-fora`, PALETA.grafite)}
      {linha(dRetangulo(j.x, j.y, j.largura, j.altura), `${chave}-dentro`, PALETA.grafite)}
      {/* peitoril: tabua saliente embaixo */}
      <rect x={j.x - m - 26} y={yb - 6} width={j.largura + 2 * m + 52} height={pe} fill={PALETA.grafite} />
      {linha(dRetangulo(j.x - m - 26, yb - 6, j.largura + 2 * m + 52, pe), `${chave}-peitoril`, PALETA.grafiteEscuro)}
    </g>
  );
};

export const CamaraTeste: React.FC<{
  camara: CamaraTesteStoryboard;
  /**
   * "fundo": tudo atras dos cientistas; "vidro": console, vidro e moldura por
   * cima deles; "frente": o equipamento no chao (holofote e tripe), que fica na
   * frente da moldura/peitoril. Ordem: fundo -> cientistas -> vidro -> frente -> Teo.
   */
  camada: "fundo" | "vidro" | "frente";
}> = ({ camara: c, camada }) => {
  const linha = fazLinha(c.semente, c.traco, c.tracoLeve);
  const j = c.janela;
  const m = j.molduraPx ?? 30;
  const pe = j.peitorilPx ?? 34;
  const yConsole = coordenadasCamaraTeste(c).consoleY;
  const fundo = c.chaoY + c.chaoProfundidadePx;
  const w = c.direita - c.esquerda;
  const pt = c.paredeTeste;

  if (camada === "frente") {
    return (
      <g>
        {c.holofote ? (
          <g transform={`translate(${c.holofote.x} ${c.chaoY + c.holofote.fundoPx})`}>
            <Holofote
              altura={c.holofote.altura}
              direcao={-1}
              inclinacaoGraus={c.holofote.inclinacaoGraus}
              facho={c.holofote.facho}
              linha={linha}
              chave="holofote"
            />
          </g>
        ) : null}
        {c.tripe ? (
          <g transform={`translate(${c.tripe.x} ${c.chaoY + c.tripe.fundoPx})`}>
            <TripeCamera altura={c.tripe.altura} direcao={-1} linha={linha} chave="tripe" />
          </g>
        ) : null}
      </g>
    );
  }

  if (camada === "vidro") {
    const jb = j.y + j.altura;
    const monitores = j.monitores ?? [j.x + j.largura * 0.3, j.x + j.largura * 0.62];
    return (
      <g>
        {/* console da sala de controle (entre o vidro e os cientistas): costas dos monitores e o tampo */}
        {monitores.map((mx, i) => {
          const d = `M ${mx - 74} ${yConsole} L ${mx - 64} ${yConsole - 74} L ${mx + 64} ${yConsole - 74} L ${mx + 74} ${yConsole} Z`;
          return (
            <g key={`mon${i}`}>
              <path d={d} fill={PALETA.grafiteEscuro} />
              <circle cx={mx + 44} cy={yConsole - 52} r={5} fill={PALETA.branco} />
            </g>
          );
        })}
        <rect x={j.x} y={yConsole} width={j.largura} height={jb - yConsole} fill={PALETA.grafite} />
        {linha(`M ${j.x} ${yConsole} L ${j.x + j.largura} ${yConsole}`, "console-borda", PALETA.grafiteEscuro)}
        {/* luzinhas do painel */}
        {[0.08, 0.12, 0.16, 0.84, 0.88].map((f, i) => (
          <rect
            key={`luz${i}`}
            x={j.x + j.largura * f}
            y={yConsole + 18}
            width={14}
            height={9}
            fill={i % 3 === 1 ? PALETA.grafiteClaro : PALETA.branco}
          />
        ))}
        <VidroReflexos j={j} id={`${c.semente}-vidro`} tinta={0.16} />
        <MolduraJanela j={j} molduraPx={m} peitorilPx={pe} linha={linha} chave="moldura" />
      </g>
    );
  }

  return (
    <g>
      {/* chao e rodape */}
      <rect x={c.esquerda} y={c.chaoY} width={w} height={fundo - c.chaoY} fill={PALETA.papelSombra} />
      {[0.12, 0.42].map((f, i) => {
        const y = c.chaoY + c.chaoProfundidadePx * f;
        return linha(`M ${c.esquerda} ${y} L ${c.direita} ${y}`, `chao-${i}`, PALETA.grafiteClaro, true);
      })}
      {linha(`M ${c.esquerda} ${c.chaoY} L ${c.direita} ${c.chaoY}`, "rodape", PALETA.grafite)}

      {/* sala de controle vista pelo vidro: parede escura, luminaria no teto, quina ao fundo */}
      <rect x={j.x} y={j.y} width={j.largura} height={j.altura} fill={PALETA.grafiteClaro} />
      <rect x={j.x + j.largura * 0.3} y={j.y} width={j.largura * 0.4} height={18} fill={PALETA.branco} />
      {linha(`M ${j.x + j.largura * 0.3} ${j.y + 18} L ${j.x + j.largura * 0.7} ${j.y + 18}`, "lum-controle", PALETA.grafite, true)}
      {linha(`M ${j.x + j.largura * 0.86} ${j.y} L ${j.x + j.largura * 0.86} ${j.y + j.altura}`, "quina-controle", PALETA.grafite, true)}

      {c.porta ? <Porta porta={c.porta} /> : null}

      {c.fitaX ? (
        <g transform={`translate(${c.fitaX.x} ${c.chaoY + c.fitaX.fundoPx})`}>
          <FitaX tamanho={c.fitaX.tamanho} achatar={0.32} />
        </g>
      ) : null}

      {/* parede monitorada (o Teo sai pela face direita) */}
      <g transform={`translate(${pt.faceX} ${c.chaoY})`}>
        <ParedeMonitorada
          parede={pt}
          largura={pt.largura}
          topo={c.topoY - c.chaoY}
          fundo={c.chaoProfundidadePx}
          linha={linha}
          chave="parede"
        />
      </g>
    </g>
  );
};
