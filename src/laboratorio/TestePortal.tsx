import React from "react";
import { EpisodioComposition } from "../Episodio";

// Teste do PORTAL do ep. 4 (CenaPortal): o Teo atravessa a parede do contorno
// azul num plano so, sem corte, das salas amarelas (A) para as piscinas (B).
// Le public/laboratorio/portal/storyboard.json (uma cena `cenario: "portal"`),
// pelo mesmo caminho dos episodios. Ainda FORA do Ep4 (aguardando aprovacao).
export const TestePortal: React.FC = () => (
  <EpisodioComposition id="TestePortal" pasta="laboratorio/portal" />
);
