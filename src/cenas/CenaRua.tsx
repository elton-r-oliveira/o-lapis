import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import { SkateReal } from "../components/objetos/SkateReal";
import { BananaReal } from "../components/objetos/BananaReal";
import { Desenho, estadoLapis, useAmostras } from "../components/traco/Desenho";
import { PontaLapis } from "../components/traco/PontaLapis";
import { DESENHOS, NomeDesenho } from "../desenhos";
import { suave } from "../animacao/tempo";
import { Interrogacao } from "../components/balao/Interrogacao";
import { Camera2D } from "../components/camera/Camera2D";
import { Carro } from "../components/cenarios/Carro";
import { FolhaVento } from "../components/cenarios/FolhaVento";
import { Porta } from "../components/cenarios/Porta";
import { MuroObra } from "../components/cenarios/MuroObra";
import { Poste } from "../components/cenarios/Poste";
import { Perseguidor } from "../components/personagens/Perseguidor";
import { Gato } from "../components/personagens/Gato";
import { Passaro } from "../components/personagens/Passaro";
import { Pedestre } from "../components/personagens/Pedestre";
import { Rua } from "../components/cenarios/Rua";
import { Pacote } from "../components/objetos/Pacote";
import { Palco, Papel } from "../components/palco/Palco";
import { Titulo } from "../components/tela/Titulo";
import { CenaRuaStoryboard } from "../storyboard";
import { alvoDoTeo, xDoBoneco } from "./alvoCamera";

// Rua (ep. 1, cenas 1 e 2). Camadas, do fundo para a frente: papel -> rua ->
// postes (perto da parede: o Teo passa NA FRENTE do poste e o rosto nunca
// fica coberto) -> porta -> pacote (encostado na parede) -> pedestres (silhueta na
// altura do Teo, na mesma calcada, atras dele) -> perseguidores -> Teo (na calcada)
// -> gatos (mais perto do meio-fio) -> passaros (no poste ou voando) -> folhas
// ao vento -> carros (no asfalto, o mais perto da camera) -> "?" de duvida ->
// titulo.
export const CenaRua: React.FC<{ cena: CenaRuaStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const alvo = alvoDoTeo(cena.teo, cena.perseguidores);
  // paralaxe: a parede anda contra o Teo (alem da camera) depois de `desde`
  const px = cena.paralaxe;
  const fundoDx =
    px && t > px.desde
      ? -px.fator * (xDoBoneco(cena.teo, t) - xDoBoneco(cena.teo, px.desde))
      : undefined;
  // desenho que o Teo risca: o lapis riscando e da cena; a mao do Teo vai ate
  // ele antes do risco (entradaSegundos), segura enquanto risca e volta depois
  const riscado = (cena.desenhos ?? []).find(
    (d) => d.maoDoTeo && d.nome in DESENHOS,
  );
  const dadosRiscado = riscado
    ? DESENHOS[riscado.nome as NomeDesenho]
    : DESENHOS.maca;
  const amostras = useAmostras(dadosRiscado);
  let lapisRisco: ReturnType<typeof estadoLapis> = null;
  let maoDireita: { alvo: { x: number; y: number }; peso: number } | null =
    null;
  if (riscado && riscado.config.lapis) {
    const c = riscado.config;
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
  const lapisRiscando =
    lapisRisco && riscado?.config.lapis ? (
      <PontaLapis
        x={lapisRisco.ponta.x}
        y={lapisRisco.ponta.y}
        anguloGraus={lapisRisco.anguloGraus}
        comprimento={lapisRisco.comprimento}
        escala={riscado.config.lapis.escala}
      />
    ) : null;
  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
        alvo={alvo}
      >
        <Papel />
        <Rua rua={cena.rua} fundoDx={fundoDx} />
        {cena.porta ? <Porta porta={cena.porta} /> : null}
        {(cena.muros ?? []).map((m, k) => (
          <MuroObra key={`m${k}`} muro={m} />
        ))}
        {(cena.postes ?? []).map((p, k) => (
          <Poste key={k} poste={p} />
        ))}
        {cena.pacote ? <Pacote pacote={cena.pacote} /> : null}
        {/* desenhos na parede (e o contorno que fica quando saem) */}
        {(cena.desenhos ?? []).map((d, k) =>
          d.nome in DESENHOS && !d.naFrente ? (
            <Desenho
              key={k}
              dados={DESENHOS[d.nome as NomeDesenho]}
              desenho={d.config}
              desenharLapis={!d.maoDoTeo}
            />
          ) : null,
        )}
        {(cena.pedestres ?? []).map((p, k) => (
          <Pedestre key={k} pedestre={p} />
        ))}
        {(cena.perseguidores ?? []).map((p, k) =>
          p.naFrente ? null : <Perseguidor key={k} perseguidor={p} />,
        )}
        {cena.skate ? (
          <SkateReal
            skate={cena.skate}
            xDeQuemMonta={(tt) => xDoBoneco(cena.teo, tt)}
          />
        ) : null}
        {/* lapis riscando: atras da mao (ou por cima do desenho no chao da frente) */}
        {riscado && !riscado.naFrente ? lapisRiscando : null}
        <Boneco boneco={cena.teo} maoDireita={maoDireita} />
        {/* desenhos e cascas no chao na frente do Teo (mais perto da camera) */}
        {(cena.desenhos ?? []).map((d, k) =>
          d.nome in DESENHOS && d.naFrente ? (
            <Desenho
              key={`f${k}`}
              dados={DESENHOS[d.nome as NomeDesenho]}
              desenho={d.config}
              desenharLapis={!d.maoDoTeo}
            />
          ) : null,
        )}
        {riscado?.naFrente ? lapisRiscando : null}
        {(cena.bananas ?? []).map((b, k) => (
          <BananaReal key={`b${k}`} banana={b} />
        ))}
        {/* perseguidores na faixa da frente da calcada (pisam na casca) */}
        {(cena.perseguidores ?? []).map((p, k) =>
          p.naFrente ? (
            <Perseguidor key={`pf${k}`} perseguidor={p} parte="corpo" />
          ) : null,
        )}
        {/* chapeus e maletas que voaram: por cima da pilha */}
        {(cena.perseguidores ?? []).map((p, k) =>
          p.naFrente ? (
            <Perseguidor key={`ps${k}`} perseguidor={p} parte="soltos" />
          ) : null,
        )}
        {(cena.gatos ?? []).map((g, k) => (
          <Gato key={k} gato={g} />
        ))}
        {(cena.passaros ?? []).map((p, k) => (
          <Passaro key={k} passaro={p} />
        ))}
        {(cena.folhasVento ?? []).map((f, k) => (
          <FolhaVento key={k} folha={f} />
        ))}
        {(cena.carros ?? []).map((c, k) => (
          <Carro key={k} carro={c} />
        ))}
        {(cena.interrogacoes ?? []).map((q, k) => (
          <Interrogacao key={k} interrogacao={q} />
        ))}
      </Camera2D>
      {cena.titulo ? <Titulo titulo={cena.titulo} /> : null}
    </Palco>
  );
};
