import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import { Beco } from "../components/cenarios/Beco";
import { Interrogacao } from "../components/balao/Interrogacao";
import {
  desenhoPortaParede,
  PortaParedeReal,
} from "../components/cenarios/PortaParede";
import { Desenho, estadoLapis, useAmostras } from "../components/traco/Desenho";
import { PontaLapis } from "../components/traco/PontaLapis";
import { suave } from "../animacao/tempo";
import { Perseguidor } from "../components/personagens/Perseguidor";
import { Palco, Papel } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaBecoStoryboard } from "../storyboard";
import { alvoDoTeo } from "./alvoCamera";

// Beco (ep. 2, cena 5). Camadas: papel -> beco (parede de tijolos, parede do
// fundo, chao) -> porta riscada na parede do fundo e a porta real (ep. 3) ->
// perseguidores atras do Teo -> lapis riscando -> Teo -> perseguidores na
// frente -> "?"/"!" -> tela escura no corte final (fora da camera, cobre o quadro).
export const CenaBeco: React.FC<{ cena: CenaBecoStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const perseguidores = [...(cena.perseguidores ?? [])].sort(
    (a, b) => a.y - b.y,
  );
  const atras = perseguidores.filter((p) => p.y <= cena.teo.y);
  const frente = perseguidores.filter((p) => p.y > cena.teo.y);
  // porta riscada pela mao do Teo (como os desenhos na parede da rua)
  const porta = cena.portaParede;
  const dados = useMemo(
    () =>
      porta
        ? desenhoPortaParede(cena.beco, porta)
        : {
            tracos: [],
            centroCor: { x: 0, y: 0 },
            pivoEstalo: { x: 0, y: 0 },
            raioCor: 1,
          },
    [cena.beco, porta],
  );
  const amostras = useAmostras(dados);
  let lapisRisco: ReturnType<typeof estadoLapis> = null;
  let maoDireita: { alvo: { x: number; y: number }; peso: number } | null =
    null;
  if (porta && porta.desenho.lapis) {
    const c = porta.desenho;
    const ini = c.risco.inicio;
    const fim = ini + c.risco.duracao;
    const ent = Math.max(1e-3, c.lapis!.entradaSegundos);
    if (t >= ini - ent && t < fim + ent) {
      const tt = Math.min(Math.max(t, ini), fim - 1e-3);
      const e = estadoLapis(amostras, c, tt);
      const peso = Math.min(
        suave((t - (ini - ent)) / ent),
        suave((fim + ent - t) / ent),
      );
      if (e) maoDireita = { alvo: e.pegada, peso };
      if (t >= ini && t < fim) lapisRisco = estadoLapis(amostras, c, t);
    }
  }
  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
        alvo={alvoDoTeo(cena.teo, cena.perseguidores)}
      >
        <Papel />
        <Beco beco={cena.beco} />
        {porta ? (
          <>
            <Desenho
              dados={dados}
              desenho={porta.desenho}
              desenharLapis={false}
            />
            <PortaParedeReal beco={cena.beco} porta={porta} />
          </>
        ) : null}
        {atras.map((p, k) => (
          <Perseguidor key={`a${k}`} perseguidor={p} />
        ))}
        {lapisRisco && porta?.desenho.lapis ? (
          <PontaLapis
            x={lapisRisco.ponta.x}
            y={lapisRisco.ponta.y}
            anguloGraus={lapisRisco.anguloGraus}
            comprimento={lapisRisco.comprimento}
            escala={porta.desenho.lapis.escala}
          />
        ) : null}
        <Boneco boneco={cena.teo} maoDireita={maoDireita} />
        {frente.map((p, k) => (
          <Perseguidor key={`f${k}`} perseguidor={p} />
        ))}
        {(cena.interrogacoes ?? []).map((q, k) => (
          <Interrogacao key={`q${k}`} interrogacao={q} />
        ))}
      </Camera2D>
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect
          x={0}
          y={0}
          width={LARGURA_PALCO}
          height={ALTURA_PALCO}
          fill={PALETA.grafiteEscuro}
        />
      ) : null}
    </Palco>
  );
};
