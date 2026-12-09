import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, lerp, suave } from "../animacao/tempo";
import { Boneco } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import { RuaNoite } from "../components/cenarios/RuaNoite";
import {
  ApagadoStoryboard,
  FarelosApagado,
  maoNoApagado,
  pontoApagando,
  progressoApagado,
} from "../components/efeitos/Apagado";
import { NuvemBriga, NuvemStoryboard } from "../components/efeitos/NuvemBriga";
import { ChapeuSolto } from "../components/personagens/Perseguidor";
import { Palco } from "../components/palco/Palco";
import { PontaLapis } from "../components/traco/PontaLapis";
import { PALETA } from "../estilo/paleta";
import { CenaRuaNoiteStoryboard } from "../storyboard";
import { maosDoTeo } from "./maosDoTeo";

// A rua do Teo a noite (ep. 7, cenas 4 a 6). De tras para a frente: a rua
// (RuaNoite), a PASSAGEM no alto (o buraco por onde ele caiu: la dentro o
// teto claro do corredor e as cabecas dos perseguidores na borda), a perna do
// seguranca descendo, o chapeu caindo, o Teo e os farelos. A passagem fecha
// porque a borracha esfrega a borda dela em espiral (`fecha`, um Apagado so de
// caminho): a borda passa sempre pela borracha, ate sumir. No fim (cena 6), o
// close da mao aberta com o toquinho de 1 e os farelos que o vento leva.
// Mundo comum: nada treme, nada de `magico`.

type Pt = { x: number; y: number };

export type PassagemStoryboard = {
  /** Centro e meias medidas (palco) da passagem aberta. */
  x: number;
  y: number;
  meiaLargura: number;
  meiaAltura: number;
  /** Espessura do chao do corredor, vista na borda de baixo (px). */
  bordaPx: number;
  /** A borracha fechando: caminho em espiral de fora para dentro (+ farelos e a mao). */
  fecha: ApagadoStoryboard;
  /** Cabecas espiando na borda de cima (fx de -1 a 1 ao longo da borda). */
  cabecas: { fx: number; escala: number }[];
  /** A perna do seguranca descendo pela passagem e voltando. */
  perna?: {
    x: number;
    em: number;
    desceSegundos: number;
    comprimentoPx: number;
    sobeEm: number;
    sobeSegundos: number;
    larguraPx: number;
  };
  /**
   * v3: a passagem fecha AOS SOLAVANCOS (em `solavancos` degraus ao longo do
   * caminho da borracha) por dentro de uma nuvem de poeira de cartoon.
   */
  solavancos?: number;
  nuvem?: NuvemStoryboard;
  /** O chapeu dele cai pela passagem e pousa na calcada. */
  chapeu?: {
    em: number;
    segundos: number;
    de: Pt;
    para: Pt;
    voltas: number;
    escala: number;
    anguloFinalGraus: number;
  };
};

export type MaoAbertaStoryboard = {
  em: number;
  ate: number;
  /** Centro da palma (palco) e escala. */
  x: number;
  y: number;
  escala: number;
  toco: { comprimento: number; escala: number; anguloGraus: number };
  farelos: {
    semente: string;
    quantos: number;
    /** O vento comeca a levar em `em` e cada farelo sai num instante sorteado dentro de `segundos`. */
    em: number;
    segundos: number;
    ventoPx: number;
    subirPx: number;
    vidaSegundos: number;
  };
};

/** Quanto da passagem ainda esta aberta (1 = inteira, 0 = sumiu). */
const aberturaPassagem = (p: PassagemStoryboard, t: number) => {
  if (t < p.fecha.inicio) return 1;
  const prog = progressoApagado(p.fecha, t);
  if (prog >= 1) return 0;
  if (p.solavancos) return 1 - Math.floor(prog * p.solavancos) / p.solavancos;
  const b = pontoApagando(p.fecha, t);
  return clamp01(
    Math.max(
      Math.abs(b.x - p.x) / p.meiaLargura,
      Math.abs(b.y - p.y) / p.meiaAltura,
    ),
  );
};

const Passagem: React.FC<{ p: PassagemStoryboard; t: number; id: string }> = ({
  p,
  t,
  id,
}) => {
  const s = aberturaPassagem(p, t);
  if (s <= 0.002) return null;
  const w = p.meiaLargura * s;
  const h = p.meiaAltura * s;
  const x0 = p.x - w;
  const y0 = p.y - h;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x0} y={y0} width={2 * w} height={2 * h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {/* o teto claro do corredor e uma luminaria */}
        <rect x={p.x - p.meiaLargura} y={p.y - p.meiaAltura} width={2 * p.meiaLargura} height={2 * p.meiaAltura} fill={PALETA.papel} />
        <rect
          x={p.x - 70}
          y={p.y - p.meiaAltura * 0.5}
          width={140}
          height={34}
          fill={PALETA.branco}
          stroke={PALETA.grafite}
          strokeWidth={3}
        />
        {/* as cabecas na borda de cima, olhando para baixo (silhuetas com chapeu) */}
        {p.cabecas.map((c, i) => {
          const cx = p.x + c.fx * p.meiaLargura * 0.8;
          const cy = p.y - p.meiaAltura * 0.85;
          return (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${c.escala})`}>
              <ellipse cx={0} cy={-10} rx={70} ry={20} fill={PALETA.grafiteEscuro} />
              <ellipse cx={0} cy={22} rx={40} ry={34} fill={PALETA.grafite} />
            </g>
          );
        })}
        {/* a espessura do chao cortado, na borda de baixo */}
        <rect x={x0} y={y0 + 2 * h - p.bordaPx} width={2 * w} height={p.bordaPx} fill={PALETA.grafite} />
      </g>
      <rect
        x={x0}
        y={y0}
        width={2 * w}
        height={2 * h}
        fill="none"
        stroke={PALETA.grafiteEscuro}
        strokeWidth={8}
      />
    </g>
  );
};

const Perna: React.FC<{ p: PassagemStoryboard; t: number }> = ({ p, t }) => {
  const L = p.perna;
  if (!L || t < L.em) return null;
  const desce = suave(clamp01((t - L.em) / Math.max(1e-3, L.desceSegundos)));
  const sobe = suave(clamp01((t - L.sobeEm) / Math.max(1e-3, L.sobeSegundos)));
  const c = L.comprimentoPx * desce * (1 - sobe);
  if (c < 2) return null;
  const topo = p.y + p.meiaAltura - p.bordaPx;
  const meia = L.larguraPx / 2;
  return (
    <g>
      <rect x={L.x - meia} y={topo} width={L.larguraPx} height={c} fill={PALETA.grafiteEscuro} />
      {/* o sapato balancando na ponta */}
      <ellipse
        cx={L.x + meia * 0.6}
        cy={topo + c}
        rx={meia * 1.5}
        ry={meia * 0.6}
        fill={PALETA.grafiteEscuro}
        stroke={PALETA.grafite}
        strokeWidth={4}
      />
    </g>
  );
};

/** O chapeu caindo (ou parado na calcada depois de pousar). */
const chapeuNoAr = (p: PassagemStoryboard, t: number) => {
  const C = p.chapeu;
  if (!C || t < C.em) return null;
  const u = clamp01((t - C.em) / Math.max(1e-3, C.segundos));
  return {
    x: lerp(C.de.x, C.para.x, u),
    y: lerp(C.de.y, C.para.y, u * u),
    giro: u < 1 ? 360 * C.voltas * u + C.anguloFinalGraus * u : C.anguloFinalGraus,
    escala: C.escala,
  };
};

const MaoAberta: React.FC<{ m: MaoAbertaStoryboard; t: number }> = ({ m, t }) => {
  const R = 120;
  const contorno = {
    stroke: PALETA.grafite,
    strokeWidth: 10,
    strokeLinejoin: "round" as const,
  };
  const F = m.farelos;
  const farelos = Array.from({ length: F.quantos }, (_, i) => {
    const r = (k: string) => random(`${F.semente}-${i}-${k}`);
    const x0 = (r("x") - 0.5) * R * 1.2;
    const y0 = (r("y") - 0.3) * R * 0.9;
    const sai = F.em + r("t") * F.segundos;
    const dt = Math.max(0, t - sai);
    if (dt > F.vidaSegundos) return null;
    const u = dt / F.vidaSegundos;
    const x = x0 + F.ventoPx * u * u * (0.7 + 0.6 * r("v"));
    const y = y0 - F.subirPx * Math.sin(Math.PI * u * 0.8) * r("s") + 12 * Math.sin(u * 9 + r("f") * 6);
    const tam = 10 + 8 * r("tam");
    return (
      <rect
        key={i}
        x={x - tam / 2}
        y={y - tam / 2}
        width={tam}
        height={tam * 0.7}
        rx={tam * 0.25}
        transform={`rotate(${(r("g") * 360 + dt * 300).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
        fill={r("c") < 0.5 ? PALETA.branco : PALETA.papelSombra}
        stroke={PALETA.grafite}
        strokeWidth={2}
        opacity={1 - clamp01((u - 0.8) / 0.2)}
      />
    );
  });
  return (
    <g>
      <rect x={0} y={0} width={LARGURA_PALCO} height={ALTURA_PALCO} fill={PALETA.grafiteEscuro} />
      <g transform={`translate(${m.x} ${m.y}) scale(${m.escala})`}>
        {/* a manga do moletom entrando por baixo (a cor do moletom, como nos closes do cerco) */}
        <path d={`M -130 900 L -110 ${R * 0.7} L 110 ${R * 0.7} L 140 900 Z`} fill={PALETA.grafite} />
        {/* os quatro dedos (juntos, para cima) e o polegar aberto para a esquerda */}
        {[-0.72, -0.24, 0.24, 0.72].map((f, i) => (
          <rect
            key={i}
            x={f * R - R * 0.22}
            y={-R * (1.75 - Math.abs(f) * 0.35)}
            width={R * 0.44}
            height={R * 1.3}
            rx={R * 0.22}
            fill={PALETA.branco}
            {...contorno}
          />
        ))}
        <path
          d={`M ${-R * 0.85} ${R * 0.1} Q ${-R * 1.55} ${-R * 0.2} ${-R * 1.6} ${-R * 0.62} Q ${-R * 1.6} ${-R * 0.88} ${-R * 1.36} ${-R * 0.86} Q ${-R * 1.1} ${-R * 0.5} ${-R * 0.7} ${-R * 0.45}`}
          fill={PALETA.branco}
          {...contorno}
        />
        {/* a palma */}
        <path
          d={`M ${-R} ${-R * 0.55} Q ${-R} ${-R * 0.75} ${-R * 0.6} ${-R * 0.75} L ${R * 0.6} ${-R * 0.75} Q ${R} ${-R * 0.75} ${R} ${-R * 0.45} L ${R * 0.92} ${R * 0.45} Q ${R * 0.85} ${R * 0.85} ${R * 0.4} ${R * 0.85} L ${-R * 0.45} ${R * 0.85} Q ${-R * 0.95} ${R * 0.85} ${-R} ${R * 0.4} Z`}
          fill={PALETA.branco}
          {...contorno}
        />
        {/* linhas da palma */}
        <path d={`M ${-R * 0.7} ${-R * 0.2} Q ${-R * 0.1} ${-R * 0.05} ${R * 0.6} ${-R * 0.35}`} fill="none" stroke={PALETA.grafiteClaro} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${-R * 0.55} ${R * 0.55} Q ${-R * 0.35} ${R * 0.05} ${-R * 0.75} ${-R * 0.3}`} fill="none" stroke={PALETA.grafiteClaro} strokeWidth={6} strokeLinecap="round" />
        {/* o toquinho de 1, deitado na palma */}
        <PontaLapis x={R * 0.05} y={R * 0.15} anguloGraus={m.toco.anguloGraus} comprimento={m.toco.comprimento} escala={m.toco.escala} semPonta />
        {farelos}
      </g>
    </g>
  );
};

export const CenaRuaNoite: React.FC<{ cena: CenaRuaNoiteStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const teo = cena.teo;
  const maos = maosDoTeo(cena, teo, t);
  const P = cena.passagem;
  const maoDireita = P ? maoNoApagado(P.fecha, t) : null;
  const Q = cena.queda;
  const dy = Q
    ? -Q.alturaPx * (1 - clamp01((t - Q.em) / Math.max(1e-3, Q.segundos)) ** 2)
    : 0;
  const caiu = !Q || t >= Q.em;
  const ch = cena.chapeuChao;
  const pegou = !!ch && ch.pegaEm !== undefined && t >= ch.pegaEm;
  const chapeuNaMao =
    pegou && ch.naMao
      ? (rot: number) => (
          <g
            transform={`translate(${ch.naMao!.deslocamento.x} ${ch.naMao!.deslocamento.y}) rotate(${ch.naMao!.anguloGraus - rot}) scale(${ch.naMao!.escala})`}
          >
            <ChapeuSolto />
          </g>
        )
      : null;
  const noAr = P ? chapeuNoAr(P, t) : null;
  const mA = cena.maoAberta;
  return (
    <Palco>
      <Camera2D camera={cena.camera} semente={cena.id} duracaoSegundos={cena.duracaoSegundos}>
        <RuaNoite noite={cena.ruaNoite} id={`rua-${cena.id}`} />
        {P ? <Passagem p={P} t={t} id={`passagem-${cena.id}`} /> : null}
        {P ? <Perna p={P} t={t} /> : null}
        {ch && !pegou ? (
          <g transform={`translate(${ch.x} ${ch.y}) rotate(${ch.anguloGraus}) scale(${ch.escala})`}>
            <ChapeuSolto />
          </g>
        ) : null}
        {noAr ? (
          <g transform={`translate(${noAr.x} ${noAr.y}) rotate(${noAr.giro}) scale(${noAr.escala})`}>
            <ChapeuSolto />
          </g>
        ) : null}
        {/* o rastro do braco e as linhas de velocidade ficam ATRAS do Teo (nunca no rosto) */}
        {P?.nuvem ? <NuvemBriga nuvem={P.nuvem} t={t} fps={fps} parte="tras" /> : null}
        {caiu ? (
          <g transform={dy !== 0 ? `translate(0 ${dy})` : undefined}>
            <Boneco
              boneco={teo}
              separacao={!(cena.semSeparacao ?? []).some((s) => t >= s.de && t < s.ate)}
              maoDireita={maoDireita}

              desenhoNaMao={maos.naMaoEsquerda}
              objetoNaMaoD={maos.borrachaNaMao ?? chapeuNaMao}
            />
          </g>
        ) : null}
        {P?.nuvem ? <NuvemBriga nuvem={P.nuvem} t={t} fps={fps} parte="frente" /> : null}

        {P && !P.nuvem ? <FarelosApagado apagado={P.fecha} t={t} /> : null}

      </Camera2D>
      {mA && t >= mA.em && t < mA.ate ? <MaoAberta m={mA} t={t} /> : null}
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect x={0} y={0} width={LARGURA_PALCO} height={ALTURA_PALCO} fill={PALETA.grafiteEscuro} />
      ) : null}
    </Palco>
  );
};
