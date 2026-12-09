import { staticFile } from "remotion";
import { carregarTimestamps } from "./animacao/timestamps";
import type { BonecoStoryboard } from "./components/boneco/Boneco";
import type { CartaoStoryboard } from "./components/hq/CartaoHQ";
import type { ContadorLapisStoryboard } from "./components/hq/ContadorLapis";
import type { MolduraStoryboard } from "./components/hq/Moldura";
import type { BotaoStoryboard } from "./components/hq/BotaoLapis";
import type { OnomatopeiaTracoStoryboard } from "./components/hq/OnomatopeiaTraco";
import type { DesenhoStoryboard } from "./components/traco/Desenho";
import type { InterrogacaoRealStoryboard } from "./components/objetos/InterrogacaoReal";
import type { VinhetaStoryboard } from "./components/vinheta/Vinheta";
import { carregarStoryboard, resolverStoryboard, Storyboard } from "./storyboard";

// Storyboard do video de apresentacao 16:9 (public/episodios/apresentacao/).
// Mesmo formato dos episodios (fps, largura, altura, cenas com duracaoSegundos
// ou fim, momentos em segundos da cena ou referencia a palavra), com um
// cenario proprio, "pagina": a pagina de HQ sobre o papel, com molduras que
// mostram cortes 9:16 dos episodios, cartoes com a narracao e os desenhos.
// Todo instante dentro de uma cena e segundos DA CENA (ja resolvido).

/** Camera da pagina (16:9): centro olhado e zoom, interpolados entre chaves, mais a deriva lenta. */
export type CameraPagina = {
  chaves: { em: number; x: number; y: number; zoom: number }[];
  deriva: { amplitudePx: number; grausMax: number; cicloSegundos: number };
  /** Tranco de impacto (so quando o storyboard pede, ex.: o "TUM!"): px que somem em `segundos`. */
  impactos?: { em: number; px: number; segundos: number }[];
};

export type CenaPaginaStoryboard = {
  id: string;
  cenario: "pagina";
  duracaoSegundos: number;
  /** Nota livre (o que a cena mostra), so para quem le o storyboard. */
  nota?: string;
  camera: CameraPagina;
  molduras?: MolduraStoryboard[];
  cartoes?: CartaoStoryboard[];
  contadores?: ContadorLapisStoryboard[];
  onomatopeias?: OnomatopeiaTracoStoryboard[];
  /** O "?" gigante da abertura: o desenho e, depois, o objeto real. */
  interrogacao?: { desenho: DesenhoStoryboard; real: InterrogacaoRealStoryboard };
  /** O Teo inteiro (ficha), com a janela em que aparece. */
  bonecos?: { em: number; ate?: number; entradaSegundos: number; boneco: BonecoStoryboard }[];
  botao?: BotaoStoryboard;
  /** A vinheta do canal (mesmo componente dos episodios), em px 16:9. */
  vinheta?: { em: number; vinheta: VinhetaStoryboard };
  /** Tela preta (corte seco) por cima de tudo. */
  preto?: { de: number; ate?: number }[];
};

export type StoryboardApresentacao = {
  fps: number;
  largura: number;
  altura: number;
  narracao?: string;
  /** Episodios usados nos clipes: id -> pasta em public/. */
  episodios: Record<string, string>;
  cenas: CenaPaginaStoryboard[];
};

/** Storyboards dos episodios, ja resolvidos, sem a narracao (o clipe nao toca o audio do episodio). */
export type EpisodiosCarregados = Record<string, Storyboard>;

export const carregarApresentacao = async (
  pasta: string,
): Promise<{ apresentacao: StoryboardApresentacao; episodios: EpisodiosCarregados }> => {
  const res = await fetch(staticFile(`${pasta}/storyboard.json`));
  if (!res.ok) throw new Error(`apresentacao: ${pasta}/storyboard.json nao encontrado`);
  const bruto = (await res.json()) as Record<string, unknown>;
  const palavras = await carregarTimestamps(pasta);
  // o resolvedor dos episodios serve igual: duracao/fim e momentos por palavra
  const resolvido = resolverStoryboard(bruto, palavras) as unknown as StoryboardApresentacao;
  const episodios: EpisodiosCarregados = {};
  for (const [id, p] of Object.entries(resolvido.episodios)) {
    const sb = await carregarStoryboard(p);
    episodios[id] = { ...sb, narracao: undefined };
  }
  return { apresentacao: resolvido, episodios };
};

export const duracaoCenaPagina = (cena: CenaPaginaStoryboard, fps: number) =>
  Math.max(1, Math.round(cena.duracaoSegundos * fps));
