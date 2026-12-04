import { canalMola, ChaveMola, NomeMola } from "./mola";
import { microSacada } from "./ruido";

// Olhar que se move: as pupilas vao rapido ao alvo (mola "rapida"), a cabeca
// acompanha depois, com atraso e so uma fracao da amplitude (via `virar`).
// Parado, o olhar faz micro-sacadas com semente fixa.

export type ChaveOlhar = { em: number; x: number; y: number };

export type ConfigOlhar = {
  /** Olhar no inicio da cena (-1..1 em x e y). */
  inicial: { x: number; y: number };
  chaves?: ChaveOlhar[];
  /** Fracao do olhar horizontal que vira a cabeca (0 = cabeca nao segue). */
  cabecaSegue: number;
  /** Atraso da cabeca em relacao as pupilas (segundos). */
  atrasoCabecaSegundos: number;
  /** Molas das pupilas (padrao "rapida") e da cabeca que acompanha (padrao "elastica"). */
  molaPupila?: NomeMola;
  molaCabeca?: NomeMola;
  microSacadas?: { semente: string; amplitude: number; intervaloMin: number; intervaloMax: number };
};

export type EstadoOlhar = { x: number; y: number; virar: number };

export const olharNoFrame = (
  frame: number,
  fps: number,
  /** Segundos absolutos no episodio (micro-sacadas continuam atraves dos cortes). */
  tAbs: number,
  cfg: ConfigOlhar,
): EstadoOlhar => {
  const chaves = cfg.chaves ?? [];
  const cx: ChaveMola[] = chaves.map((c) => ({ em: c.em, valor: c.x, mola: cfg.molaPupila ?? "rapida" }));
  const cy: ChaveMola[] = chaves.map((c) => ({ em: c.em, valor: c.y, mola: cfg.molaPupila ?? "rapida" }));
  const ms = cfg.microSacadas;
  const [mx, my] = ms
    ? microSacada(tAbs, ms.semente, ms.amplitude, ms.intervaloMin, ms.intervaloMax)
    : [0, 0];
  const x = canalMola(frame, fps, cfg.inicial.x, cx) + mx;
  const y = canalMola(frame, fps, cfg.inicial.y, cy) + my;
  const fCabeca = frame - cfg.atrasoCabecaSegundos * fps;
  const virar =
    canalMola(
      fCabeca,
      fps,
      cfg.inicial.x,
      chaves.map((c) => ({ em: c.em, valor: c.x, mola: cfg.molaCabeca ?? "elastica" })),
    ) * cfg.cabecaSegue;
  return { x, y, virar };
};
