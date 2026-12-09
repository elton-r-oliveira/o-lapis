import { ContadorHQ, ContadorStoryboard } from "./ContadorHQ";
import React from "react";
import { BalaoFala, BalaoFalaStoryboard } from "../balao/BalaoFala";
import { BalaoPensamentoHQ, BalaoPensamentoHQStoryboard } from "../balao/BalaoPensamentoHQ";
import type { BonecoStoryboard } from "../boneco/Boneco";
import { ALTURA_PALCO, LARGURA_PALCO } from "../camera/Camera2D";
import type { PerseguidorStoryboard } from "../personagens/Perseguidor";
import { Bam, BamStoryboard } from "./Bam";
import { LinhasFoco, LinhasFocoStoryboard } from "./LinhasFoco";
import { Onomatopeia, OnomatopeiaStoryboard } from "./Onomatopeia";
import { PainelHQ, PainelHQStoryboard } from "./PainelHQ";
import { Recordatorio, RecordatorioStoryboard } from "./Recordatorio";

// Camada de HQ por cima de QUALQUER cena (ep. 5): o que o storyboard pedir no
// campo `hq` da cena, desenhado fora da camera, no tempo da cena, na ordem
// linhas de foco -> paineis -> baloes -> onomatopeias -> bam -> recordatorio.
// Posicoes em px do palco (1080x1920); o rabicho dos baloes vai para o ponto
// dado no storyboard. Os paineis usam o Teo e os seguranças da propria cena.

export type CamadaHQStoryboard = {
  linhasFoco?: LinhasFocoStoryboard[];
  paineis?: PainelHQStoryboard[];
  baloes?: BalaoFalaStoryboard[];
  pensamentos?: BalaoPensamentoHQStoryboard[];
  onomatopeias?: OnomatopeiaStoryboard[];
  bam?: BamStoryboard[];
  recordatorios?: RecordatorioStoryboard[];
  /** Ep. 7: o contador (lapis em mm, borracha em %) num canto. */
  contador?: ContadorStoryboard;
};

export const CamadaHQ: React.FC<{
  hq: CamadaHQStoryboard;
  teo?: Omit<BonecoStoryboard, "x" | "y" | "escala"> | null;
  perseguidores?: Omit<PerseguidorStoryboard, "x" | "y" | "escala">[];
}> = ({ hq, teo, perseguidores }) => (
  <svg
    width="100%"
    height="100%"
    viewBox={`0 0 ${LARGURA_PALCO} ${ALTURA_PALCO}`}
    style={{ position: "absolute", inset: 0 }}
  >
    {(hq.linhasFoco ?? []).map((l) => (
      <LinhasFoco key={l.semente} linhas={l} />
    ))}
    {(hq.paineis ?? []).map((p) => (
      <PainelHQ key={p.semente} painel={p} teo={teo} perseguidores={perseguidores} />
    ))}
    {(hq.pensamentos ?? []).map((b) => (
      <BalaoPensamentoHQ key={b.semente} balao={b} />
    ))}
    {(hq.baloes ?? []).map((b) => (
      <BalaoFala key={b.semente} balao={b} />
    ))}
    {(hq.onomatopeias ?? []).map((o) => (
      <Onomatopeia key={o.semente} onomatopeia={o} />
    ))}
    {(hq.bam ?? []).map((b) => (
      <Bam key={b.semente} bam={b} />
    ))}
    {hq.contador ? <ContadorHQ contador={hq.contador} /> : null}
    {(hq.recordatorios ?? []).map((r) => (

      <Recordatorio key={r.semente} recordatorio={r} />
    ))}
  </svg>
);
