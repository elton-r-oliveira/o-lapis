import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { LAPIS, PontaLapis } from "../traco/PontaLapis";
import { BORRACHA, Borracha, EtiquetaNaoUsar } from "../objetos/Borracha";

// Sala do vidro (ep. 4, cenas 5 e 6), vista de lado como o laboratorio.
// Parede lisa (com espaco livre para o Teo riscar o martelo), chao
// `papelSombra`, a porta na esquerda (estremece com as batidas e ESTOURA
// aberta), um pedestal no meio com a REDOMA de vidro e o lapis novo (inteiro,
// com ponta) deitado num suporte, e um facho de luz de cima.
// A redoma QUEBRA em `quebraEm`: vira cacos que voam em arco a partir do ponto
// de impacto e ficam espalhados no chao (aleatorio com semente: deterministico).
// Opcional (`lapis.flutua` / `lapis.brilho`): o lapis FLUTUA acima do suporte
// (sobe e desce devagar, gira bem pouco) com um brilho em volta (halo de discos
// translucidos, raios finos girando, faiscas de 4 pontas). Brilho em `branco`:
// o lapis nao foi criado pelo lapis, entao nada de `magico` aqui. Depois da
// quebra ele continua flutuando; em `lapisRetiradoEm` o brilho da um ultimo
// pulso e apaga. O lapis nao ferve (objeto do mundo).
// So grafite: mundo comum. Nenhum tempo fixo aqui: tudo vem do storyboard.

type SalaVidroCompleta = {
  semente: string;
  chaoY: number;
  topoY: number;
  chaoProfundidadePx: number;
  esquerda: number;
  direita: number;
  porta: {
    /** Centro (x) do vao; base = chaoY. */
    x: number;
    largura: number;
    altura: number;
    /** Batidas do outro lado: a folha estremece. */
    batidas: { em: number; intensidade?: number }[];
    batida: { amplitudePx: number; frequencia: number; segundos: number; marcas: boolean };
    /** A porta estoura aberta (mola rapida, bate e volta um pouco). */
    estouraEm?: number;
    estouro?: { frequencia: number; amortecimento: number };
  };
  /** Area livre da parede para o desenho grande (so informativa; nada e desenhado). */
  areaRisco: { x: number; y: number; largura: number; altura: number };
  pedestal: {
    /** Centro (x); fica no chao (chaoY + `fundoPx`). */
    x: number;
    fundoPx: number;
    largura: number;
    altura: number;
  };
  redoma: { raio: number; alturaParede: number };
  /** Lapis novo EM PE num suporte, ponta para cima (`suporteAlturaPx` = bloco embaixo dele). */
  lapis: {
    comprimento: number;
    escala: number;
    suporteAlturaPx: number;
    /** Opcional: o lapis FLUTUA acima do suporte (sobe e desce devagar e gira bem pouco). */
    flutua?: LapisFlutua;
    /** Opcional: o BRILHO do lapis (halo, raios de luz girando, faiscas). Sem isto, nada brilha. */
    brilho?: LapisBrilho;
  };
  /**
   * Facho de luz de cima: largura no topo e no chao, opacidade. `nucleo` (opcional)
   * = um segundo facho, mais estreito e mais forte, em volta da redoma.
   */
  facho: {
    larguraTopo: number;
    larguraBase: number;
    opacidade: number;
    nucleo?: { larguraTopo: number; larguraBase: number; opacidade: number };
  };
  quebraEm?: number;
  /** Ponto do impacto, relativo ao centro da redoma (px): os cacos fogem dele. */
  impacto: { dx: number; dy: number };
  cacos: {
    quantidade: number;
    tamanhoPx: [number, number];
    velocidade: [number, number];
    /** Impulso extra para cima (px/s) e gravidade (px/s^2). */
    subida: number;
    gravidade: number;
    /** Os cacos caem espalhados nesta fundura do chao (px abaixo do chaoY). */
    chao: [number, number];
    /** Distancia maxima (px, na horizontal) do centro da redoma ate onde um caco para: ficam a vista. */
    espalharPx: number;
    /** 0 = todos fogem do impacto; 1 = voam para qualquer lado (explosao). */
    abertura: number;
    giroGrausPorSegundo: number;
  };
  lapisRetiradoEm?: number;
  /**
   * Ep. 5 v3: em vez do lapis novo, a redoma guarda a BORRACHA (parada no
   * suporte, sem flutuar nem brilhar), com a etiqueta "NAO USAR" pendurada na
   * placa do pedestal. `retiradaEm`: quando ele pega a borracha (some daqui).
   */
  conteudo?: {
    borracha: { tamanho: number; escala: number };
    suporteAlturaPx: number;
    etiqueta?: { escala: number; dx: number };
    retiradaEm?: number;
  };
  traco: EstiloLinha;
  tracoLeve: EstiloLinha;
  /**
   * Ep. 5 (mudanca de historia): a sala vira a SALA DE TESTES. Sem pedestal,
   * redoma nem lapis novo: uma bancada com objetos de teste, uma mesinha (onde
   * a cena poe a borracha), uma prancheta e marcas de medicao na parede, e o
   * borrao de grafite que a mao do Teo deixou na parede (aparece em `em`).
   * O facho de luz fica em cima da mesinha.
   */
  testes?: SalaTestes;
};

/** O que so a sala do vidro (ep. 4) usa: na sala de testes (ep. 5) pode faltar. */
type CamposVitrine = "areaRisco" | "pedestal" | "redoma" | "lapis" | "impacto" | "cacos";
export type SalaVidroStoryboard = Omit<SalaVidroCompleta, CamposVitrine> &
  Partial<Pick<SalaVidroCompleta, CamposVitrine>>;
const VITRINE_VAZIA: Pick<SalaVidroCompleta, CamposVitrine> = {
  areaRisco: { x: 0, y: 0, largura: 0, altura: 0 },
  pedestal: { x: 0, fundoPx: 0, largura: 0, altura: 0 },
  redoma: { raio: 0, alturaParede: 0 },
  lapis: { comprimento: 0, escala: 0, suporteAlturaPx: 0 },
  impacto: { dx: 0, dy: 0 },
  cacos: {
    quantidade: 0,
    tamanhoPx: [0, 0],
    velocidade: [0, 0],
    subida: 0,
    gravidade: 0,
    chao: [0, 0],
    espalharPx: 0,
    abertura: 0,
    giroGrausPorSegundo: 0,
  },
};
const completa = (s: SalaVidroStoryboard): SalaVidroCompleta => ({ ...VITRINE_VAZIA, ...s });

export type SalaTestes = {
  /** Mesinha: centro (x), base no chao a `fundoPx` do rodape, tampo a `alturaPx` da base. Opcional. */
  mesa?: { x: number; fundoPx: number; largura: number; alturaPx: number };
  /** Bancada encostada na parede (base no rodape). */
  bancada: { x0: number; x1: number; alturaPx: number };
  prancheta: { x: number; y: number };
  /** Regua de medicao pintada na parede: x e o trecho (y) que ela cobre. */
  medidas: { x: number; de: number; ate: number };
  borrao?: { x: number; y: number; escala: number; em: number };
};

/** Tampo da mesinha da sala de testes (onde a borracha fica). */
export const tampoMesaTestes = (s: SalaVidroStoryboard) =>
  s.testes?.mesa
    ? {
        x: s.testes.mesa.x,
        y: s.chaoY + s.testes.mesa.fundoPx - s.testes.mesa.alturaPx,
      }
    : null;

export type LapisFlutua = {
  /** Folga media (px) entre o topo do suporte e o pe (ponteira) do lapis. */
  alturaPx: number;
  /** Sobe e desce (bob senoidal): amplitude (px) e ciclo (s). */
  amplitudePx: number;
  cicloSegundos: number;
  /** Gira bem pouco para os lados: amplitude (graus) e ciclo (s). */
  giroGraus: number;
  giroCicloSegundos: number;
  /**
   * Mancha de luz no topo do suporte, embaixo do lapis: respira com a altura
   * (lapis mais baixo = mancha maior e mais forte).
   */
  sombra: { larguraPx: number; alturaPx: number; opacidade: number; respira: number };
};

export type LapisBrilho = {
  /** Acende em (s da cena) com fade de `acendeSegundos`; ausente = ja aceso. */
  acendeEm?: number;
  acendeSegundos?: number;
  /** Halo: discos concentricos translucidos (raio px de cada camada, de fora para dentro). */
  halo: {
    raiosPx: number[];
    /** Aura colada no lapis: folga (px) em volta dele e opacidade. */
    auraPx: number;
    auraOpacidade: number;
    /** Opacidade de CADA camada (se somam no meio). */
    opacidade: number;
    /** Respira: variacao relativa do raio (ex. 0.06) num ciclo (s). */
    respira: number;
    cicloSegundos: number;
  };
  /** Raios de luz finos atras do lapis, girando devagar (cunhas chapadas). */
  raios: {
    quantidade: number;
    raioInternoPx: number;
    /** Comprimento de cada raio (px), sorteado com semente entre min e max. */
    comprimentoPx: [number, number];
    larguraGraus: number;
    grausPorSegundo: number;
    opacidade: number;
  };
  /** Estrelinhas de 4 pontas que aparecem e somem em volta (aleatorio com semente). */
  faiscas: {
    quantidade: number;
    /** Distancia do centro do lapis (px): min e max. */
    distanciaPx: [number, number];
    tamanhoPx: [number, number];
    /** Quanto tempo cada uma vive (s) e a pausa (s) ate a proxima naquele "lugar". */
    vidaSegundos: number;
    pausaSegundos: [number, number];
    opacidade: number;
  };
  /**
   * Ultimo pulso quando o lapis e retirado (`lapisRetiradoEm`): o brilho cresce
   * nos `antesSegundos` anteriores, explode para `escala` e apaga em `depoisSegundos`.
   */
  pulso: { antesSegundos: number; depoisSegundos: number; escala: number };
};

/** Pose do lapis flutuando no instante t (s): ponta (em cima), centro e angulo do PontaLapis. */
export const lapisNoInstante = (s0: SalaVidroStoryboard, t: number) => {
  const s = completa(s0);
  const c = coordenadasSalaVidro(s);
  const f = s.lapis.flutua;
  if (!f) return { ponta: c.pontaLapis, centro: c.centroLapis, anguloGraus: c.anguloLapisGraus, deslocamentoY: 0 };
  const dy = f.cicloSegundos > 0 ? -f.amplitudePx * Math.sin((2 * Math.PI * t) / f.cicloSegundos) : 0;
  const giro = f.giroCicloSegundos > 0 ? f.giroGraus * Math.sin((2 * Math.PI * t) / f.giroCicloSegundos + 1.3) : 0;
  const meio = c.comprimentoTotalLapisPx / 2;
  const centro = { x: c.centroLapis.x, y: c.centroLapis.y + dy };
  // o lapis gira em torno do centro: a ponta acompanha
  const a = (giro * Math.PI) / 180;
  const ponta = { x: centro.x + Math.sin(a) * meio, y: centro.y - Math.cos(a) * meio };
  return { ponta, centro, anguloGraus: 180 + giro, deslocamentoY: dy };
};

/** Estrela de 4 pontas (centro na origem), um contorno so. */
const dEstrela4 = (r: number) => {
  const i = r * 0.26;
  return `M 0 ${-r} Q ${i * 0.35} ${-i * 0.35} ${r} 0 Q ${i * 0.35} ${i * 0.35} 0 ${r} Q ${-i * 0.35} ${i * 0.35} ${-r} 0 Q ${-i * 0.35} ${-i * 0.35} 0 ${-r} Z`;
};

/** Tremor da folha da porta (px, em x) e forca das marcas de batida (0..1) no instante t. */
export const tremorDaPorta = (s: SalaVidroStoryboard, t: number) => {
  const p = s.porta;
  let tremor = 0;
  let marcas = 0;
  for (const b of p.batidas) {
    const dt = t - b.em;
    if (dt < 0 || dt > p.batida.segundos) continue;
    const dec = 1 - dt / p.batida.segundos;
    tremor += p.batida.amplitudePx * (b.intensidade ?? 1) * dec * dec * Math.sin(2 * Math.PI * p.batida.frequencia * dt);
    marcas = Math.max(marcas, dec);
  }
  return { tremor, marcas };
};

/** Coordenadas uteis para a cena (porta, area do desenho, redoma, lapis, chao). */
export const coordenadasSalaVidro = (s0: SalaVidroStoryboard) => {
  const s = completa(s0);
  const baseRedoma = s.chaoY + s.pedestal.fundoPx - s.pedestal.altura;
  const r = s.redoma.raio;
  const total = (LAPIS.grafite + LAPIS.madeira + s.lapis.comprimento + LAPIS.ponteira) * s.lapis.escala;
  // a ponteira entra um pouco no bloco do suporte; flutuando, fica `alturaPx` acima dele
  const pontaY = s.lapis.flutua
    ? baseRedoma - s.lapis.suporteAlturaPx - 8 - s.lapis.flutua.alturaPx - total
    : baseRedoma - s.lapis.suporteAlturaPx - total + 14;
  return {
    chaoY: s.chaoY,
    porta: {
      x: s.porta.x,
      esquerda: s.porta.x - s.porta.largura / 2,
      direita: s.porta.x + s.porta.largura / 2,
      topoY: s.chaoY - s.porta.altura,
      baseY: s.chaoY,
    },
    areaRisco: s.areaRisco,
    /** Centro da redoma (meio da cupula) e o topo dela. */
    centroRedoma: { x: s.pedestal.x, y: baseRedoma - (s.redoma.alturaParede + r) / 2 },
    topoRedoma: { x: s.pedestal.x, y: baseRedoma - s.redoma.alturaParede - r },
    /** Topo do pedestal (onde a redoma assenta). */
    topoPedestal: { x: s.pedestal.x, y: baseRedoma },
    /**
     * Lapis em pe: ponta (em cima), centro, comprimento total (px) e angulo para o PontaLapis.
     * Flutuando, e a posicao MEDIA (sem o bob); a do instante vem de `lapisNoInstante`.
     */
    pontaLapis: { x: s.pedestal.x, y: pontaY },
    centroLapis: { x: s.pedestal.x, y: pontaY + total / 2 },
    comprimentoTotalLapisPx: total,
    anguloLapisGraus: 180,
    impacto: {
      x: s.pedestal.x + s.impacto.dx,
      y: baseRedoma - (s.redoma.alturaParede + r) / 2 + s.impacto.dy,
    },
  };
};

type Caco = {
  d: string;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  giro: number;
  rot0: number;
  chao: number;
  tChao: number;
};

const cacosDaRedoma = (s0: SalaVidroStoryboard): Caco[] => {
  const s = completa(s0);
  const c = coordenadasSalaVidro(s);
  const r = s.redoma.raio;
  const base = c.topoPedestal.y;
  const hp = s.redoma.alturaParede;
  const k = s.cacos;
  const sem = (i: number, n: string) => random(`${s.semente}-caco-${i}-${n}`);
  return Array.from({ length: k.quantidade }, (_, i) => {
    // posicao inicial: um ponto da face da redoma
    const u = sem(i, "u") * 2 - 1;
    const x0 = c.topoPedestal.x + u * r * 0.92;
    const topo = base - hp - Math.sqrt(Math.max(0, 1 - u * u)) * r;
    const y0 = lerp(topo + 10, base - 10, sem(i, "v"));
    // forma: 3 ou 4 pontas irregulares
    const nv = sem(i, "n") < 0.5 ? 3 : 4;
    const tam = lerp(k.tamanhoPx[0], k.tamanhoPx[1], sem(i, "t"));
    const pts = Array.from({ length: nv }, (_, j) => {
      const a = ((j + 0.25 + sem(i, `a${j}`) * 0.5) / nv) * Math.PI * 2;
      const rr = tam * (0.55 + 0.45 * sem(i, `r${j}`));
      return `${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr * 0.8).toFixed(1)}`;
    });
    const d = `M ${pts.join(" L ")} Z`;
    // foge do impacto, com um impulso para cima
    let dx = x0 - c.impacto.x;
    let dy = y0 - c.impacto.y;
    const len = Math.hypot(dx, dy) || 1;
    // mistura a direcao do impacto com uma direcao qualquer (abertura)
    const ang = sem(i, "dir") * Math.PI * 2;
    dx = lerp(dx / len, Math.cos(ang), k.abertura);
    dy = lerp(dy / len, Math.sin(ang), k.abertura);
    const len2 = Math.hypot(dx, dy) || 1;
    dx /= len2;
    dy /= len2;
    const v = lerp(k.velocidade[0], k.velocidade[1], sem(i, "vel"));
    const vy = dy * v * 0.6 - k.subida * (0.5 + sem(i, "sub"));
    const chao = s.chaoY + lerp(k.chao[0], k.chao[1], sem(i, "chao"));
    // instante em que toca o chao: y0 + vy t + g t^2 / 2 = chao
    const g = k.gravidade;
    const disc = vy * vy + 2 * g * (chao - y0);
    const tChao = (-vy + Math.sqrt(Math.max(0, disc))) / g;
    // limita o alcance: o caco para dentro de `espalharPx` do centro
    const alvoMax = k.espalharPx * (0.35 + 0.65 * sem(i, "esp"));
    const xFim = x0 + dx * v * tChao;
    const xLim = Math.max(-alvoMax, Math.min(alvoMax, xFim - c.topoPedestal.x)) + c.topoPedestal.x;
    const vx = (xLim - x0) / Math.max(1e-3, tChao);
    return {
      d,
      x0,
      y0,
      vx,
      vy,
      giro: (sem(i, "giro") * 2 - 1) * k.giroGrausPorSegundo,
      rot0: sem(i, "rot") * 360,
      chao,
      tChao,
    };
  });
};

/** A sala de testes (so grafite): bancada, objetos de teste, prancheta, regua, mesinha e o borrao. */
const DecorTestes: React.FC<{
  s: SalaVidroStoryboard;
  T: SalaTestes;
  t: number;
  linha: (d: string, chave: string, cor: string, leve?: boolean) => React.ReactNode;
}> = ({ s, T, t, linha }) => {
  const b = T.bancada;
  const topo = s.chaoY - b.alturaPx;
  const tampo = dRetangulo(b.x0, topo, b.x1 - b.x0, 26);
  const pernas = [b.x0 + 30, b.x1 - 54].map((x) => dRetangulo(x, topo + 26, 24, b.alturaPx - 26));
  const prateleira = dRetangulo(b.x0 + 30, s.chaoY - b.alturaPx * 0.3, b.x1 - b.x0 - 60, 16);
  // objetos de teste em cima da bancada: um cubo, uma caneca, um vaso (com etiquetinhas numeradas)
  const w = b.x1 - b.x0;
  const cx1 = b.x0 + w * 0.2;
  const cx2 = b.x0 + w * 0.5;
  const cx3 = b.x0 + w * 0.78;
  const cubo = `M ${cx1 - 45} ${topo} L ${cx1 - 45} ${topo - 90} L ${cx1 + 45} ${topo - 90} L ${cx1 + 45} ${topo} Z`;
  const cuboTopo = `M ${cx1 - 45} ${topo - 90} L ${cx1 - 25} ${topo - 112} L ${cx1 + 65} ${topo - 112} L ${cx1 + 45} ${topo - 90} Z`;
  const cuboLado = `M ${cx1 + 45} ${topo} L ${cx1 + 65} ${topo - 22} L ${cx1 + 65} ${topo - 112} L ${cx1 + 45} ${topo - 90} Z`;
  const caneca = `M ${cx2 - 36} ${topo - 80} L ${cx2 - 32} ${topo} L ${cx2 + 32} ${topo} L ${cx2 + 36} ${topo - 80} Z`;
  const alca = `M ${cx2 + 34} ${topo - 64} Q ${cx2 + 66} ${topo - 58} ${cx2 + 33} ${topo - 22}`;
  const vaso = `M ${cx3 - 18} ${topo - 120} L ${cx3 - 14} ${topo - 96} Q ${cx3 - 50} ${topo - 60} ${cx3 - 28} ${topo} L ${cx3 + 28} ${topo} Q ${cx3 + 50} ${topo - 60} ${cx3 + 14} ${topo - 96} L ${cx3 + 18} ${topo - 120} Z`;
  const etiquetas = [cx1, cx2, cx3].map((x, i) => (
    <g key={`et-${i}`}>
      <rect x={x - 16} y={topo + 34} width={32} height={20} fill={PALETA.branco} />
      {linha(dRetangulo(x - 16, topo + 34, 32, 20), `etq-${i}`, PALETA.grafite, true)}
      {linha(`M ${x - 8} ${topo + 44} L ${x + 8} ${topo + 44}`, `etq-l-${i}`, PALETA.grafiteClaro, true)}
    </g>
  ));
  // prancheta pendurada num prego, com a lista de testes
  const pr = T.prancheta;
  const prancheta = dRetangulo(pr.x - 70, pr.y, 140, 190);
  const folha = dRetangulo(pr.x - 56, pr.y + 26, 112, 150);
  const prendedor = dRetangulo(pr.x - 30, pr.y - 8, 60, 24);
  // regua na parede
  const md = T.medidas;
  const passos = Math.floor((md.ate - md.de) / 40);
  // mesinha da borracha
  const m = T.mesa;
  const mesinha = (() => {
    if (!m) return null;
    const base = s.chaoY + m.fundoPx;
    const tampoY = base - m.alturaPx;
    const tampoMesa = dRetangulo(m.x - m.largura / 2, tampoY, m.largura, 22);
    const pernaMesa = dRetangulo(m.x - 14, tampoY + 22, 28, m.alturaPx - 22 - 16);
    const peMesa = dRetangulo(m.x - m.largura * 0.32, base - 16, m.largura * 0.64, 16);
    return (
      <>
        <path d={peMesa} fill={PALETA.grafite} />
        <path d={pernaMesa} fill={PALETA.grafiteClaro} />
        {linha(pernaMesa, "mesa-perna", PALETA.grafite)}
        <path d={tampoMesa} fill={PALETA.papelSombra} />
        {linha(tampoMesa, "mesa-tampo", PALETA.grafite)}
      </>
    );
  })();
  // o borrao: a marca da mao suja de grafite (palma e quatro dedos arrastados)
  const bo = T.borrao;
  const borrao =
    bo && t >= bo.em ? (
      <g transform={`translate(${bo.x} ${bo.y}) scale(${bo.escala})`} opacity={0.75}>
        <ellipse cx={0} cy={14} rx={34} ry={40} fill={PALETA.grafiteClaro} />
        {[-24, -8, 8, 24].map((dx, i) => (
          <path
            key={i}
            d={`M ${dx * 0.9} ${-16} L ${dx * 1.15} ${-58 - (i === 1 || i === 2 ? 10 : 0)}`}
            stroke={PALETA.grafiteClaro}
            strokeWidth={15}
            strokeLinecap="round"
          />
        ))}
        <path d="M 30 22 L 52 0" stroke={PALETA.grafiteClaro} strokeWidth={15} strokeLinecap="round" />
      </g>
    ) : null;
  return (
    <g>
      {/* regua de medicao e borrao (na parede, atras de tudo) */}
      {linha(`M ${md.x} ${md.de} L ${md.x} ${md.ate}`, "regua", PALETA.grafite)}
      {Array.from({ length: passos + 1 }, (_, i) =>
        linha(
          `M ${md.x} ${md.de + i * 40} L ${md.x + (i % 5 === 0 ? 40 : 20)} ${md.de + i * 40}`,
          `regua-${i}`,
          PALETA.grafite,
          true,
        ),
      )}
      {borrao}
      <path d={prancheta} fill={PALETA.grafiteClaro} />
      {linha(prancheta, "prancheta", PALETA.grafite)}
      <path d={folha} fill={PALETA.branco} />
      {linha(folha, "prancheta-folha", PALETA.grafite, true)}
      {[0, 1, 2, 3, 4].map((i) =>
        linha(
          `M ${pr.x - 44} ${pr.y + 50 + i * 26} L ${pr.x + (i % 2 ? 20 : 36)} ${pr.y + 50 + i * 26}`,
          `prancheta-l-${i}`,
          PALETA.grafiteClaro,
          true,
        ),
      )}
      <path d={prendedor} fill={PALETA.grafite} />
      <circle cx={pr.x} cy={pr.y - 30} r={6} fill={PALETA.grafiteEscuro} />
      {linha(`M ${pr.x} ${pr.y - 30} L ${pr.x - 26} ${pr.y - 6} M ${pr.x} ${pr.y - 30} L ${pr.x + 26} ${pr.y - 6}`, "prancheta-fio", PALETA.grafite, true)}
      {/* bancada */}
      {pernas.map((d, i) => (
        <g key={`perna-${i}`}>
          <path d={d} fill={PALETA.grafiteClaro} />
          {linha(d, `perna-${i}`, PALETA.grafite)}
        </g>
      ))}
      <path d={prateleira} fill={PALETA.papelSombra} />
      {linha(prateleira, "prateleira", PALETA.grafite)}
      <path d={tampo} fill={PALETA.papelSombra} />
      {linha(tampo, "tampo", PALETA.grafite)}
      {/* objetos de teste */}
      <path d={cuboLado} fill={PALETA.grafiteClaro} />
      <path d={cuboTopo} fill={PALETA.papelSombra} />
      <path d={cubo} fill={PALETA.papel} />
      {linha(cubo, "cubo", PALETA.grafite)}
      {linha(cuboTopo, "cubo-topo", PALETA.grafite)}
      {linha(cuboLado, "cubo-lado", PALETA.grafite)}
      <path d={caneca} fill={PALETA.papel} />
      {linha(caneca, "caneca", PALETA.grafite)}
      {linha(alca, "alca", PALETA.grafite)}
      <path d={vaso} fill={PALETA.papelSombra} />
      {linha(vaso, "vaso", PALETA.grafite)}
      {etiquetas}
      {/* mesinha (v2; na v3 a borracha fica na redoma) */}
      {mesinha}
    </g>
  );
};

export const SalaVidro: React.FC<{
  sala: SalaVidroStoryboard;
  /**
   * "tudo" (padrao); "fundo" = sem os cacos; "cacos" = so os cacos (para
   * desenhar os cacos NA FRENTE dos personagens: fundo -> personagens -> cacos).
   */
  camada?: "tudo" | "fundo" | "cacos";
}> = ({ sala: s0, camada = "tudo" }) => {
  const s = completa(s0);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const linha = (d: string, chave: string, cor: string, leve = false) => (
    <LinhaLapis
      key={chave}
      d={d}
      semente={`${s.semente}-${chave}`}
      estilo={leve ? s.tracoLeve : s.traco}
      cor={cor}
    />
  );
  const c = coordenadasSalaVidro(s);
  // contorno fino das faiscas (mais leve que o tracoLeve: sao pequenas)
  const tracoFaisca: EstiloLinha = {
    ...s.tracoLeve,
    pressao: { ...s.tracoLeve.pressao, espessura: s.tracoLeve.pressao.espessura * 0.75 },
  };
  const fundo = s.chaoY + s.chaoProfundidadePx;
  const w = s.direita - s.esquerda;

  // ---- porta: batidas (a folha estremece) e estouro ----
  const p = s.porta;
  const { tremor, marcas } = tremorDaPorta(s, t);
  let abre = 0;
  if (p.estouraEm !== undefined && p.estouro && t >= p.estouraEm) {
    const dt = t - p.estouraEm;
    abre = 1 - Math.exp(-p.estouro.amortecimento * dt) * Math.cos(2 * Math.PI * p.estouro.frequencia * dt);
    abre = Math.min(1.08, abre);
  }
  const x0 = p.x - p.largura / 2;
  const y0 = s.chaoY - p.altura;
  const ang = clamp01(abre) * 0.45 * Math.PI + Math.max(0, abre - 1) * 0.3;
  const livreX = x0 + p.largura * Math.cos(ang);
  const cresce = 22 * Math.sin(ang);
  const folha = `M ${x0} ${y0} L ${livreX} ${y0 - cresce} L ${livreX} ${s.chaoY + cresce * 0.3} L ${x0} ${s.chaoY} Z`;

  // ---- pedestal e redoma ----
  const pe = s.pedestal;
  const peChao = s.chaoY + pe.fundoPx;
  const base = c.topoPedestal.y;
  const r = s.redoma.raio;
  const hp = s.redoma.alturaParede;
  const T = s.testes;
  const cx = T?.mesa ? T.mesa.x : pe.x;
  // a redoma aparece na sala do vidro (ep. 4) e na de testes quando o storyboard traz o pedestal (ep. 5 v3)
  const comRedoma = !T || !!s0.pedestal;
  const ct = s.conteudo;
  const quebrou = s.quebraEm !== undefined && t >= s.quebraEm;
  const domo = `M ${cx - r} ${base} L ${cx - r} ${base - hp} A ${r} ${r} 0 0 1 ${cx + r} ${base - hp} L ${cx + r} ${base}`;
  const placaW = r * 2 + 50;
  const colunaW = pe.largura;
  const pedBaseW = pe.largura + 60;
  const coluna = dRetangulo(cx - colunaW / 2, base + 28, colunaW, peChao - 30 - base - 28);
  // o que sobra da redoma depois da quebra: um toco de vidro dentado
  const toco = (() => {
    let d = `M ${cx - r} ${base} L ${cx - r} ${base - 46}`;
    const n = 9;
    for (let i = 1; i <= n; i++) {
      const xx = cx - r + (2 * r * i) / n;
      const yy = base - (i % 2 ? 10 : 30) - random(`${s.semente}-toco-${i}`) * 26;
      d += ` L ${xx.toFixed(1)} ${yy.toFixed(1)}`;
    }
    return `${d} L ${cx + r} ${base}`;
  })();

  // ---- lapis ----
  const lapisVisivel = s.lapisRetiradoEm === undefined || t < s.lapisRetiradoEm;
  const sup = ct ? ct.suporteAlturaPx : s.lapis.suporteAlturaPx;
  // flutuando: depois de retirado, o brilho fica onde o lapis estava (ultimo instante)
  const lp = lapisNoInstante(s, lapisVisivel ? t : (s.lapisRetiradoEm as number));
  const fl = s.lapis.flutua;

  // ---- brilho: intensidade (acende, ultimo pulso, apaga) e escala do pulso ----
  const br = s.lapis.brilho;
  let brilhoI = 0;
  let brilhoEscala = 1;
  if (br) {
    brilhoI =
      br.acendeEm === undefined ? 1 : suave((t - br.acendeEm) / Math.max(1e-3, br.acendeSegundos ?? 0.5));
    const tr = s.lapisRetiradoEm;
    if (tr !== undefined) {
      const pu = br.pulso;
      if (t < tr) {
        // cresce um pouco antes da mao pegar
        const u = suave((t - (tr - pu.antesSegundos)) / Math.max(1e-3, pu.antesSegundos));
        brilhoI *= 1 + 0.35 * u;
        brilhoEscala = 1 + 0.25 * u;
      } else {
        // estoura para `escala` e apaga
        const v = clamp01((t - tr) / Math.max(1e-3, pu.depoisSegundos));
        const saida = 1 - (1 - v) * (1 - v);
        brilhoEscala = lerp(1.25, pu.escala, saida);
        brilhoI *= 1.35 * (1 - suave(v));
      }
    }
  }
  const brilho = (() => {
    if (!br || brilhoI <= 0.001) return { atras: null, frente: null };
    const { x: bx, y: by } = lp.centro;
    const k = brilhoEscala;
    const op = (o: number) => Math.min(1, o * brilhoI);
    // raios finos girando devagar (cunhas chapadas, uma por path)
    const ra = br.raios;
    const giro = ra.grausPorSegundo * t;
    const raios = Array.from({ length: ra.quantidade }, (_, i) => {
      const a = ((i / ra.quantidade) * 360 + (random(`${s.semente}-raio-a-${i}`) - 0.5) * 8 + giro) * (Math.PI / 180);
      const len = lerp(ra.comprimentoPx[0], ra.comprimentoPx[1], random(`${s.semente}-raio-l-${i}`));
      const w = (ra.larguraGraus * Math.PI) / 180;
      const r0 = ra.raioInternoPx * k;
      const r1 = (ra.raioInternoPx + len) * k;
      const pt = (r: number, aa: number) => `${(bx + Math.cos(aa) * r).toFixed(1)} ${(by + Math.sin(aa) * r).toFixed(1)}`;
      return (
        <path
          key={`raio-${i}`}
          d={`M ${pt(r0, a - w * 0.2)} L ${pt(r1, a - w / 2)} L ${pt(r1, a + w / 2)} L ${pt(r0, a + w * 0.2)} Z`}
          fill={PALETA.branco}
          opacity={op(ra.opacidade)}
        />
      );
    });
    // halo: discos concentricos translucidos que respiram
    const h = br.halo;
    const resp = 1 + h.respira * Math.sin((2 * Math.PI * t) / Math.max(1e-3, h.cicloSegundos));
    const halo = h.raiosPx.map((rr, i) => (
      <circle key={`halo-${i}`} cx={bx} cy={by} r={rr * k * resp} fill={PALETA.branco} opacity={op(h.opacidade)} />
    ));
    // aura colada no lapis: um contorno largo de luz que acompanha o giro
    const tot = c.comprimentoTotalLapisPx;
    const larg = LAPIS.largura * s.lapis.escala + h.auraPx * 2;
    const aura = lapisVisivel ? (
      <rect
        x={-larg / 2}
        y={-tot / 2 - h.auraPx}
        width={larg}
        height={tot + h.auraPx * 2}
        rx={larg / 2}
        fill={PALETA.branco}
        opacity={op(h.auraOpacidade)}
        transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(lp.anguloGraus - 180).toFixed(2)}) scale(${k.toFixed(3)})`}
      />
    ) : null;
    // faiscas: cada "lugar" acende, vive `vidaSegundos` e espera uma pausa sorteada
    const fa = br.faiscas;
    const faiscas = Array.from({ length: fa.quantidade }, (_, i) => {
      const per = fa.vidaSegundos + lerp(fa.pausaSegundos[0], fa.pausaSegundos[1], random(`${s.semente}-faisca-p-${i}`));
      const tt = t + random(`${s.semente}-faisca-f-${i}`) * per;
      const n = Math.floor(tt / per);
      const u = (tt - n * per) / fa.vidaSegundos;
      if (u >= 1) return null;
      const sem = (q: string) => random(`${s.semente}-faisca-${i}-${n}-${q}`);
      const a = sem("a") * Math.PI * 2;
      const dist = lerp(fa.distanciaPx[0], fa.distanciaPx[1], sem("d")) * k;
      const tam = lerp(fa.tamanhoPx[0], fa.tamanhoPx[1], sem("t"));
      const esc = Math.sin(Math.PI * u);
      // nunca abaixo do topo do pedestal: as de baixo sao espelhadas para cima
      let fy = by + Math.sin(a) * dist * 1.15;
      if (fy > base - tam) fy = by - (fy - by);
      const d = dEstrela4(tam);
      return (
        <g
          key={`faisca-${i}`}
          transform={`translate(${(bx + Math.cos(a) * dist).toFixed(1)} ${fy.toFixed(1)}) rotate(${(u * 25).toFixed(1)}) scale(${esc.toFixed(3)})`}
          opacity={op(fa.opacidade)}
        >
          <path d={d} fill={PALETA.branco} />
          <LinhaLapis d={d} semente={`${s.semente}-faisca-${i}`} estilo={tracoFaisca} cor={PALETA.grafite} />
        </g>
      );
    });
    return {
      // cortado no topo do pedestal: a luz nao atravessa a placa nem a coluna
      atras: (
        <g>
          <clipPath id={`${s.semente}-brilho-corte`}>
            <rect x={s.esquerda} y={s.topoY} width={w} height={base - s.topoY} />
          </clipPath>
          <g clipPath={`url(#${s.semente}-brilho-corte)`}>
            {raios}
            {halo}
            {aura}
          </g>
        </g>
      ),
      frente: <g>{faiscas}</g>,
    };
  })();

  // mancha de luz no topo do suporte: respira com a altura do lapis
  const manchaSuporte = (() => {
    if (!fl || (!lapisVisivel && brilhoI <= 0.001)) return null;
    const alto = fl.amplitudePx > 0 ? -lp.deslocamentoY / fl.amplitudePx : 0; // -1 baixo .. 1 alto
    const f = 1 - fl.sombra.respira * alto;
    const forca = lapisVisivel ? 1 : Math.min(1, brilhoI);
    return (
      <ellipse
        cx={cx}
        cy={base - sup - 8}
        rx={(fl.sombra.larguraPx / 2) * f}
        ry={(fl.sombra.alturaPx / 2) * f}
        fill={PALETA.branco}
        opacity={clamp01(fl.sombra.opacidade * f * forca)}
      />
    );
  })();
  const bloco = (
    <g>
      <rect x={cx - 46} y={base - sup} width={92} height={sup} fill={PALETA.grafite} />
      <rect x={cx - 56} y={base - sup - 8} width={112} height={12} fill={PALETA.grafiteEscuro} />
    </g>
  );

  // ---- cacos ----
  const cacos = quebrou ? cacosDaRedoma(s) : [];
  const tq = quebrou ? t - (s.quebraEm as number) : 0;
  const deitar = 0.08;

  const pedacos = cacos.map((k, i) => {
    const tt = Math.min(tq, k.tChao);
    const x = k.x0 + k.vx * tt + (tq > k.tChao ? k.vx * 0.06 * suave((tq - k.tChao) / 0.2) : 0);
    const y = k.y0 + k.vy * tt + (s.cacos.gravidade * tt * tt) / 2;
    const rot = k.rot0 + k.giro * tt;
    // pousou: deita no chao (achata), num instante curto
    const deitado = tq > k.tChao ? suave((tq - k.tChao) / deitar) : 0;
    const sy = lerp(1, 0.5, deitado);
    return (
      <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1 ${sy.toFixed(3)}) rotate(${rot.toFixed(1)})`}>
        <path d={k.d} fill={PALETA.branco} opacity={0.75} />
        <LinhaLapis d={k.d} semente={`${s.semente}-caco-${i}`} estilo={s.tracoLeve} cor={PALETA.grafite} />
      </g>
    );
  });
  if (camada === "cacos") return <g>{pedacos}</g>;

  return (
    <g>
      {/* chao e parede */}
      <rect x={s.esquerda} y={s.chaoY} width={w} height={fundo - s.chaoY} fill={PALETA.papelSombra} />
      {[0.14, 0.45].map((f, i) => {
        const y = s.chaoY + s.chaoProfundidadePx * f;
        return linha(`M ${s.esquerda} ${y} L ${s.direita} ${y}`, `chao-${i}`, PALETA.grafiteClaro, true);
      })}
      {linha(`M ${s.esquerda} ${s.chaoY} L ${s.direita} ${s.chaoY}`, "rodape", PALETA.grafite)}

      {/* facho de luz (atras do pedestal) e a luminaria de teto */}
      <path
        d={`M ${cx - s.facho.larguraTopo / 2} ${s.topoY} L ${cx + s.facho.larguraTopo / 2} ${s.topoY} L ${cx + s.facho.larguraBase / 2} ${peChao} L ${cx - s.facho.larguraBase / 2} ${peChao} Z`}
        fill={PALETA.branco}
        opacity={s.facho.opacidade}
      />
      <ellipse cx={cx} cy={peChao} rx={s.facho.larguraBase / 2} ry={34} fill={PALETA.branco} opacity={s.facho.opacidade * 1.4} />
      {s.facho.nucleo ? (
        <path
          d={`M ${cx - s.facho.nucleo.larguraTopo / 2} ${s.topoY} L ${cx + s.facho.nucleo.larguraTopo / 2} ${s.topoY} L ${cx + s.facho.nucleo.larguraBase / 2} ${peChao} L ${cx - s.facho.nucleo.larguraBase / 2} ${peChao} Z`}
          fill={PALETA.branco}
          opacity={s.facho.nucleo.opacidade}
        />
      ) : null}

      {/* porta: vao escuro, folha (estremece / estoura) e batente */}
      <rect x={x0} y={y0} width={p.largura} height={p.altura} fill={PALETA.grafiteEscuro} />
      <g transform={`translate(${tremor} 0)`}>
        <path d={folha} fill={PALETA.papelSombra} />
        {linha(folha, "folha", PALETA.grafite)}
        {[0.1, 0.55].map((f, k) => {
          const ya = y0 + p.altura * f;
          const yb = ya + p.altura * 0.33;
          const xa = x0 + (livreX - x0) * 0.18;
          const xb = x0 + (livreX - x0) * 0.82;
          return Math.abs(xb - xa) > 8
            ? linha(dRetangulo(xa, ya, xb - xa, yb - ya), `almofada-${k}`, PALETA.grafiteClaro)
            : null;
        })}
        <circle cx={x0 + (livreX - x0) * 0.86} cy={y0 + p.altura * 0.5} r={9} fill={PALETA.grafite} />
      </g>
      {linha(dRetangulo(x0 - 16, y0 - 16, p.largura + 32, p.altura + 16), "batente", PALETA.grafite)}
      {/* marcas de batida: tracinhos de impacto ao lado do batente (somem com o tremor) */}
      {p.batida.marcas && marcas > 0.05 ? (
        <g opacity={suave(marcas * 1.6)}>
          {[-0.12, 0, 0.12].map((f, i) => {
            const my = y0 + p.altura * (0.48 + f);
            const mx = x0 + p.largura + 36;
            return linha(`M ${mx} ${my} L ${mx + 46 - Math.abs(f) * 120} ${my + f * 120}`, `marca-${i}`, PALETA.grafite);
          })}
        </g>
      ) : null}

      {T ? <DecorTestes s={s} T={T} t={t} linha={linha} /> : null}
      {!comRedoma ? null : (
      <>
      {/* pedestal */}
      <rect x={cx - pedBaseW / 2} y={peChao - 30} width={pedBaseW} height={30} fill={PALETA.grafite} />
      <path d={coluna} fill={PALETA.papelSombra} />
      {linha(coluna, "coluna", PALETA.grafite)}
      {linha(`M ${cx - colunaW / 2 + 40} ${base + 60} L ${cx - colunaW / 2 + 40} ${peChao - 60}`, "frisa", PALETA.grafiteClaro, true)}
      <rect x={cx - placaW / 2} y={base} width={placaW} height={28} fill={PALETA.grafiteEscuro} />
      {ct?.etiqueta ? (
        <g
          transform={`translate(${cx + ct.etiqueta.dx} ${base + 22}) rotate(${3 * Math.sin(t * 1.7)}) scale(${ct.etiqueta.escala})`}
        >
          <EtiquetaNaoUsar />
        </g>
      ) : null}

      {/* brilho atras (raios e halo), suporte, mancha de luz e o lapis novo (flutuando ou no suporte) */}
      {brilho.atras}
      {bloco}
      {manchaSuporte}
      {ct ? (
        ct.retiradaEm === undefined || t < ct.retiradaEm ? (
          // a borracha parada no suporte (a base dela encosta no bloco)
          <g
            transform={`translate(${cx} ${base - sup - 8 - (BORRACHA.altura / 2 + BORRACHA.lado) * ct.borracha.escala}) scale(${ct.borracha.escala})`}
          >
            <Borracha tamanho={ct.borracha.tamanho} />
          </g>
        ) : null
      ) : lapisVisivel ? (
        <PontaLapis
          x={lp.ponta.x}
          y={lp.ponta.y}
          anguloGraus={lp.anguloGraus}
          comprimento={s.lapis.comprimento}
          escala={s.lapis.escala}
        />
      ) : null}

      {/* redoma: vidro levemente transparente, contorno a lapis e faixas de brilho */}
      {!quebrou ? (
        <g>
          <path d={`${domo} Z`} fill={PALETA.branco} opacity={0.28} />
          <path
            d={`M ${cx - r * 0.66} ${base - 24} L ${cx - r * 0.66} ${base - hp} A ${r * 0.66} ${r * 0.66} 0 0 1 ${cx - r * 0.2} ${base - hp - r * 0.63}`}
            fill="none"
            stroke={PALETA.branco}
            strokeWidth={16}
            strokeLinecap="round"
            opacity={0.9}
          />
          <path
            d={`M ${cx - r * 0.42} ${base - hp * 0.55} L ${cx - r * 0.42} ${base - hp * 0.95}`}
            fill="none"
            stroke={PALETA.branco}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={0.9}
          />
          <path
            d={`M ${cx + r * 0.74} ${base - hp * 0.35} L ${cx + r * 0.74} ${base - hp * 0.75}`}
            fill="none"
            stroke={PALETA.branco}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={0.8}
          />
          {linha(domo, "redoma", PALETA.grafite)}
        </g>
      ) : (
        <g>
          <path d={`${toco} Z`} fill={PALETA.branco} opacity={0.35} />
          {linha(toco, "toco", PALETA.grafite)}
        </g>
      )}

      {/* faiscas na frente do vidro */}
      {brilho.frente}
      </>
      )}

      {/* cacos voando e depois deitados no chao */}
      {camada === "tudo" ? pedacos : null}
    </g>
  );
};
