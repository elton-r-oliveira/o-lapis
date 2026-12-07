import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { pontoNoTrajeto, Trajeto } from "../animacao/trajeto";
import { BalaoFala } from "../components/balao/BalaoFala";
import { Boneco, BonecoStoryboard, Caminhada, caminhadaNoTempo } from "../components/boneco/Boneco";
import { ALTURA_PALCO, Camera2D, LARGURA_PALCO } from "../components/camera/Camera2D";
import {
  Corredor,
  projecaoCorredor,
  useFolhasDoCorredor,
  vaoNoX,
} from "../components/cenarios/CorredorVigilancia";
import { ALTURA_TEO_PX } from "../components/cenarios/SalasOliva";
import { Cabide, JalecoCobrindo, JalecoNoChao, JalecoVoando } from "../components/cenarios/ObjetosCorredor";
import { suave } from "../animacao/tempo";
import { Bam } from "../components/efeitos/Bam";
import {
  CameraVigilancia,
  ESCALA_IMAGEM,
  quadroDoConteudoVigilancia,
} from "../components/efeitos/CameraVigilancia";
import { PainelHQ } from "../components/efeitos/PainelHQ";
import { Palco, Papel } from "../components/palco/Palco";
import { Perseguidor, PerseguidorStoryboard } from "../components/personagens/Perseguidor";
import { PALETA } from "../estilo/paleta";
import { CenaVigilanciaStoryboard } from "../storyboard";
import { xDoBoneco } from "./alvoCamera";

// A perseguicao vista pelas CAMERAS DE VIGILANCIA (ep. 4): um corredor em
// perspectiva (CorredorVigilancia) visto do alto, de um canto, e por cima o
// efeito de camera de seguranca (CameraVigilancia: imagem em degraus, textos,
// varredura, chiado no corte; no `impacto`, congela e treme).
//
// Os personagens sao "adesivos" 2D no corredor 3D (como nas salas amarelas):
// cada um segue um TRAJETO no chao (metros); as caminhadas do storyboard dizem
// quantos METROS ele ja andou ao longo do trajeto (`deX`/`paraX` em metros; o
// passo continua em px do boneco). O tamanho vem da profundidade (o Teo tem
// `teoAlturaM`; o seguranca e `escalaPerseguidor` vezes maior que o Teo no
// mesmo lugar, a proporcao das outras cenas). Se o trajeto vai para a esquerda
// na tela, o adesivo e espelhado. Quem pisa ATRAS da parede do fundo (saindo
// de uma porta, entrando no armario) so aparece pelo vao aberto. Atores e
// folhas abertas das portas entram em ordem de profundidade. O chapeu que voa
// fica no chao onde caiu (preso no mundo, nao no seguranca).
//
// Por cima da imagem da camera (fora dela, desenho normal de HQ, no tempo
// real): os paineis deslizando (PainelHQ), os baloes de fala (BalaoFala, o
// rabicho segue a cabeca de quem fala) e o "TOIN!"/"BAM!" (Bam).

type Item = { d: number; no: React.ReactNode };

/** Altura da cabeca (topo do chapeu) do seguranca e do Teo, px locais. */
const TOPO_PERSEGUIDOR = 495;

/** Caminhadas em metros -> px do boneco (escala 1). */
const emPx = (lista: Caminhada[] | undefined, pxPorM: number): Caminhada[] | undefined =>
  lista?.map((c) => ({ ...c, deX: c.deX * pxPorM, paraX: c.paraX * pxPorM }));

const dentro = (janelas: { de: number; ate: number }[] | undefined, t: number) =>
  (janelas ?? []).some((j) => t >= j.de && t < j.ate);

type Colocado = {
  pe: { x: number; z: number };
  p0: { x: number; y: number; d: number };
  k: number;
  kx: number;
  passoFundo?: number;
};

/** Onde o adesivo pisa na tela e com que escala (puro). */
const colocarNoCorredor = (
  cena: CenaVigilanciaStoryboard,
  trajeto: Trajeto,
  andouM: number,
  mPorPxLocal: number,
  profundo: boolean,
): Colocado | null => {
  const cam = projecaoCorredor(cena.corredor);
  const pe = pontoNoTrajeto(trajeto, andouM);
  const p0 = cam.P(pe.x, 0, pe.z);
  const a = (pe.yawGraus * Math.PI) / 180;
  const p1 = cam.P(pe.x + 0.1 * Math.sin(a), 0, pe.z + 0.1 * Math.cos(a));
  if (!p0 || !p1) return null;
  const k = (cam.foco / p0.d) * mPorPxLocal;
  const hx = (p1.x - p0.x) / 0.1;
  const hy = (p0.y - p1.y) / 0.1;
  const sentido = profundo ? 1 : hx < 0 ? -1 : 1;
  const pxLocalPorM = 1 / mPorPxLocal;
  // na diagonal o adesivo estreita um pouco (o passo acompanha o chao)
  const kx = profundo ? k : sentido * Math.max(0.85 * k, Math.min(k, Math.abs(hx) / pxLocalPorM));
  return { pe, p0, k, kx, passoFundo: profundo ? hy / (pxLocalPorM * k) : undefined };
};

/** O seguranca `i` pronto para desenhar (px locais) e onde esta no instante t. */
const perseguidorNoTempo = (cena: CenaVigilanciaStoryboard, i: number, t: number) => {
  const pb = (cena.perseguidores ?? [])[i];
  if (!pb) return null;
  const pxP = ALTURA_TEO_PX / cena.teoAlturaM / cena.escalaPerseguidor;
  const p: PerseguidorStoryboard = {
    ...pb,
    x: 0,
    y: 0,
    escala: 1,
    desde: undefined,
    caminhadas: emPx(pb.caminhadas, pxP),
  };
  const dx = caminhadaNoTempo(p, t).dx;
  const lugar = colocarNoCorredor(cena, pb.trajeto, dx / pxP, 1 / pxP, false);
  return { p, dx, lugar, pxP };
};

/** Tremor de quem grita (px na tela), "nos dois" (12 por segundo). */
const tremor = (pb: { tremores?: { de: number; ate: number; px: number }[]; semente?: string }, t: number) => {
  const j = (pb.tremores ?? []).find((x) => t >= x.de && t < x.ate);
  if (!j) return { x: 0, y: 0 };
  const passo = Math.floor(t * 12);
  return {
    x: (random(`${pb.semente}-treme-x-${passo}`) - 0.5) * 2 * j.px,
    y: (random(`${pb.semente}-treme-y-${passo}`) - 0.5) * 2 * j.px,
  };
};

export const CenaVigilancia: React.FC<{ cena: CenaVigilanciaStoryboard }> = ({ cena }) => (
  <>
    {cena.vigilancia ? (
      <CameraVigilancia vigilancia={cena.vigilancia} impacto={cena.impacto}>
        <MundoVigilancia cena={cena} />
      </CameraVigilancia>
    ) : (
      <MundoVigilancia cena={cena} />
    )}
    <HqPorCima cena={cena} />
  </>
);

/** A camera do corredor no instante t (com o travelling, se houver). */
const comTravelling = (cena: CenaVigilanciaStoryboard, t: number): CenaVigilanciaStoryboard => {
  const tr = cena.travelling;
  if (!tr || tr.length === 0) return cena;
  let x = tr[0].x;
  for (let i = 1; i < tr.length; i++) {
    const a = tr[i - 1];
    const b = tr[i];
    if (t >= b.em) x = b.x;
    else if (t > a.em) {
      x = a.x + (b.x - a.x) * suave((t - a.em) / Math.max(1e-3, b.em - a.em));
      break;
    } else break;
  }
  const cam = cena.corredor.camera;
  return { ...cena, corredor: { ...cena.corredor, camera: { ...cam, x: cam.x + x } } };
};

/** O que a camera grava (dentro do efeito: o tempo aqui ja anda em degraus). */
const MundoVigilancia: React.FC<{ cena: CenaVigilanciaStoryboard }> = ({ cena: base }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cena = useMemo(() => comTravelling(base, t), [base, t]);
  const c = cena.corredor;
  // travelling: o corredor parado e desenhado uma vez com a camera do 1o ponto do
  // travelling e so ganha uma afim por plano a cada quadro (ver Corredor)
  const referencia = useMemo(
    () => (base.travelling && base.travelling.length > 0 ? comTravelling(base, base.travelling[0].em).corredor : undefined),
    [base],
  );
  const cam = projecaoCorredor(c);
  const pxPorM = ALTURA_TEO_PX / cena.teoAlturaM;
  const folhas = useFolhasDoCorredor(c);

  const itens: Item[] = [];
  const sombras: Item[] = [];

  const colocar = (
    chave: string,
    lugar: Colocado | null,
    dxLocal: number,
    desenhar: (passoFundo: number | undefined) => React.ReactNode,
    deslocamento = { x: 0, y: 0 },
    comSombra = true,
  ) => {
    if (!lugar) return;
    const { pe, p0, k, kx, passoFundo } = lugar;
    let no: React.ReactNode = (
      <g
        transform={`translate(${p0.x + deslocamento.x} ${p0.y + deslocamento.y}) scale(${kx} ${k}) translate(${-dxLocal} 0)`}
      >
        {desenhar(passoFundo)}
      </g>
    );
    // atras da parede do fundo: so pelo vao aberto
    if (pe.z > c.larguraM + 0.02) {
      const vao = vaoNoX(c, pe.x, t);
      if (!vao || vao.length < 3) return;
      const id = `${cena.id}-vao-${chave}`;
      no = (
        <g>
          <clipPath id={id}>
            <polygon points={vao.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ")} />
          </clipPath>
          <g clipPath={`url(#${id})`}>{no}</g>
        </g>
      );
    } else if (cena.sombraNoChao && comSombra) {
      // sombra chapada no chao, embaixo dos pes
      const s = cena.sombraNoChao;
      const e = cam.P(pe.x - s.raioM, 0, pe.z);
      const d = cam.P(pe.x + s.raioM, 0, pe.z);
      const f = cam.P(pe.x, 0, pe.z + s.raioM * 0.5);
      const n = cam.P(pe.x, 0, pe.z - s.raioM * 0.5);
      if (e && d && f && n)
        sombras.push({
          d: p0.d,
          no: (
            <ellipse
              key={`sombra-${chave}`}
              cx={p0.x}
              cy={(f.y + n.y) / 2}
              rx={Math.abs(d.x - e.x) / 2}
              ry={Math.abs(n.y - f.y) / 2}
              fill={PALETA.papelSombra}
            />
          ),
        });
    }
    itens.push({ d: p0.d, no: <g key={chave}>{no}</g> });
  };

  // o Teo
  const tb = cena.teo;
  if (tb && (tb.desde === undefined || t >= tb.desde)) {
    const teo: BonecoStoryboard = {
      ...tb,
      x: 0,
      y: 0,
      escala: 1,
      caminhadas: emPx(tb.caminhadas, pxPorM),
    };
    const dx = xDoBoneco(teo, t);
    const profundo = dentro(tb.deCostas, t) || dentro(tb.deFrente, t);
    colocar("teo", colocarNoCorredor(cena, tb.trajeto, dx / pxPorM, 1 / pxPorM, profundo), dx, (passoFundo) => (
      <Boneco boneco={passoFundo !== undefined ? { ...teo, passoFundo } : teo} />
    ));
  }

  // os segurancas
  (cena.perseguidores ?? []).forEach((pb, i) => {
    if (pb.desde !== undefined && t < pb.desde) return;
    const s = perseguidorNoTempo(cena, i, t);
    if (!s) return;
    colocar(`seg-${i}`, s.lugar, s.dx, () => <Perseguidor perseguidor={s.p} parte="corpo" />, tremor(pb, t));
    // o chapeu que voou fica no mundo: desenhado com o lugar do instante em que saiu
    const voa = pb.chapeuVoa;
    if (voa && t >= voa.em) {
      const em = perseguidorNoTempo(cena, i, voa.em);
      if (em?.lugar) {
        const l = em.lugar;
        // na ordem de profundidade, o chapeu vai pelo ponto onde pousa
        itens.push({
          d: l.p0.d - 0.01,
          no: (
            <g
              key={`chapeu-${i}`}
              transform={`translate(${l.p0.x} ${l.p0.y}) scale(${l.kx} ${l.k}) translate(${-em.dx} 0)`}
            >
              <Perseguidor perseguidor={s.p} parte="soltos" />
            </g>
          ),
        });
      }
    }
  });

  // objetos soltos no chao (o cabide, o jaleco voando)
  (cena.objetos ?? []).forEach((o, i) => {
    if (o.tipo === "cabide") {
      const p0 = cam.P(o.x, 0, o.z);
      if (!p0) return;
      const k = cam.foco / p0.d / pxPorM;
      itens.push({
        d: p0.d,
        no: (
          <g key={`obj-${i}`} transform={`translate(${p0.x} ${p0.y}) scale(${k})`}>
            <Cabide
              alturaPx={o.alturaM * pxPorM}
              semente={`${cena.id}-cabide-${i}`}
              traco={c.traco}
              comJaleco={o.jalecoAte === undefined || t < o.jalecoAte}
              comOculos={o.oculosAte === undefined || t < o.oculosAte}
            />
          </g>
        ),
      });
      return;
    }
    if (t < o.em) return;
    // voa (pano), cai por cima de alguem (`cobre`, opcional), escorrega e fica amarrotado no chao
    const u = Math.min(1, (t - o.em) / Math.max(1e-3, o.segundos));
    const hFim = o.cobre ? o.cobre.alturaM : 0;
    const tCobre = o.em + o.segundos;
    const tSolta = o.cobre ? tCobre + o.cobre.segundos : tCobre;
    const cai = o.cobre ? Math.min(1, Math.max(0, (t - tSolta) / Math.max(1e-3, o.cobre.caiSegundos))) : 1;
    const voando = u < 1;
    const cobrindo = !voando && !!o.cobre && t < tSolta;
    const x = o.de.x + (o.para.x - o.de.x) * u;
    const z = o.de.z + (o.para.z - o.de.z) * u;
    const y = voando
      ? o.de.alturaM * (1 - u * u) + hFim * u * u + o.arcoM * Math.sin(Math.PI * u)
      : cobrindo
        ? hFim
        : hFim * (1 - cai * cai);
    const p0 = cam.P(x, y, z);
    if (!p0) return;
    const k = cam.foco / p0.d / pxPorM;
    const sem = `${cena.id}-jaleco-${i}`;
    itens.push({
      d: p0.d,
      no: (
        <g key={`obj-${i}`} transform={`translate(${p0.x} ${p0.y}) scale(${k})`}>
          {voando ? (
            <g transform={`rotate(${360 * o.voltas * u}) translate(0 -40)`}>
              <JalecoVoando t={t - o.em} semente={sem} />
            </g>
          ) : cobrindo ? (
            <g transform={`scale(${o.cobre?.escala ?? 1})`}>
              <JalecoCobrindo t={t - tCobre} semente={sem} />
            </g>
          ) : cai < 1 ? (
            <g transform={`scale(${(o.cobre?.escala ?? 1) * (1 + 0.3 * cai)} ${(o.cobre?.escala ?? 1) * (1 - 0.6 * cai)})`}>
              <JalecoCobrindo t={t - tCobre} semente={sem} />
            </g>
          ) : (
            <JalecoNoChao />
          )}
        </g>
      ),
    });
  });

  for (const f of folhas) itens.push(f);
  itens.sort((a, b) => b.d - a.d);
  sombras.sort((a, b) => b.d - a.d);

  return (
    <Palco>
      <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
        <Papel />
        <Corredor corredor={c} referencia={referencia} />
        {sombras.map((s) => s.no)}
        {itens.map((it) => it.no)}
      </Camera2D>
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect x={0} y={0} width={LARGURA_PALCO} height={ALTURA_PALCO} fill={PALETA.grafiteEscuro} />
      ) : null}
    </Palco>
  );
};

/** Os elementos de HQ por cima da imagem da camera (tempo real, sem o efeito). */
const HqPorCima: React.FC<{ cena: CenaVigilanciaStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!cena.paineis?.length && !cena.baloes?.length && !cena.bam) return null;
  // o tempo do que a camera mostra agora (para o rabicho achar a cabeca)
  const tImagem = cena.vigilancia
    ? quadroDoConteudoVigilancia(frame, fps, cena.vigilancia, cena.impacto) / fps
    : frame / fps;
  const cx = LARGURA_PALCO / 2;
  const cy = ALTURA_PALCO / 2;
  const naTela = (p: { x: number; y: number }) => ({
    x: cx + (p.x - cx) * ESCALA_IMAGEM,
    y: cy + (p.y - cy) * ESCALA_IMAGEM,
  });
  const cabecaDe = (quem: number | "teo" | undefined) => {
    if (quem === undefined || quem === "teo") return null;
    const s = perseguidorNoTempo(cena, quem, tImagem);
    if (!s?.lugar) return null;
    const { p0, k } = s.lugar;
    return naTela({ x: p0.x, y: p0.y - (TOPO_PERSEGUIDOR + 20) * k });
  };
  // as bases (o trajeto e o resto do corredor ficam de fora no painel)
  const baseTeo = cena.teo ?? null;
  const basesSeg = cena.perseguidores ?? [];
  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${LARGURA_PALCO} ${ALTURA_PALCO}`}
      style={{ position: "absolute", inset: 0 }}
    >
      {(cena.paineis ?? []).map((p) => (
        <PainelHQ key={p.semente} painel={p} teo={baseTeo} perseguidores={basesSeg} />
      ))}
      {(cena.baloes ?? []).map((b) => (
        <BalaoFala key={b.semente} balao={b} alvo={cabecaDe(b.quem)} />
      ))}
      {cena.bam ? <Bam bam={cena.bam} /> : null}
    </svg>
  );
};
