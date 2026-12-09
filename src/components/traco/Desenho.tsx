import React, { useContext, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { escalaDeformacao, pulsoElastico } from "../../animacao/deformacao";
import { ConfigOlhar, olharNoFrame } from "../../animacao/olhar";
import { fechamentoPiscadas } from "../../animacao/piscar";
import { balancoRuido, sementeFervendo } from "../../animacao/ruido";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { InicioCenaSegundos } from "../../tempoCena";
import {
  Amostra,
  amostrar,
  centroide,
  fita,
  larguras,
  poligono,
  pontoNoProgresso,
  Pressao,
  Pt,
  tremer,
} from "./geometria";
import { LAPIS, PontaLapis } from "./PontaLapis";
import { TracoFita } from "./Traco";

// Desenho feito a lapis na tela (assinatura da serie) e, opcionalmente, o
// momento da magia:
//  1. risco: os tracos aparecem em ordem, na velocidade constante da mao
//     (tempo dividido pelo comprimento), com pausa quando o lapis levanta;
//     a ponta do lapis acompanha. Traco de grafite irregular, mas PARADO.
//  2. vida (em `vida.em`): a cor `magico` entra chapada (circulo que se
//     expande), estalo de esticar/achatar, a linha passa a ferver (so o que
//     e magico treme) e, se o desenho tiver olhos, eles piscam e olham.
//  3. `someEm`: o desenho sai do papel (ex.: vira objeto real, ver MacaReal).
// `plano` achata o desenho na vertical: desenho numa folha deitada na mesa.

export type TracoDados = {
  d: string;
  /** Preenche a forma quando o desenho ganha vida. */
  preencher?: boolean;
  /** "olho": pisca e segue o olhar. */
  parte?: "olho";
};

export type DesenhoDados = {
  tracos: TracoDados[];
  centroCor: Pt;
  pivoEstalo: Pt;
  /** Raio final do circulo de cor (cobre o desenho inteiro). */
  raioCor: number;
};

export type LapisStoryboard = {
  /** Comprimento do corpo (px): encolhe a cada uso, continuidade entre cenas. */
  comprimento: number;
  anguloGraus: number;
  escala: number;
  /** Tempo para entrar antes do risco e para sair depois. */
  entradaSegundos: number;
  /** Quanto o lapis sobe entre um traco e outro (px do desenho). */
  levantarPx: number;
  /** Balanco da inclinacao enquanto risca (graus, ruido). */
  balancoGraus: number;
  /** Antes/depois do risco: "some" (sai de quadro) ou "fica" (parado acima do papel, na mao). */
  fora: "some" | "fica";
  /** Para onde o lapis vai fora do risco (px do desenho, relativo ao ponto). */
  afastamento: Pt;
  /** O lapis gasta AO VIVO: o comprimento vai de `comprimento` a este ao longo do risco. */
  encolherAte?: number;
  /** Instante (segundos da cena) em que comeca a encolher; padrao: o inicio do risco. */
  encolherDesde?: number;
  /** Lapis cego (ponta quebrada, ep. 3/4): desenha a madeira lascada, sem grafite. */
  semPonta?: boolean;
  /**
   * Com `semPonta`: a madeira lascada (e nao a ponta de grafite, que nao
   * existe) encosta no traco. Padrao false (eps. 3 e 4 como estavam).
   */
  pontaNoTraco?: boolean;
};

export type DesenhoStoryboard = {
  semente: string;
  /** Posicao (palco, px) da origem do desenho e escala. */
  x: number;
  y: number;
  escala: number;
  /** Achatamento vertical (1 = de frente; ~0.45 = folha deitada na mesa). */
  plano?: number;
  /** Janela do risco (segundos da cena) e pausa entre tracos (lapis levantando). */
  risco: { inicio: number; duracao: number; pausaEntreTracos: number };
  traco: {
    pressao: Pressao;
    /** Irregularidade da mao (parada): amplitude px e comprimento de onda. */
    irregularidade: { amplitude: number; ondaPx: number };
    /** Segunda passada mais clara e fina, levemente desviada (null = sem). */
    segundaPassada: null | { fracaoEspessura: number; amplitude: number };
    /**
     * Mao tremida (lapis cego, ep. 4): uma segunda irregularidade, de onda curta,
     * somada a `irregularidade` (que faz as curvas tortas). Parada como ela.
     */
    tremido?: { amplitude: number; ondaPx: number };
  };
  /** null = sem lapis na tela. */
  lapis: null | LapisStoryboard;
  vida?: {
    em: number;
    entradaCorSegundos: number;
    estalo: { intensidade: number; limite: number; frequencia: number; amortecimento: number };
    /** Linha que ferve: troca de forma a cada N quadros, amplitude extra (px). */
    ferver: { quadrosPorPasso: number; amplitude: number; ondaPx: number };
    olhos?: {
      piscadas: number[];
      fecharSegundos: number;
      abrirSegundos: number;
      /** Deslocamento maximo dos olhos ao olhar (px, coords do desenho). */
      passeioPx: number;
      olhar?: ConfigOlhar;
    };
  };
  /** A partir deste instante o desenho nao aparece mais (saiu do papel). */
  someEm?: number;
  /** true = depois de `someEm` fica so o contorno de grafite, parado (a marca na parede). */
  contornoFica?: boolean;
};

const COR_TRACO = PALETA.grafiteEscuro;
const COR_PASSADA = PALETA.grafite;
const COR_MAGICO = PALETA.magico;
const PASSO_AMOSTRA = 3;
/** Fechamento maximo do olho na piscada (fracao da altura). */
const OLHO_FECHADO = 0.9;

export const useAmostras = (dados: DesenhoDados): Amostra[] =>
  useMemo(() => dados.tracos.map((tr) => amostrar(tr.d, PASSO_AMOSTRA)), [dados]);

/** Janela de tempo de cada traco: proporcional ao comprimento, com pausas. */
export const janelasDoRisco = (amostras: Amostra[], risco: DesenhoStoryboard["risco"]) => {
  const { inicio, duracao, pausaEntreTracos: pausa } = risco;
  const total = amostras.reduce((s, a) => s + a.comprimento, 0) || 1;
  const util = Math.max(0.01, duracao - pausa * (amostras.length - 1));
  const janelas: { ini: number; dur: number }[] = [];
  let cursor = inicio;
  for (const a of amostras) {
    const dur = (util * a.comprimento) / total;
    janelas.push({ ini: cursor, dur });
    cursor += dur + pausa;
  }
  return janelas;
};

const progressoDe = (j: { ini: number; dur: number }, t: number) =>
  j.dur > 0 ? clamp01((t - j.ini) / j.dur) : t >= j.ini ? 1 : 0;

/** Coordenadas do desenho -> palco (px). */
export const noPalco = (b: DesenhoStoryboard, p: Pt): Pt => ({
  x: b.x + p.x * b.escala,
  y: b.y + p.y * b.escala * (b.plano ?? 1),
});

export type EstadoLapis = { ponta: Pt; anguloGraus: number; pegada: Pt; comprimento: number } | null;

/** Comprimento do lapis no instante t (encolhe ao longo do risco com `encolherAte`). */
export const comprimentoLapis = (b: DesenhoStoryboard, t: number): number => {
  const L = b.lapis;
  if (!L) return 0;
  if (L.encolherAte === undefined) return L.comprimento;
  const ini = L.encolherDesde ?? b.risco.inicio;
  const fim = b.risco.inicio + b.risco.duracao;
  const u = clamp01((t - ini) / Math.max(1e-3, fim - ini));
  return lerp(L.comprimento, L.encolherAte, u);
};

/**
 * Onde esta o lapis no instante t (palco, px): ponta, inclinacao e o ponto
 * onde a mao segura (para a mao do personagem acompanhar).
 */
export const estadoLapis = (amostras: Amostra[], b: DesenhoStoryboard, t: number): EstadoLapis => {
  const L = b.lapis;
  if (!L || amostras.length === 0) return null;
  const janelas = janelasDoRisco(amostras, b.risco);
  const { inicio, duracao, pausaEntreTracos: pausa } = b.risco;
  const fim = inicio + duracao;
  const primeiro = amostras[0].pts[0];
  const ultA = amostras[amostras.length - 1].pts;
  const ultimo = ultA[ultA.length - 1];
  const fora = (p: Pt): Pt => ({ x: p.x + L.afastamento.x, y: p.y + L.afastamento.y });
  let p: Pt | null = null;
  if (t < inicio - L.entradaSegundos) {
    p = L.fora === "fica" ? fora(primeiro) : null;
  } else if (t < inicio) {
    const u = suave((t - (inicio - L.entradaSegundos)) / L.entradaSegundos);
    const de = fora(primeiro);
    p = { x: lerp(de.x, primeiro.x, u), y: lerp(de.y, primeiro.y, u) };
  } else if (t < fim) {
    const ativo = janelas.findIndex((j) => t < j.ini + j.dur);
    const i = ativo < 0 ? janelas.length - 1 : ativo;
    if (t >= janelas[i].ini || i === 0) {
      p = pontoNoProgresso(amostras[i].pts, progressoDe(janelas[i], t));
    } else {
      // pausa: o lapis levanta e vai do fim do traco anterior ao inicio deste
      const anterior = amostras[i - 1].pts;
      const de = anterior[anterior.length - 1];
      const para = amostras[i].pts[0];
      const u = clamp01((t - (janelas[i - 1].ini + janelas[i - 1].dur)) / pausa);
      p = {
        x: lerp(de.x, para.x, suave(u)),
        y: lerp(de.y, para.y, suave(u)) - L.levantarPx * Math.sin(Math.PI * u),
      };
    }
  } else if (t < fim + L.entradaSegundos) {
    const u = suave((t - fim) / L.entradaSegundos);
    const para = fora(ultimo);
    p = { x: lerp(ultimo.x, para.x, u), y: lerp(ultimo.y, para.y, u) };
  } else {
    p = L.fora === "fica" ? fora(ultimo) : null;
  }
  if (!p) return null;
  const riscando = t >= inicio && t < fim;
  const ang = L.anguloGraus + (riscando ? balancoRuido(t, `${b.semente}-lapis`, L.balancoGraus, 0.6) : 0);
  const rad = (ang * Math.PI) / 180;
  const noTraco = noPalco(b, p);
  // lapis cego: a borda lascada fica (grafite + madeira - 10) antes da origem
  const recuo =
    L.semPonta && L.pontaNoTraco
      ? (LAPIS.grafite + LAPIS.madeira - 10) * L.escala
      : 0;
  const ponta = {
    x: noTraco.x - Math.sin(rad) * recuo,
    y: noTraco.y + Math.cos(rad) * recuo,
  };
  // a mao segura logo acima da madeira apontada
  const dist = (LAPIS.grafite + LAPIS.madeira + LAPIS.largura * 0.6) * L.escala;
  const pegada = { x: ponta.x + Math.sin(rad) * dist, y: ponta.y - Math.cos(rad) * dist };
  return { ponta, anguloGraus: ang, pegada, comprimento: comprimentoLapis(b, t) };
};

export const Desenho: React.FC<{
  dados: DesenhoDados;
  desenho: DesenhoStoryboard;
  /** false = a cena desenha o lapis (ex.: na mao do personagem). */
  desenharLapis?: boolean;
}> = ({ dados, desenho: b, desenharLapis = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tAbs = useContext(InicioCenaSegundos) + frame / fps;
  const t = frame / fps;

  const amostras = useAmostras(dados);
  const ws = useMemo(
    () => amostras.map((a, i) => larguras(a, b.traco.pressao, `${b.semente}-${i}`)),
    [amostras, b.traco.pressao, b.semente],
  );
  const centros = useMemo(() => amostras.map((a) => centroide(a.pts)), [amostras]);
  const janelas = janelasDoRisco(amostras, b.risco);
  const progresso = janelas.map((j) => progressoDe(j, t));

  const lapisEstado = desenharLapis ? estadoLapis(amostras, b, t) : null;
  const lapis =
    lapisEstado && b.lapis ? (
      <PontaLapis
        x={lapisEstado.ponta.x}
        y={lapisEstado.ponta.y}
        anguloGraus={lapisEstado.anguloGraus}
        comprimento={lapisEstado.comprimento}
        escala={b.lapis.escala}
        semPonta={b.lapis.semPonta ?? false}
      />
    ) : null;

  const saiu = b.someEm !== undefined && t >= b.someEm;
  if (saiu && !b.contornoFica) return <>{lapis}</>;

  // ---- geometria no frame (irregular parado; fervendo depois da vida) ----
  // depois de sair (contornoFica): so a marca de grafite, parada, sem cor
  const vida = b.vida;
  const vivo = vida !== undefined && t >= vida.em && !saiu;
  const irr = b.traco.irregularidade;
  const pontosDe = (sufixo: string, ampPassada: number) =>
    amostras.map((a, i) => {
      const base = `${b.semente}-${i}${sufixo}`;
      const sem = vivo && vida ? sementeFervendo(base, frame, vida.ferver.quadrosPorPasso) : base;
      // a segunda passada nao soma a fervura (senao sai do contorno)
      const amp = ampPassada > 0 ? irr.amplitude + ampPassada : irr.amplitude + (vivo && vida ? vida.ferver.amplitude : 0);
      const onda = vivo && vida ? vida.ferver.ondaPx : irr.ondaPx;
      const pts = tremer(a, sem, amp, onda);
      const trem = b.traco.tremido;
      // tremido da mao: semente fixa (parado), por cima da irregularidade
      return trem ? tremer({ ...a, pts }, `${b.semente}-${i}${sufixo}-tremido`, trem.amplitude, trem.ondaPx) : pts;
    });
  const pontos = pontosDe("", 0);
  const passada = b.traco.segundaPassada;
  const pontos2 = passada ? pontosDe("-passada", passada.amplitude) : null;

  // ---- vida: estalo, cor, olhos ----
  let sx = 1;
  let sy = 1;
  let raio = 0;
  let fech = 0;
  let ox = 0;
  let oy = 0;
  if (vida && vivo) {
    const e = vida.estalo;
    [sx, sy] = escalaDeformacao(pulsoElastico(t - vida.em, e.intensidade * e.limite, e.frequencia, e.amortecimento));
    raio = dados.raioCor * (vida.entradaCorSegundos > 0 ? suave((t - vida.em) / vida.entradaCorSegundos) : 1);
    if (vida.olhos) {
      const o = vida.olhos;
      fech = fechamentoPiscadas(t, o.piscadas, o.fecharSegundos, o.abrirSegundos);
      if (o.olhar) {
        const ol = olharNoFrame(frame, fps, tAbs, o.olhar);
        ox = ol.x * o.passeioPx;
        oy = ol.y * o.passeioPx;
      }
    }
  }

  const idClip = `cor-${b.semente.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const ehOlho = (i: number) => dados.tracos[i].parte === "olho";
  const transformParte = (i: number) => {
    if (!ehOlho(i)) return undefined;
    const c = centros[i];
    const ey = 1 - OLHO_FECHADO * fech;
    return `translate(${ox} ${oy}) translate(${c.x} ${c.y}) scale(1 ${ey}) translate(${-c.x} ${-c.y})`;
  };

  return (
    <>
      <g transform={`translate(${b.x} ${b.y}) scale(${b.escala} ${b.escala * (b.plano ?? 1)})`}>
        <g
          transform={`translate(${dados.pivoEstalo.x} ${dados.pivoEstalo.y}) scale(${sx} ${sy}) translate(${-dados.pivoEstalo.x} ${-dados.pivoEstalo.y})`}
        >
          {/* segunda passada (mais clara, por baixo de tudo; nunca nos olhos) */}
          {pontos2 && passada
            ? pontos2.map((pts, i) =>
                ehOlho(i) ? null : (
                  <TracoFita
                    key={`p${i}`}
                    fita={fita(
                      pts,
                      ws[i].map((w) => w * passada.fracaoEspessura),
                      progresso[i],
                    )}
                    cor={COR_PASSADA}
                  />
                ),
              )
            : null}
          {/* cor chapada: entra num circulo que se expande a partir de centroCor */}
          {raio > 0 ? (
            <>
              <clipPath id={idClip}>
                <circle cx={dados.centroCor.x} cy={dados.centroCor.y} r={raio} />
              </clipPath>
              <g clipPath={`url(#${idClip})`}>
                {dados.tracos.map((tr, i) =>
                  tr.preencher ? (
                    <path
                      key={i}
                      d={poligono(pontos[i])}
                      fill={ehOlho(i) ? COR_TRACO : COR_MAGICO}
                      transform={transformParte(i)}
                    />
                  ) : null,
                )}
              </g>
            </>
          ) : null}
          {pontos.map((pts, i) => (
            <g key={i} transform={transformParte(i)}>
              <TracoFita fita={fita(pts, ws[i], progresso[i])} cor={COR_TRACO} />
            </g>
          ))}
        </g>
      </g>
      {lapis}
    </>
  );
};
