import { staticFile } from "remotion";

// Tempo por palavra da narracao (public/episodios/<ep>/timestamps.json),
// gerado pelo audio-sync-agent. Segundos absolutos no episodio.
export type PalavraTempo = { palavra: string; inicio: number; fim: number };

/**
 * Um instante no storyboard. Pode ser:
 *  - numero: segundos relativos ao inicio da cena;
 *  - referencia a uma palavra (indice 0-based em timestamps.json):
 *    { "palavra": 12, "texto": "lapis", "antes": 0.3 }
 *    `borda` escolhe inicio (padrao) ou fim da palavra; `antes`/`depois`
 *    deslocam em segundos; `texto` (opcional) confere se o indice e a palavra certa.
 */
export type RefPalavra = {
  palavra: number;
  texto?: string;
  borda?: "inicio" | "fim";
  antes?: number;
  depois?: number;
};
export type Momento = number | RefPalavra;

const CHAVES_REF = new Set(["palavra", "texto", "borda", "antes", "depois"]);

export const ehRefPalavra = (v: unknown): v is RefPalavra =>
  typeof v === "object" &&
  v !== null &&
  !Array.isArray(v) &&
  typeof (v as Record<string, unknown>).palavra === "number" &&
  Object.keys(v).every((k) => CHAVES_REF.has(k));

const normalizar = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

/** Segundos ABSOLUTOS (no episodio) de uma referencia a palavra. */
export const segundosDaPalavra = (ref: RefPalavra, palavras: PalavraTempo[]): number => {
  const p = palavras[ref.palavra];
  if (!p) {
    throw new Error(`timestamps: palavra ${ref.palavra} nao existe (total ${palavras.length})`);
  }
  if (ref.texto !== undefined && normalizar(ref.texto) !== normalizar(p.palavra)) {
    throw new Error(
      `timestamps: palavra ${ref.palavra} e "${p.palavra}", storyboard esperava "${ref.texto}"`,
    );
  }
  const base = ref.borda === "fim" ? p.fim : p.inicio;
  return base - (ref.antes ?? 0) + (ref.depois ?? 0);
};

/**
 * Formato do arquivo: lista de palavras (gerado pelo audio-sync-agent) ou
 * { provisorio: true, nota, palavras } enquanto nao existe narracao (tempos
 * estimados a partir do roteiro).
 */
export type ArquivoTimestamps = PalavraTempo[] | { provisorio?: boolean; nota?: string; palavras: PalavraTempo[] };

/** Le timestamps.json; ausente = lista vazia (episodio ainda sem narracao). */
export const carregarTimestamps = async (pasta: string): Promise<PalavraTempo[]> => {
  const res = await fetch(staticFile(`${pasta}/timestamps.json`));
  if (!res.ok) return [];
  const dados = (await res.json()) as ArquivoTimestamps;
  return Array.isArray(dados) ? dados : dados.palavras;
};
