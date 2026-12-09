import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Freeze } from "remotion";
import { Episodio } from "../../Episodio";
import type { Storyboard } from "../../storyboard";

// Um corte 9:16 de um episodio dentro de outro video (a apresentacao 16:9).
// Reaproveita a composicao do episodio como ela e (nada muda nos shorts):
// o episodio inteiro e montado com o storyboard dele, congelado no quadro
// pedido (`quadro`, quadro do episodio), num palco 1080x1920 escalado para a
// altura da moldura. `foco` aproxima dentro do clipe (px do palco do episodio).
//
// Cada clipe fica numa sombra de DOM propria (shadow root): os ids de SVG
// (recortes, mascaras) de um episodio nao colidem com os de outro clipe na
// tela ao mesmo tempo. O estado aqui e so a montagem da raiz (uma vez).

export const PALCO_EPISODIO = { largura: 1080, altura: 1920 } as const;

const IsolaIds: React.FC<{ style: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [raiz, setRaiz] = useState<ShadowRoot | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setRaiz(el.shadowRoot ?? el.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={ref} style={style}>
      {raiz ? createPortal(children, raiz) : null}
    </div>
  );
};

export type FocoClipe = { x: number; y: number; zoom: number };

export const ClipeEpisodio: React.FC<{
  storyboard: Storyboard;
  pasta: string;
  quadro: number;
  /** Altura do clipe na tela (px); a largura sai do 9:16. */
  altura: number;
  foco?: FocoClipe;
}> = ({ storyboard, pasta, quadro, altura, foco }) => {
  const W = (altura * PALCO_EPISODIO.largura) / PALCO_EPISODIO.altura;
  const s = altura / PALCO_EPISODIO.altura;
  const f = foco ?? { x: PALCO_EPISODIO.largura / 2, y: PALCO_EPISODIO.altura / 2, zoom: 1 };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: altura, overflow: "hidden" }}>
      <IsolaIds
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: PALCO_EPISODIO.largura,
          height: PALCO_EPISODIO.altura,
          transformOrigin: "0 0",
          transform: `translate(${W / 2}px, ${altura / 2}px) scale(${s * f.zoom}) translate(${-f.x}px, ${-f.y}px)`,
        }}
      >
        <Freeze frame={Math.max(0, Math.round(quadro))}>
          <Episodio pasta={pasta} storyboard={storyboard} />
        </Freeze>
      </IsolaIds>
    </div>
  );
};
