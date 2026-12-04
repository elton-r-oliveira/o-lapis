import { loadFont as carregarBaloo2 } from "@remotion/google-fonts/Baloo2";
import { loadFont as carregarFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as carregarNunito } from "@remotion/google-fonts/Nunito";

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
