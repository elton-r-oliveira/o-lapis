import type { AlvoCamera } from "../components/camera/Camera2D";
import { BonecoStoryboard, caminhadaNoTempo } from "../components/boneco/Boneco";
import { estadoMarcha } from "../components/boneco/marcha";
import type { PerseguidorStoryboard } from "../components/personagens/Perseguidor";

// Alvo da camera que acompanha o Teo (Camera2D `seguir`): onde ele esta, para
// onde anda e a que distancia vem cada perseguidor atras dele.

// Meia largura do perseguidor ate o fim da maleta (px do perseguidor).
const MEIA_LARGURA_PERSEGUIDOR = 160;

/** Sentido da ultima caminhada que ja comecou (ou da primeira). */
const sentidoDe = (b: BonecoStoryboard, t: number) => {
  const lista = b.caminhadas ?? [];
  let s = lista.length ? Math.sign(lista[0].paraX - lista[0].deX) || 1 : 1;
  for (const c of lista) if (t >= c.inicio) s = Math.sign(c.paraX - c.deX) || s;
  return s;
};

export const xDoBoneco = (b: BonecoStoryboard, t: number) =>
  b.x + (b.marcha ? estadoMarcha(b, t, false).dx : caminhadaNoTempo(b, t).dx);

export const alvoDoTeo =
  (teo: BonecoStoryboard, perseguidores: PerseguidorStoryboard[] = []): AlvoCamera =>
  (t) => {
    const x = xDoBoneco(teo, t);
    const v = teo.marcha
      ? estadoMarcha(teo, t, false).v
      : Math.abs(xDoBoneco(teo, t + 1 / 60) - x) * 60;
    const sentido = sentidoDe(teo, t);
    const atras = perseguidores.map((p) => {
      if (p.desde !== undefined && t < p.desde) return 0;
      const px = p.x + caminhadaNoTempo(p, t).dx;
      return sentido * (x - px) + MEIA_LARGURA_PERSEGUIDOR * p.escala;
    });
    return { x, sentido, atras, v };
  };
