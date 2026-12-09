import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, random, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../animacao/tempo";
import { PALETA } from "../estilo/paleta";
import { Boneco } from "../components/boneco/Boneco";
import { BotaoLapis } from "../components/hq/BotaoLapis";
import { CartaoHQ } from "../components/hq/CartaoHQ";
import { ContadorLapis } from "../components/hq/ContadorLapis";
import { Moldura } from "../components/hq/Moldura";
import { OnomatopeiaTraco } from "../components/hq/OnomatopeiaTraco";
import { InterrogacaoReal } from "../components/objetos/InterrogacaoReal";
import { Desenho } from "../components/traco/Desenho";
import { Vinheta } from "../components/vinheta/Vinheta";
import { INTERROGACAO } from "../desenhos/interrogacao";
import type { Storyboard } from "../storyboard";
import type { CameraPagina, CenaPaginaStoryboard } from "../storyboardApresentacao";

// Cena "pagina" do video de apresentacao 16:9: o papel da serie com o que o
// storyboard pedir, em camadas (de tras para a frente): o "?" (desenho e
// objeto real), as molduras com os clipes 9:16, e por cima o Teo, os
// contadores, o botao, a vinheta, o preto e os cartoes/onomatopeias.
// A camera da pagina (chaves + deriva lenta + tranco de impacto pedido no
// storyboard) mexe em tudo junto.

const W = 1920;
const H = 1080;

const usarCamera = (c: CameraPagina, t: number, semente: string) => {
  const ch = c.chaves;
  let x = ch[0].x;
  let y = ch[0].y;
  let z = ch[0].zoom;
  for (let i = 1; i < ch.length; i++) {
    const a = ch[i - 1];
    const b = ch[i];
    if (t >= a.em && t < b.em) {
      const u = suave((t - a.em) / Math.max(1e-6, b.em - a.em));
      x = lerp(a.x, b.x, u);
      y = lerp(a.y, b.y, u);
      z = lerp(a.zoom, b.zoom, u);
    } else if (t >= b.em) {
      x = b.x;
      y = b.y;
      z = b.zoom;
    }
  }
  const d = c.deriva;
  const u = d.cicloSegundos > 0 ? t / d.cicloSegundos : 0;
  let dx = noise2D(`${semente}-x`, u, 0) * d.amplitudePx;
  let dy = noise2D(`${semente}-y`, u, 0) * d.amplitudePx;
  const r = noise2D(`${semente}-r`, u, 0) * d.grausMax;
  for (const im of c.impactos ?? []) {
    const k = t - im.em;
    if (k >= 0 && k < im.segundos) {
      const a = im.px * (1 - k / im.segundos);
      const q = Math.floor(t * 30);
      dx += (random(`${semente}-im-x-${q}`) - 0.5) * 2 * a;
      dy += (random(`${semente}-im-y-${q}`) - 0.5) * 2 * a;
    }
  }
  return `translate(${W / 2}px, ${H / 2}px) rotate(${r}deg) scale(${z}) translate(${-x + dx}px, ${-y + dy}px)`;
};

const camadaSvg: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };

export const CenaPagina: React.FC<{
  cena: CenaPaginaStoryboard;
  episodios: Record<string, Storyboard>;
  pastas: Record<string, string>;
}> = ({ cena, episodios, pastas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const preto = (cena.preto ?? []).some((p) => t >= p.de && (p.ate === undefined || t < p.ate));
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.papel, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          transformOrigin: "0 0",
          transform: usarCamera(cena.camera, t, cena.id),
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={camadaSvg}>
          {cena.interrogacao ? (
            <>
              <Desenho dados={INTERROGACAO} desenho={cena.interrogacao.desenho} />
              <InterrogacaoReal real={cena.interrogacao.real} />
            </>
          ) : null}
        </svg>
        {(cena.molduras ?? []).map((m) => (
          <Moldura key={m.semente} moldura={m} episodios={episodios} pastas={pastas} />
        ))}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={camadaSvg}>
          {(cena.bonecos ?? []).map((b, i) => {
            if (t < b.em || (b.ate !== undefined && t >= b.ate)) return null;
            const k = spring({
              frame: Math.round((t - b.em) * fps),
              fps,
              config: { damping: 10, stiffness: 200, mass: 0.6 },
              durationInFrames: Math.round(b.entradaSegundos * fps * 2),
            });
            const { x, y } = b.boneco;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${k} ${lerp(0.6, 1, clamp01(k))}) translate(${-x} ${-y})`}>
                <Boneco boneco={b.boneco} />
              </g>
            );
          })}
          {(cena.contadores ?? []).map((c) => (
            <ContadorLapis key={c.semente} contador={c} />
          ))}
          {cena.botao ? <BotaoLapis botao={cena.botao} /> : null}
          {cena.vinheta ? (
            <Sequence from={Math.round(cena.vinheta.em * fps)} layout="none">
              <Vinheta vinheta={cena.vinheta.vinheta} />
            </Sequence>
          ) : null}
          {preto ? <rect x={-W} y={-H} width={W * 3} height={H * 3} fill={PALETA.grafiteEscuro} /> : null}
          {(cena.cartoes ?? []).map((c) => (
            <CartaoHQ key={c.semente} cartao={c} />
          ))}
          {(cena.onomatopeias ?? []).map((o) => (
            <OnomatopeiaTraco key={o.semente} onomatopeia={o} />
          ))}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
