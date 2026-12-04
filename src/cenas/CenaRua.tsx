import React from "react";
import { Boneco } from "../components/boneco/Boneco";
import { Interrogacao } from "../components/balao/Interrogacao";
import { Camera2D } from "../components/camera/Camera2D";
import { Carro } from "../components/cenarios/Carro";
import { FolhaVento } from "../components/cenarios/FolhaVento";
import { Poste } from "../components/cenarios/Poste";
import { Gato } from "../components/personagens/Gato";
import { Passaro } from "../components/personagens/Passaro";
import { Pedestre } from "../components/personagens/Pedestre";
import { Rua } from "../components/cenarios/Rua";
import { Pacote } from "../components/objetos/Pacote";
import { Palco, Papel } from "../components/palco/Palco";
import { Titulo } from "../components/tela/Titulo";
import { CenaRuaStoryboard } from "../storyboard";

// Rua (ep. 1, cenas 1 e 2). Camadas, do fundo para a frente: papel -> rua ->
// postes (perto da parede: o Teo passa NA FRENTE do poste e o rosto nunca
// fica coberto) -> pacote (encostado na parede) -> pedestres (silhueta na
// altura do Teo, na mesma calcada, atras dele) -> Teo (na calcada)
// -> gatos (mais perto do meio-fio) -> passaros (no poste ou voando) -> folhas
// ao vento -> carros (no asfalto, o mais perto da camera) -> "?" de duvida ->
// titulo.
export const CenaRua: React.FC<{ cena: CenaRuaStoryboard }> = ({ cena }) => (
  <Palco>
    <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
      <Papel />
      <Rua rua={cena.rua} />
      {(cena.postes ?? []).map((p, k) => (
        <Poste key={k} poste={p} />
      ))}
      <Pacote pacote={cena.pacote} />
      {(cena.pedestres ?? []).map((p, k) => (
        <Pedestre key={k} pedestre={p} />
      ))}
      <Boneco boneco={cena.teo} />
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
