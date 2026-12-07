import React from "react";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha } from "../traco/LinhaLapis";
import {
  FitaX,
  fazLinha,
  Holofote,
  Linha,
  MolduraJanela,
  ParedeMonitorada,
  ParedeMonitoradaStoryboard,
  RetanguloPalco,
  TripeCamera,
  VidroReflexos,
} from "./CamaraTeste";

// Sala de controle (ep. 4): o CONTRACAMPO da camara de testes. De dentro da
// sala de controle (parede escura) olhando a camara clara pelo janelao. Do
// outro lado do vidro tudo e menor (`alem.escala`) e espelhado: a parede
// monitorada (mesmas listras, regua, sensores e contorno) vem da DIREITA, o
// tripe aponta para ela. Na frente do vidro, a bancada de controle comprida
// com monitores rabiscados, teclados, caneca e luminaria.
// So grafite: mundo comum, nada treme.
//
// Ordem da cena:
//   "fundo" -> Teo pequeno (recortado por `coordenadas.janela`) -> "vidro"
//   -> "mesa" -> cientistas de costas, em pe na frente da mesa.

export type TelaMonitor = "onda" | "grafico" | "contorno" | "barras";

export type MonitorControle = {
  /** Centro (x, palco), tamanho da tela (px) e o que ela mostra. */
  x: number;
  largura: number;
  altura: number;
  tela: TelaMonitor;
};

export type SalaControleStoryboard = {
  semente: string;
  /** Chao da sala de controle (pe da parede). */
  chaoY: number;
  topoY: number;
  chaoProfundidadePx: number;
  esquerda: number;
  direita: number;
  /** Janelao (vidro = este retangulo). */
  janela: RetanguloPalco & { molduraPx?: number; peitorilPx?: number };
  /** A camara atras do vidro, mais longe (tudo vezes `escala`). */
  alem: {
    /** Chao da camara (y do palco, dentro da janela). */
    chaoY: number;
    escala: number;
    /** Face da parede monitorada (x do palco; o bloco vai dela para a direita). */
    paredeFaceX: number;
    parede?: ParedeMonitoradaStoryboard;
    /** Posicoes em x do palco; `fundoPx` e tamanhos em px locais (antes da escala). */
    tripe?: { x: number; fundoPx: number; altura: number };
    holofote?: {
      x: number;
      fundoPx: number;
      altura: number;
      inclinacaoGraus: number;
      facho: { comprimento: number; abertura: number; opacidade: number };
    };
    fitaX?: { x: number; fundoPx: number; tamanho: number };
  };
  /** Bancada de controle encostada embaixo da janela (x = borda esquerda). */
  mesa: {
    x: number;
    largura: number;
    /** Altura do tampo acima do chao (px). */
    alturaPx: number;
    monitores: MonitorControle[];
    /** Centros (x) dos teclados no tampo. */
    teclados: number[];
    caneca?: { x: number };
    luminaria?: { x: number; direcao: 1 | -1 };
  };
  traco: EstiloLinha;
  tracoLeve: EstiloLinha;
};

/** Coordenadas uteis para a cena (vidro, chao, chao da camara, tampo da mesa). */
export const coordenadasSalaControle = (s: SalaControleStoryboard) => ({
  /** Retangulo do vidro (use como clipPath do Teo do outro lado). */
  janela: { x: s.janela.x, y: s.janela.y, largura: s.janela.largura, altura: s.janela.altura },
  chaoY: s.chaoY,
  /** Chao da camara la atras e a escala de quem esta nela (o Teo usa `escala` = alem.escala). */
  alemChaoY: s.alem.chaoY,
  alemEscala: s.alem.escala,
  /** Face da parede monitorada la atras (o Teo sai dela para a esquerda: aparece o que esta a ESQUERDA deste x). */
  alemFaceX: s.alem.paredeFaceX,
  /** Topo do tampo da mesa (y) e suas bordas. */
  mesaTopoY: s.chaoY - s.mesa.alturaPx,
  mesa: { esquerda: s.mesa.x, direita: s.mesa.x + s.mesa.largura },
});

// ---------- monitor ----------

const Monitor: React.FC<{ m: MonitorControle; tampoY: number; linha: Linha; chave: string }> = ({
  m,
  tampoY,
  linha,
  chave,
}) => {
  const c = (s: string) => `${chave}-${s}`;
  const borda = 16;
  const pescoco = 46;
  const w = m.largura;
  const h = m.altura;
  const x0 = m.x - w / 2;
  const y0 = tampoY - pescoco - h - borda * 2;
  const tx = x0 + borda;
  const ty = y0 + borda;
  const tw = w - borda * 2;
  const th = h;
  const conteudo: React.ReactNode[] = [];
  if (m.tela === "onda") {
    // duas ondas: um traco cada
    [0.38, 0.72].forEach((f, k) => {
      const yb = ty + th * f;
      const a = th * (k ? 0.08 : 0.16);
      const n = k ? 7 : 4;
      let d = `M ${tx + 14} ${yb}`;
      for (let i = 0; i < n; i++) {
        const xa = tx + 14 + ((tw - 28) * (i + 0.5)) / n;
        const xb = tx + 14 + ((tw - 28) * (i + 1)) / n;
        d += ` Q ${xa} ${yb + (i % 2 ? a : -a) * 2} ${xb} ${yb}`;
      }
      conteudo.push(linha(d, c(`onda-${k}`), PALETA.grafite, true));
    });
  } else if (m.tela === "grafico") {
    const gx = tx + 20;
    const gy = ty + th - 18;
    conteudo.push(linha(`M ${gx} ${ty + 16} L ${gx} ${gy} L ${tx + tw - 16} ${gy}`, c("eixos"), PALETA.grafite, true));
    const nb = 5;
    for (let i = 0; i < nb; i++) {
      const bx = gx + 18 + ((tw - 60) * i) / nb;
      const bh = (th - 50) * [0.35, 0.6, 0.45, 0.85, 0.7][i];
      conteudo.push(<rect key={c(`barra-${i}`)} x={bx} y={gy - bh} width={(tw - 60) / nb - 10} height={bh} fill={PALETA.grafiteClaro} />);
    }
  } else if (m.tela === "contorno") {
    // o contorno da parede: retangulo tracejado com a mira (o que eles vigiam)
    const rw = tw * 0.32;
    const rh = th * 0.72;
    const rx = tx + tw / 2 - rw / 2;
    const ry = ty + th * 0.14;
    const lados = [
      `M ${rx} ${ry} L ${rx + rw} ${ry}`,
      `M ${rx + rw} ${ry} L ${rx + rw} ${ry + rh}`,
      `M ${rx + rw} ${ry + rh} L ${rx} ${ry + rh}`,
      `M ${rx} ${ry + rh} L ${rx} ${ry}`,
    ];
    lados.forEach((d, i) => conteudo.push(linha(d, c(`ret-${i}`), PALETA.grafiteEscuro, true)));
    conteudo.push(linha(`M ${tx + 12} ${ty + th / 2} L ${tx + tw - 12} ${ty + th / 2}`, c("mira-h"), PALETA.grafiteClaro, true));
    conteudo.push(linha(`M ${tx + tw / 2} ${ty + 10} L ${tx + tw / 2} ${ty + th - 10}`, c("mira-v"), PALETA.grafiteClaro, true));
  } else {
    // linhas de "texto" (ilegiveis)
    for (let i = 0; i < 4; i++) {
      const y = ty + 22 + i * ((th - 36) / 3.4);
      const fim = tx + tw * [0.8, 0.55, 0.7, 0.4][i];
      conteudo.push(linha(`M ${tx + 16} ${y} L ${fim} ${y}`, c(`txt-${i}`), PALETA.grafite, true));
    }
  }
  return (
    <g>
      {/* pe e pescoco */}
      <rect x={m.x - 12} y={tampoY - pescoco - 4} width={24} height={pescoco + 4} fill={PALETA.grafiteEscuro} />
      <rect x={m.x - 56} y={tampoY - 10} width={112} height={10} fill={PALETA.grafiteEscuro} />
      {/* moldura e tela */}
      <rect x={x0} y={y0} width={w} height={h + borda * 2} rx={6} fill={PALETA.grafiteEscuro} />
      <rect x={tx} y={ty} width={tw} height={th} fill={PALETA.branco} />
      {conteudo}
      {linha(dRetangulo(x0, y0, w, h + borda * 2), c("caixa"), PALETA.grafiteEscuro)}
    </g>
  );
};

/** Luminaria de mesa articulada; origem no tampo; `direcao` 1 = cupula para a direita. */
const LuminariaMesa: React.FC<{ direcao: 1 | -1; linha: Linha; chave: string }> = ({ direcao, linha, chave }) => {
  const cupula = `M 120 -230 L 176 -196 L 150 -150 L 96 -186 Z`;
  return (
    <g transform={`scale(${direcao} 1)`}>
      <rect x={-40} y={-12} width={80} height={12} fill={PALETA.grafiteEscuro} />
      {linha(`M 0 -12 L -30 -150 L 120 -210`, `${chave}-braco`, PALETA.grafiteEscuro)}
      <circle cx={-30} cy={-150} r={8} fill={PALETA.grafiteEscuro} />
      <path d={cupula} fill={PALETA.grafite} />
      {linha(cupula, `${chave}-cupula`, PALETA.grafiteEscuro)}
      <path d="M 150 -150 L 96 -186 L 116 -168 Z" fill={PALETA.branco} />
    </g>
  );
};

const Caneca: React.FC<{ linha: Linha; chave: string }> = ({ linha, chave }) => {
  const corpo = `M -26 -62 L -26 0 L 26 0 L 26 -62`;
  return (
    <g>
      <rect x={-26} y={-62} width={52} height={62} fill={PALETA.branco} />
      {linha(corpo, `${chave}-corpo`, PALETA.grafite)}
      {linha(`M 26 -48 C 50 -48 50 -14 26 -14`, `${chave}-asa`, PALETA.grafite)}
      {linha(`M -26 -62 L 26 -62`, `${chave}-boca`, PALETA.grafite, true)}
    </g>
  );
};

export const SalaControle: React.FC<{
  controle: SalaControleStoryboard;
  /** "fundo": a camara la atras; "vidro": vidro, parede e moldura; "mesa": a bancada na frente. */
  camada: "fundo" | "vidro" | "mesa";
}> = ({ controle: s, camada }) => {
  const linha = fazLinha(s.semente, s.traco, s.tracoLeve);
  const j = s.janela;
  const mold = j.molduraPx ?? 34;
  const pe = j.peitorilPx ?? 30;
  const fundo = s.chaoY + s.chaoProfundidadePx;

  if (camada === "mesa") {
    const me = s.mesa;
    const yT = s.chaoY - me.alturaPx;
    const tampo = 22;
    const recuo = 28;
    const corpoY = yT + tampo;
    const corpoH = s.chaoY - recuo - corpoY;
    const nPortas = Math.max(1, Math.round(me.largura / 200));
    const wp = me.largura / nPortas;
    return (
      <g>
        {/* cabos: saem de tras dos monitores e caem pela ponta da mesa ate o chao */}
        {me.monitores.slice(0, 2).map((m, i) => {
          const xf = me.x + me.largura + 20 + i * 26;
          return linha(
            `M ${m.x} ${yT - 30} C ${m.x + 200} ${yT - 60} ${xf} ${yT - 40} ${xf} ${yT + 60} C ${xf} ${s.chaoY - 80} ${xf + 30} ${s.chaoY + 10} ${xf + 90} ${s.chaoY + 20}`,
            `cabo-${i}`,
            PALETA.grafiteEscuro,
            true,
          );
        })}
        {me.monitores.map((m, i) => (
          <Monitor key={`m${i}`} m={m} tampoY={yT} linha={linha} chave={`monitor-${i}`} />
        ))}
        {me.luminaria ? (
          <g transform={`translate(${me.luminaria.x} ${yT})`}>
            <LuminariaMesa direcao={me.luminaria.direcao} linha={linha} chave="luminaria" />
          </g>
        ) : null}
        {me.caneca ? (
          <g transform={`translate(${me.caneca.x} ${yT})`}>
            <Caneca linha={linha} chave="caneca" />
          </g>
        ) : null}
        {/* gabinete e tampo */}
        <rect x={me.x + 12} y={s.chaoY - recuo} width={me.largura - 24} height={recuo} fill={PALETA.grafiteEscuro} />
        <rect x={me.x} y={corpoY} width={me.largura} height={corpoH} fill={PALETA.papelSombra} />
        {linha(dRetangulo(me.x, corpoY, me.largura, corpoH), "gabinete", PALETA.grafite)}
        {Array.from({ length: nPortas - 1 }, (_, i) =>
          linha(`M ${me.x + wp * (i + 1)} ${corpoY + 8} L ${me.x + wp * (i + 1)} ${s.chaoY - recuo - 6}`, `div-${i}`, PALETA.grafite),
        )}
        {Array.from({ length: nPortas }, (_, i) => {
          const px = me.x + wp * i + (i % 2 ? 24 : wp - 24);
          return linha(`M ${px} ${corpoY + 34} L ${px} ${corpoY + 84}`, `pux-${i}`, PALETA.grafiteEscuro);
        })}
        <rect x={me.x - 16} y={yT} width={me.largura + 32} height={tampo} fill={PALETA.grafiteEscuro} />
        {/* teclados: placa baixa na borda do tampo, com fileira de teclas */}
        {me.teclados.map((tx, i) => (
          <g key={`t${i}`}>
            <path d={`M ${tx - 120} ${yT} L ${tx - 112} ${yT - 18} L ${tx + 112} ${yT - 18} L ${tx + 120} ${yT} Z`} fill={PALETA.grafite} />
            {linha(`M ${tx - 100} ${yT - 9} L ${tx + 100} ${yT - 9}`, `teclas-${i}`, PALETA.grafiteClaro, true)}
          </g>
        ))}
      </g>
    );
  }

  if (camada === "vidro") {
    // parede da sala de controle (com o furo da janela) e o chao dela
    const parede = `${dRetangulo(s.esquerda, s.topoY, s.direita - s.esquerda, s.chaoY - s.topoY)} ${dRetangulo(j.x, j.y, j.largura, j.altura)}`;
    return (
      <g>
        <VidroReflexos j={j} id={`${s.semente}-vidro`} tinta={0.14} />
        <path d={parede} fill={PALETA.grafiteClaro} fillRule="evenodd" />
        <rect x={s.esquerda} y={s.chaoY} width={s.direita - s.esquerda} height={fundo - s.chaoY} fill={PALETA.grafite} />
        {linha(`M ${s.esquerda} ${s.chaoY} L ${s.direita} ${s.chaoY}`, "rodape", PALETA.grafiteEscuro)}
        {[0.15, 0.45].map((f, i) => {
          const y = s.chaoY + s.chaoProfundidadePx * f;
          return linha(`M ${s.esquerda} ${y} L ${s.direita} ${y}`, `chao-${i}`, PALETA.grafiteEscuro, true);
        })}
        <MolduraJanela j={j} molduraPx={mold} peitorilPx={pe} linha={linha} chave="moldura" />
      </g>
    );
  }

  // ---- fundo: a camara la atras, menor e espelhada ----
  const a = s.alem;
  const k = a.escala;
  const margem = mold + 10;
  const topoAlem = j.y - margem;
  const baseAlem = j.y + j.altura + margem;
  const xE = j.x - margem;
  const xD = j.x + j.largura + margem;
  // tracos la de tras sao mais finos na tela (a escala afina a fita), como a distancia pede
  return (
    <g>
      <rect x={xE} y={topoAlem} width={xD - xE} height={baseAlem - topoAlem} fill={PALETA.papel} />
      <rect x={xE} y={a.chaoY} width={xD - xE} height={baseAlem - a.chaoY} fill={PALETA.papelSombra} />
      {linha(`M ${xE} ${a.chaoY} L ${xD} ${a.chaoY}`, "alem-rodape", PALETA.grafite)}
      {linha(`M ${xE} ${a.chaoY + 60 * k} L ${xD} ${a.chaoY + 60 * k}`, "alem-chao", PALETA.grafiteClaro, true)}
      {a.fitaX ? (
        <g transform={`translate(${a.fitaX.x} ${a.chaoY + a.fitaX.fundoPx * k}) scale(${k})`}>
          <FitaX tamanho={a.fitaX.tamanho} achatar={0.32} />
        </g>
      ) : null}
      <g transform={`translate(${a.paredeFaceX} ${a.chaoY}) scale(${-k} ${k})`}>
        <ParedeMonitorada
          parede={a.parede ?? {}}
          largura={(xD - a.paredeFaceX) / k + 40}
          topo={(topoAlem - a.chaoY) / k}
          fundo={(baseAlem - a.chaoY) / k}
          linha={linha}
          chave="alem-parede"
        />
      </g>
      {a.holofote ? (
        <g transform={`translate(${a.holofote.x} ${a.chaoY + a.holofote.fundoPx * k}) scale(${k})`}>
          <Holofote
            altura={a.holofote.altura}
            direcao={1}
            inclinacaoGraus={a.holofote.inclinacaoGraus}
            facho={a.holofote.facho}
            linha={linha}
            chave="alem-holofote"
          />
        </g>
      ) : null}
      {a.tripe ? (
        <g transform={`translate(${a.tripe.x} ${a.chaoY + a.tripe.fundoPx * k}) scale(${k})`}>
          <TripeCamera altura={a.tripe.altura} direcao={1} linha={linha} chave="alem-tripe" />
        </g>
      ) : null}
    </g>
  );
};
