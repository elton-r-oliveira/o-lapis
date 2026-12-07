import type { DesenhoDados } from "../components/traco/Desenho";
import { CASA, ESTRELA, FOGUETE, PIPA } from "./ideias";
import { MACA, MACA_COM_OLHOS } from "./maca";
import { SKATE, SKATE_EM_PE } from "./skate";
import { CASCA_BANANA } from "./banana";
import { MARTELO } from "./martelo";

// Catalogo de desenhos: o storyboard cita o desenho pelo nome.
export const DESENHOS = {
  maca: MACA,
  macaComOlhos: MACA_COM_OLHOS,
  casa: CASA,
  estrela: ESTRELA,
  foguete: FOGUETE,
  pipa: PIPA,
  skate: SKATE,
  skateEmPe: SKATE_EM_PE,
  cascaBanana: CASCA_BANANA,
  martelo: MARTELO,
} satisfies Record<string, DesenhoDados>;

export type NomeDesenho = keyof typeof DESENHOS;
