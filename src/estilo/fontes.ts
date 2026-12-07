import { loadFont as carregarBaloo2 } from "@remotion/google-fonts/Baloo2";
import { loadFont as carregarFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as carregarNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as carregarVt323 } from "@remotion/google-fonts/VT323";
import { loadFont as carregarBangers } from "@remotion/google-fonts/Bangers";

// Fontes de titulo (grossas e arredondadas), do @remotion/google-fonts. So o
// peso usado e carregado. A vinheta escolhe pelo nome (storyboard).
// O render precisa de internet para baixar a fonte (Google Fonts).

const baloo2 = carregarBaloo2("normal", { weights: ["800"], subsets: ["latin"] });
const fredoka = carregarFredoka("normal", { weights: ["700"], subsets: ["latin"] });
const nunito = carregarNunito("normal", { weights: ["900"], subsets: ["latin"] });

export const FONTES = {
  /** Baloo 2 ExtraBold. */
  baloo2: { familia: baloo2.fontFamily, peso: 800, nome: "Baloo 2 ExtraBold", pronta: baloo2.waitUntilDone },
  /** Fredoka Bold. */
  fredoka: { familia: fredoka.fontFamily, peso: 700, nome: "Fredoka Bold", pronta: fredoka.waitUntilDone },
  /** Nunito Black. */
  nunito: { familia: nunito.fontFamily, peso: 900, nome: "Nunito Black", pronta: nunito.waitUntilDone },
} as const;

export type NomeFonte = keyof typeof FONTES;

// Fonte monoespacada de tela de camera de vigilancia (VT323, cara de gravador
// de video). Fora de FONTES: nao e opcao de titulo da vinheta.
const vt323 = carregarVt323("normal", { weights: ["400"], subsets: ["latin"] });
export const FONTE_MONO = { familia: vt323.fontFamily, peso: 400, nome: "VT323", pronta: vt323.waitUntilDone } as const;

// Fonte de HQ (Bangers: letras de quadrinho em caixa alta, inclinadas) para os
// baloes de fala. Fora de FONTES: nao e opcao de titulo da vinheta.
const bangers = carregarBangers("normal", { weights: ["400"], subsets: ["latin"] });
export const FONTE_HQ = { familia: bangers.fontFamily, peso: 400, nome: "Bangers", pronta: bangers.waitUntilDone } as const;
