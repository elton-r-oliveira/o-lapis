import { staticFile } from "remotion";
import {
  carregarTimestamps,
  ehRefPalavra,
  Momento,
  PalavraTempo,
  segundosDaPalavra,
} from "./animacao/timestamps";
import type { BonecoStoryboard } from "./components/boneco/Boneco";
import type { CameraStoryboard } from "./components/camera/Camera2D";
import type { RuaStoryboard } from "./components/cenarios/Rua";
import type { PacoteStoryboard } from "./components/objetos/Pacote";
import type { TituloStoryboard } from "./components/tela/Titulo";
import type {
  FolhaStoryboard,
  MesaStoryboard,
} from "./components/cenarios/Mesa";
import type { JanelaStoryboard } from "./components/cenarios/Janela";
import type { PerseguidorStoryboard } from "./components/personagens/Perseguidor";
import type { RealStoryboard } from "./components/objetos/MacaReal";
import type { LapisMesaStoryboard } from "./components/objetos/LapisMesa";
import type { DesenhoStoryboard } from "./components/traco/Desenho";
import type { NomeDesenho } from "./desenhos";
import type { SkateStoryboard } from "./components/objetos/SkateReal";
import type { BananaRealStoryboard } from "./components/objetos/BananaReal";
import type { BalaoPensamentoStoryboard } from "./components/balao/BalaoPensamento";
import type { InterrogacaoStoryboard } from "./components/balao/Interrogacao";
import type { PosteStoryboard } from "./components/cenarios/Poste";
import type { CarroStoryboard } from "./components/cenarios/Carro";
import type { PortaStoryboard } from "./components/cenarios/Porta";
import type { MuroObraStoryboard } from "./components/cenarios/MuroObra";
import type { BecoStoryboard } from "./components/cenarios/Beco";
import type { PortaParedeStoryboard } from "./components/cenarios/PortaParede";
import type { VinhetaStoryboard } from "./components/vinheta/Vinheta";
import type { FolhaVentoStoryboard } from "./components/cenarios/FolhaVento";
import type { GatoStoryboard } from "./components/personagens/Gato";
import type { PassaroStoryboard } from "./components/personagens/Passaro";
import type { PedestreStoryboard } from "./components/personagens/Pedestre";

// Storyboard de um episodio: public/episodios/<ep>/storyboard.json.
// Os tipos abaixo sao o storyboard JA RESOLVIDO: todo Momento vira numero
// (segundos relativos ao inicio da cena). No JSON, onde o tipo diz `number`
// para um instante, pode vir uma referencia a palavra (ver animacao/timestamps).

type CenaBase = {
  id: string;
  duracaoSegundos: number;
  camera: CameraStoryboard;
  /**
   * Entrada da cena. Padrao: corte seco. "dissolver": esta cena aparece por
   * cima da anterior em `segundos` (a anterior continua andando por baixo).
   * Nao muda o tempo de nenhuma cena: a sincronia com a fala fica igual.
   */
  transicao?: { tipo: "dissolver"; segundos: number };
  /**
   * Efeitos sonoros RESERVADOS (ainda nao ha sistema de SFX: nada toca).
   * Ficam no storyboard com o instante amarrado a palavra para a mixagem.
   */
  sons?: SomStoryboard[];
  /**
   * false = cena desligada: sai do episodio (nao conta no tempo). So para cenas
   * sem fala, como a vinheta final.
   */
  ativa?: boolean;
};

export type SomStoryboard = { em: number; nome: string; nota?: string };

// Papel liso: cena vazia (fundo da serie). Novos cenarios entram na uniao.
export type CenaPapelStoryboard = CenaBase & { cenario: "papel" };

// Rua: parede, calcada, pacote e o Teo (ep. 1, cenas 1 e 2).
export type CenaRuaStoryboard = CenaBase & {
  cenario: "rua";
  rua: RuaStoryboard;
  /** Pacote encostado na parede (ep. 1); ausente = rua sem pacote. */
  pacote?: PacoteStoryboard;
  teo: BonecoStoryboard;
  /** Titulo fixo na tela (fora da camera). */
  titulo?: TituloStoryboard;
  /** "?" de duvida acima da cabeca do Teo (na frente dele, dentro da camera). */
  interrogacoes?: InterrogacaoStoryboard[];
  /**
   * Vida na rua (todos opcionais). Pedestres: silhueta chapada sem rosto, na
   * altura do Teo, na mesma calcada, ATRAS dele.
   */
  pedestres?: PedestreStoryboard[];
  gatos?: GatoStoryboard[];
  postes?: PosteStoryboard[];
  passaros?: PassaroStoryboard[];
  folhasVento?: FolhaVentoStoryboard[];
  /** Carros passando no asfalto (o mais perto da camera). */
  carros?: CarroStoryboard[];
  /** Porta na parede (casa do Teo, ep. 2). */
  porta?: PortaStoryboard;
  /** Muros baixos de obra na calcada (ep. 2, fim da rua). */
  muros?: MuroObraStoryboard[];
  /** Perseguidores na calcada, atras do Teo (lista de tras para a frente). */
  perseguidores?: PerseguidorStoryboard[];
  /**
   * Desenhos riscados na rua (ex.: na parede). `maoDoTeo`: o Teo risca com a mao
   * direita da tela (a mao vai ate o lapis e o lapis da mao some enquanto risca).
   * Um nome que nao esta no catalogo nao desenha nada (peca ainda por fazer).
   */
  desenhos?: {
    nome: string;
    config: DesenhoStoryboard;
    maoDoTeo?: boolean;
    /** true = no chao NA FRENTE do Teo (mais perto da camera): desenhado por cima dele. */
    naFrente?: boolean;
  }[];
  /** Cascas de banana reais (saem de um desenho no chao, na frente do Teo). */
  bananas?: BananaRealStoryboard[];
  /** Skate real (sai de um desenho na parede; o Teo anda nele). */
  skate?: SkateStoryboard;
  /**
   * Paralaxe: a partir de `desde` a parede (tijolos) passa mais rapido que o
   * Teo: anda `fator` x a distancia que ele percorre, no sentido contrario.
   */
  paralaxe?: { desde: number; fator: number };
};

// Quarto do Teo (ep. 1, cenas 3 a 6): parede com janela, mesa, folha. As pecas
// opcionais ligam/desligam por cena: o desenho sendo riscado (e a magia), a
// maca real (na mesa, na mao, mordida), o lapis deitado (que encolhe), o
// perseguidor na janela e o corte para a tela escura.
export type CenaQuartoStoryboard = CenaBase & {
  cenario: "quarto";
  mesa: MesaStoryboard;
  folha: FolhaStoryboard;
  janela: JanelaStoryboard;
  /** Na janela, la fora (coordenadas do palco). null/ausente = rua vazia. */
  perseguidor?: PerseguidorStoryboard | null;
  /** Varios perseguidores na janela (ep. 2); lista de tras para a frente. */
  perseguidores?: PerseguidorStoryboard[];
  /** Desenho riscado na folha; a mao direita do Teo segue a pegada do lapis. */
  desenho?: { nome: NomeDesenho; config: DesenhoStoryboard };
  maca?: {
    /** Posicao e escala vem do desenho de onde a maca saiu. */
    desenho: DesenhoStoryboard;
    real: RealStoryboard;
    /** A maca sai da mesa e vai para a mao direita do Teo. */
    naMao?: { em: number; deslocamento: { x: number; y: number } };
    /** A partir deste instante a maca esta mordida. */
    mordidaEm?: number;
  };
  lapisMesa?: LapisMesaStoryboard;
  teo: BonecoStoryboard;
  /** Balao de pensamento do Teo (na frente de tudo dentro da camera). */
  pensamento?: BalaoPensamentoStoryboard;
  /** Tela escura (grafiteEscuro) a partir deste instante. */
  pretoEm?: number;
};

// Beco sem saida (ep. 2, cena 5): o Teo encurralado, os perseguidores chegando
// devagar e o corte para a tela escura.
export type CenaBecoStoryboard = CenaBase & {
  cenario: "beco";
  beco: BecoStoryboard;
  teo: BonecoStoryboard;
  /** "?" de duvida ou "!" de ideia acima da cabeca (ep. 3). */
  interrogacoes?: InterrogacaoStoryboard[];
  /** Porta riscada pelo Teo na parede que fecha o beco, que vira real (ep. 3). */
  portaParede?: PortaParedeStoryboard;
  /** Perseguidores (a cena ordena pela faixa do chao, `y`). */
  perseguidores?: PerseguidorStoryboard[];
  /**
   * Primeiro plano em coordenadas da TELA (fora da camera), visivel entre `de`
   * e `ate`: ex. um perseguidor enorme de costas, por cima do ombro, esticando
   * o braco para o Teo (plano do ponto de vista deles, ep. 3).
   */
  primeiroPlano?: { de: number; ate: number; perseguidor: PerseguidorStoryboard }[];
  /** Tela escura (grafiteEscuro) a partir deste instante. */
  pretoEm?: number;
};

// Vinheta final (titulo escrito a lapis). Sem fala: instantes em segundos da cena.
export type CenaVinhetaStoryboard = CenaBase & {
  cenario: "vinheta";
  vinheta: VinhetaStoryboard;
};

export type CenaStoryboard =
  | CenaVinhetaStoryboard
  | CenaPapelStoryboard
  | CenaRuaStoryboard
  | CenaQuartoStoryboard
  | CenaBecoStoryboard;

export type Storyboard = {
  fps: number;
  largura: number;
  altura: number;
  /** Arquivo de audio da narracao, relativo a pasta do episodio. */
  narracao?: string;
  cenas: CenaStoryboard[];
};

type Objeto = Record<string, unknown>;
const ehObjeto = (v: unknown): v is Objeto =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Mescla profunda: `porCima` vence; objetos sao mesclados campo a campo. */
export const mesclar = (base: Objeto, porCima: Objeto): Objeto => {
  const r: Objeto = { ...base };
  for (const [k, v] of Object.entries(porCima)) {
    r[k] = ehObjeto(v) && ehObjeto(r[k]) ? mesclar(r[k] as Objeto, v) : v;
  }
  return r;
};

// Troca toda referencia a palavra por segundos relativos a cena.
const resolverMomentos = (
  v: unknown,
  inicioCena: number,
  palavras: PalavraTempo[],
): unknown => {
  if (ehRefPalavra(v)) return segundosDaPalavra(v, palavras) - inicioCena;
  if (Array.isArray(v))
    return v.map((x) => resolverMomentos(x, inicioCena, palavras));
  if (ehObjeto(v)) {
    const r: Objeto = {};
    for (const [k, x] of Object.entries(v))
      r[k] = resolverMomentos(x, inicioCena, palavras);
    return r;
  }
  return v;
};

/**
 * Resolve as cenas em ordem. A duracao de cada cena vem de `duracaoSegundos`
 * (numero) ou de `fim` (Momento ABSOLUTO: numero = segundos no episodio, ou
 * referencia a palavra). Depois disso todo Momento dentro da cena vira
 * segundos relativos ao inicio dela.
 */
export const resolverStoryboard = (
  bruto: Objeto,
  palavras: PalavraTempo[],
  incluirDesligadas = false,
): Storyboard => {
  // cenas desligadas (`ativa: false`) saem antes de contar o tempo
  const cenas = ((bruto.cenas as Objeto[]) ?? []).filter(
    (c) => incluirDesligadas || c.ativa !== false,
  );
  let inicio = 0;
  const resolvidas = cenas.map((cena) => {
    const { fim, ...resto } = cena as Objeto & { fim?: Momento };
    let duracao: number;
    if (typeof resto.duracaoSegundos === "number") {
      duracao = resto.duracaoSegundos;
    } else if (fim !== undefined) {
      const fimAbs =
        typeof fim === "number" ? fim : segundosDaPalavra(fim, palavras);
      duracao = fimAbs - inicio;
    } else {
      throw new Error(
        `storyboard: cena "${String(resto.id)}" sem duracaoSegundos nem fim`,
      );
    }
    if (duracao <= 0)
      throw new Error(
        `storyboard: cena "${String(resto.id)}" com duracao <= 0`,
      );
    const r = resolverMomentos(
      { ...resto, duracaoSegundos: duracao },
      inicio,
      palavras,
    );
    inicio += duracao;
    return r as CenaStoryboard;
  });
  return { ...(bruto as unknown as Storyboard), cenas: resolvidas };
};

export const duracaoCenaFrames = (cena: CenaStoryboard, fps: number): number =>
  Math.max(1, Math.round(cena.duracaoSegundos * fps));

export const carregarStoryboard = async (
  pasta: string,
  incluirDesligadas = false,
): Promise<Storyboard> => {
  const res = await fetch(staticFile(`${pasta}/storyboard.json`));
  if (!res.ok)
    throw new Error(`storyboard: ${pasta}/storyboard.json nao encontrado`);
  const bruto = (await res.json()) as Objeto;
  const palavras = await carregarTimestamps(pasta);
  return resolverStoryboard(bruto, palavras, incluirDesligadas);
};
