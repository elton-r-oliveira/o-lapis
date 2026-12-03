import { staticFile } from "remotion";
import type { BalancoCamera, EasingCamera } from "./components/camera/CameraAproximacao";
import type { ExpressaoCrianca } from "./components/personagens/Crianca";
import type { AnimacaoMascote } from "./components/personagens/MascoteAnimado";
import type { ExpressaoMascote, PoseMascote } from "./components/personagens/MascoteCoelho";
import type { PALETA } from "./components/paleta";
import type { CenarioTelaProps } from "./components/tela/CenarioTela";

export type Vec3 = [number, number, number];

export type CorPaleta = keyof typeof PALETA;

// Omit que preserva unioes discriminadas.
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type CameraStoryboard = {
  tipo: "aproximacao";
  de: Vec3;
  para: Vec3;
  /** Para onde a camera olha no inicio. */
  alvo: Vec3;
  /** Para onde olha no fim (padrao: igual a `alvo`). */
  alvoPara?: Vec3;
  /** Campo de visao vertical, em graus (padrao 40). */
  fov?: number;
  easing?: EasingCamera;
  balanco?: BalancoCamera;
  /** Segundos (relativos a cena) em que a aproximacao comeca (padrao 0). */
  inicioSegundos?: number;
};

/** Camera parada (so quando pedido explicitamente; ver regra 7 do CLAUDE.md). */
export type CameraFixaStoryboard = {
  tipo: "fixa";
  posicao: Vec3;
  alvo: Vec3;
  /** Campo de visao vertical, em graus. */
  fov: number;
};

// O que aparece na tela da TV quando ela esta acesa.
export type ConteudoTela =
  | { tipo: "nenhum" }
  | { tipo: "numero"; texto: string; cor: CorPaleta }
  | { tipo: "programa"; numero: string }
  | {
      tipo: "mascote";
      expressao: ExpressaoMascote;
      inclinacaoCabeca: number;
      /** Movimentos de espera (idle); ver excecao da regra 6 no CLAUDE.md. */
      animacao?: AnimacaoMascote;
      /** Deslocamento [x, y] no espaco da tela e pose; vale o ultimo cujo inicio ja passou.
       *  Em pe, a origem sao os pes; sentado, e o assento. `escala` (padrao 1) multiplica o tamanho. */
      posicoes?: {
        aPartirDeSegundos: number;
        x: number;
        y: number;
        pose?: PoseMascote;
        escala?: number;
        /** false = mascote some a partir daqui (padrao true). */
        visivel?: boolean;
      }[];
      /** Rosto sombrio (0 a 1): valor fixo ou rampa de `de` a `para` entre
       *  inicioSegundos e fimSegundos, com easing u^potencia (lento no comeco). */
      sombrio?: number | SombrioStoryboard;
      /** Fade de entrada (opacidade 0 -> 1 com easing u^potencia: quase nada no comeco). */
      entrada?: { inicioSegundos: number; duracaoSegundos: number; potencia: number };
    };

export type SombrioStoryboard = {
  de: number;
  para: number;
  inicioSegundos: number;
  fimSegundos: number;
  potencia: number;
};

export type TelaStoryboard = {
  /** Segundos (relativos ao inicio da cena) em que a tela acende. null = desligada a cena toda. */
  acendeEmSegundos: number | null;
  /** Duracao do efeito de ligar do tubo (linha que abre na vertical). 0 = acende seco. */
  efeitoAcenderSegundos: number;
  /** Cor de fundo da tela acesa. */
  fundo: CorPaleta;
  conteudo: ConteudoTela;
};

export type CenaTVStoryboard = {
  id: string;
  cenario: "tv-tubo";
  duracaoSegundos: number;
  camera: CameraStoryboard;
  tela: TelaStoryboard;
};

export type TelaSalaStoryboard = {
  /** Plano de cor atras do conteudo (o programa ja traz o proprio fundo). */
  fundo?: CorPaleta;
  conteudo: ConteudoTela;
  /** Fracao da altura da tela, embaixo, reservada a legenda (so cor lisa escura). */
  margemLegenda?: number;
  /** Cenarios atras do mascote; vale o ultimo cujo inicio ja passou. */
  cenarios?: (DistributiveOmit<CenarioTelaProps, "margemLegenda"> & { aPartirDeSegundos: number })[];
  /** Flash de estatica cobrindo a tela. */
  estatica?: { inicioSegundos: number; frames: number };
  /** Efeito de TV de tubo desligando (imagem vira linha e depois ponto). */
  desligar?: { inicioSegundos: number; duracaoSegundos: number; fracaoLinha: number };
  /** A partir deste instante a TV fica desligada (sem brilho; so reflexo na tela). */
  tvDesligadaAPartirDeSegundos?: number;
  /** Numeros no balao de fala, um por vez, em ritmo constante. */
  contagem?: { de: number; ate: number; inicioSegundos: number; intervaloSegundos: number };
};

// Sala: crianca de costas no sofa assistindo a TV ligada.
export type CenaSalaStoryboard = {
  id: string;
  cenario: "sala";
  duracaoSegundos: number;
  camera: CameraStoryboard | CameraFixaStoryboard;
  tela: TelaSalaStoryboard;
  /** Ausente = a crianca nao aparece na cena. */
  crianca?: { expressao: ExpressaoCrianca };
};

// Uniao de todos os tipos de cena. Novos cenarios entram aqui.
export type CenaStoryboard = CenaTVStoryboard | CenaSalaStoryboard;

export type Storyboard = {
  fps: number;
  largura: number;
  altura: number;
  /**
   * Blocos de layout compartilhados entre cenas (ex.: a mesma sala miniatura na
   * "cenario-muda" e no "reflexo"). Um cenario da tela com `"disposicao": "<nome>"`
   * recebe o bloco como base do `layout`; o que o proprio `layout` traz
   * (cores, rodape, camada...) e mesclado por cima. Ver resolverDisposicoes.
   */
  disposicoes?: Record<string, Record<string, unknown>>;
  cenas: CenaStoryboard[];
};

type Objeto = Record<string, unknown>;
const ehObjeto = (v: unknown): v is Objeto =>
  typeof v === "object" && v !== null && !Array.isArray(v);

// Mescla profunda: `por cima` vence; objetos sao mesclados campo a campo.
const mesclar = (base: Objeto, porCima: Objeto): Objeto => {
  const r: Objeto = { ...base };
  for (const [k, v] of Object.entries(porCima)) {
    r[k] = ehObjeto(v) && ehObjeto(r[k]) ? mesclar(r[k] as Objeto, v) : v;
  }
  return r;
};

/**
 * Troca cada `disposicao` dos cenarios da tela pelo bloco de
 * `storyboard.disposicoes`, mesclado com o `layout` do cenario. Os numeros
 * do bloco estao no espaco da tela (escala = unidades da tela por unidade da
 * Sala); no tipo "sala" a `escala` geral fica 1 se o layout nao disser outra.
 */
export const resolverDisposicoes = (sb: Storyboard): Storyboard => {
  const blocos = sb.disposicoes ?? {};
  return {
    ...sb,
    cenas: sb.cenas.map((cena) => {
      const tela = (cena as Objeto).tela as Objeto | undefined;
      const cenarios = tela?.cenarios as Objeto[] | undefined;
      if (!tela || !cenarios) return cena;
      return {
        ...cena,
        tela: {
          ...tela,
          cenarios: cenarios.map((c) => {
            const nome = c.disposicao;
            if (typeof nome !== "string") return c;
            const bloco = blocos[nome];
            if (!bloco) throw new Error(`storyboard: disposicao "${nome}" nao existe`);
            const base = c.tipo === "sala" ? { escala: 1, ...bloco } : bloco;
            const { disposicao: _d, ...resto } = c;
            return { ...resto, layout: mesclar(base, (c.layout as Objeto) ?? {}) };
          }),
        },
      } as CenaStoryboard;
    }),
  };
};

export const duracaoCenaFrames = (cena: CenaStoryboard, fps: number): number =>
  Math.max(1, Math.round(cena.duracaoSegundos * fps));

export const carregarStoryboard = async (): Promise<Storyboard> => {
  const res = await fetch(staticFile("storyboard.json"));
  return resolverDisposicoes((await res.json()) as Storyboard);
};
