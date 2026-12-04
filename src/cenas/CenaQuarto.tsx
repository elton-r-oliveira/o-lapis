import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import { BalaoPensamento } from "../components/balao/BalaoPensamento";
import { Janela } from "../components/cenarios/Janela";
import { Folha, Mesa } from "../components/cenarios/Mesa";
import { LapisMesa } from "../components/objetos/LapisMesa";
import {
  BASE_Y,
  CENTRO_MACA,
  MacaForma,
  MacaReal,
} from "../components/objetos/MacaReal";
import { Palco, Papel } from "../components/palco/Palco";
import { Perseguidor } from "../components/personagens/Perseguidor";
import { Desenho, estadoLapis, useAmostras } from "../components/traco/Desenho";
import { PontaLapis } from "../components/traco/PontaLapis";
import { DESENHOS } from "../desenhos";
import { PALETA } from "../estilo/paleta";
import { CenaQuartoStoryboard } from "../storyboard";

// Quarto do Teo (ep. 1, cenas 3 a 6). Camadas, de tras para a frente:
// parede (papel) -> janela (com o perseguidor la fora) -> corpo do Teo ->
// mesa -> folha -> desenho -> lapis riscando -> lapis deitado -> bracos do Teo
// (com a maca na mao) -> maca na mesa (na frente do braco) -> tela escura.
export const CenaQuarto: React.FC<{ cena: CenaQuartoStoryboard }> = ({
  cena,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dados = DESENHOS[cena.desenho?.nome ?? "maca"];
  const amostras = useAmostras(dados);
  const config = cena.desenho?.config;
  const lapis = config ? estadoLapis(amostras, config, t) : null;

  const m = cena.maca;
  const naMao = m?.naMao && t >= m.naMao.em ? m.naMao : null;
  const mordida = m?.mordidaEm !== undefined && t >= m.mordidaEm;
  const teo = cena.teo;
  const objetoNaMaoD =
    m && naMao
      ? (rotMundo: number) => (
          // em pe no mundo, no tamanho do mundo; centro da maca na mao + deslocamento
          <g transform={`rotate(${-rotMundo}) scale(${1 / teo.escala})`}>
            <g
              transform={`translate(${naMao.deslocamento.x} ${naMao.deslocamento.y + (BASE_Y - CENTRO_MACA.y) * m.desenho.escala}) scale(${m.desenho.escala})`}
            >
              <MacaForma id={`${m.desenho.semente}-mao`} mordida={mordida} />
            </g>
          </g>
        )
      : null;

  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
      >
        <Papel />
        <Janela janela={cena.janela}>
          {cena.perseguidor ? (
            <Perseguidor perseguidor={cena.perseguidor} />
          ) : null}
          {(cena.perseguidores ?? []).map((p, k) => (
            <Perseguidor key={k} perseguidor={p} />
          ))}
        </Janela>
        <Boneco boneco={teo} camada="corpo" />
        <Mesa mesa={cena.mesa} />
        <Folha folha={cena.folha} />
        {config ? (
          <Desenho dados={dados} desenho={config} desenharLapis={false} />
        ) : null}
        {lapis && config?.lapis ? (
          <PontaLapis
            x={lapis.ponta.x}
            y={lapis.ponta.y}
            anguloGraus={lapis.anguloGraus}
            comprimento={config.lapis.comprimento}
            escala={config.lapis.escala}
          />
        ) : null}
        {cena.lapisMesa ? <LapisMesa lapis={cena.lapisMesa} /> : null}
        <Boneco
          boneco={teo}
          camada="bracos"
          // tronco escondido pela mesa: a separacao viraria linha solta no tampo
          separacao={false}
          maoDireita={lapis ? { alvo: lapis.pegada, peso: 1 } : null}
          objetoNaMaoD={objetoNaMaoD}
        />
        {/* a maca real salta para a frente: fica NA FRENTE do braco e do lapis */}
        {m ? (
          <MacaReal
            real={m.real}
            desenho={m.desenho}
            ate={m.naMao?.em}
            mordida={mordida}
          />
        ) : null}
        {cena.pensamento ? <BalaoPensamento balao={cena.pensamento} /> : null}
      </Camera2D>
      {/* tela escura: fora da camera, cobre o quadro inteiro */}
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
