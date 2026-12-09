import React, { useMemo } from "react";
import { random } from "remotion";
import { clamp01, lerp, suave } from "../../animacao/tempo";
import { FONTE_HQ } from "../../estilo/fontes";
import { PALETA } from "../../estilo/paleta";
import { FiguraMultidao, Multidao } from "../personagens/Multidao";
import { EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { LAPIS, PontaLapis } from "../traco/PontaLapis";
import { Borracha } from "../objetos/Borracha";

// O cerco (ep. 6, cena 4): um corredor enorme e reto em perspectiva (um ponto
// de fuga), com a placa de SAIDA no fundo. No escuro so a placa aparece; as
// luzes do teto acendem uma a uma, do fundo para perto, e cada uma revela os
// que estao parados embaixo dela (cientistas e segurancas, dezenas, sem
// rosto). Mais dois planos: o contracampo (o Teo de frente, atras dele o
// corredor com uma porta clara la no fundo e as sombras de mais gente
// chegando) e o close da mao dele apertando o lapis.
// Mundo comum: papel e grafite, nada treme (so a mao, de nervoso). As figuras
// e o corredor sao desenho parado (React.memo); a cada quadro mudam so as
// luzes, o escuro das zonas apagadas e as sombras.

/** Vista em perspectiva: metros -> palco (px). */
export type VistaCerco = {
  /** Altura do olho (m) e deslocamento lateral da camera (m, 0 = meio do corredor). */
  alturaM: number;
  xM: number;
  /** Px na tela por metro a 1 m de distancia. */
  focoPx: number;
  /** Ponto de fuga na tela (px). */
  centro: { x: number; y: number };
};

export type CercoStoryboard = {
  semente: string;
  corredor: {
    larguraM: number;
    alturaM: number;
    comprimentoM: number;
    pertoM: number;
  };
  vista: VistaCerco;
  /** Linhas do piso a cada `pisoM` metros (juntas das placas). */
  pisoM: number;
  /** Luzes do teto: profundidade (m) de cada uma, do FUNDO para perto, e quando acende. */
  luzes: {
    zs: number[];
    acendeEm: number[];
    /** Tempo piscando ao acender (fluorescente). */
    piscaSegundos: number;
    /** O pisca ao acender: sorteios por segundo e limiar (acima dele, acesa). */
    piscaPorSegundo: number;
    piscaLimiar: number;
    larguraM: number;
    profundidadeM: number;
    /** Cone de luz embaixo de cada lampada (opacidade). */
    cone: number;
  };
  multidao: {
    semente: string;
    quantas: number;
    deZ: number;
    ateZ: number;
    /** Fracao de cientistas (o resto sao segurancas). */
    cientistas: number;
    /** Altura de uma figura (m): o modelo inteiro, do pe ao topo do chapeu. */
    alturaM: number;
    /** Folga das paredes (m). */
    margemM: number;
    /**
     * Sem figuras perto da camera numa faixa da tela (px do palco, antes da
     * camera), para ninguem ficar "de pe" na cabeca de quem esta em primeiro
     * plano: |x - `x`| < `meiaLarguraPx` e z < `ateZ` metros.
     */
    livreTela?: { x: number; meiaLarguraPx: number; ateZ: number };
    /**
     * Ep. 7: todos dao um passo a frente JUNTOS. Cada passo leva a multidao
     * `dz` metros (negativo = para perto) em `segundos` a partir de `em`, com
     * um pulinho de `subirM` no meio. Ausente = parados (ep. 6).
     */
    passos?: { em: number; segundos: number; dz: number; subirM?: number }[];
  };
  saida: { larguraM: number; alturaM: number; yM: number; texto: string };
  /** Planos: corte seco em `em`. */
  planos: {
    em: number;
    /** "chao" (ep. 7): o chao do corredor visto de cima, com o desenho (a cena le `chao`). */
    tipo: "corredor" | "reacao" | "mao" | "chao";
    /** Onde o Teo fica neste plano: os pes dele vao para (x, y) e ele e aumentado `escala` vezes. */
    teo?: { x: number; y: number; escala: number };
  }[];
  /** Contracampo: a porta clara no fundo e as sombras que vem dela. */
  reacao: {
    porta: { larguraM: number; alturaM: number };
    sombras: {
      quantas: number;
      em: number;
      segundos: number;
      comprimentoM: number;
      larguraM: number;
    };
  };
  /** Close da mao (palco, px): fecha apertando em `aperta` e treme de nervoso. */
  mao: {
    x: number;
    y: number;
    escala: number;
    /** O lapis: comprimento (continuidade), escala e inclinacao (graus da vertical, + = ponta para a direita). */
    lapis: {
      comprimento: number;
      escala: number;
      inclinacaoGraus: number;
      semPonta?: boolean;
    };
    /**
     * Ep. 6 v2: as DUAS maos, lado a lado (`afastamentoPx` do centro de cada
     * punho ate `x`): a esquerda com o toco, a direita (espelhada) com a
     * borracha saindo deitada por cima do punho.
     */
    borracha?: {
      tamanho: number;
      escala: number;
      afastamentoPx: number;
      escalaPunho: number;
      /** A etiqueta "NAO USAR" pendurada (na v3 do ep. 5 ela ficou no pedestal: sem etiqueta). */
      etiqueta?: boolean;
    };
    aperta: { em: number; segundos: number; quanto: number };
    treme: { px: number; porSegundo: number };
  };
  traco: EstiloLinha;
  tracoLeve: EstiloLinha;
};

type P3 = { x: number; y: number; z: number };

export const projetar = (v: VistaCerco, p: P3) => ({
  x: v.centro.x + (v.focoPx * (p.x - v.xM)) / p.z,
  y: v.centro.y + (v.focoPx * (v.alturaM - p.y)) / p.z,
});

/** Retangulo do corte do corredor na profundidade z (palco). */
const corte = (c: CercoStoryboard, z: number) => {
  const a = projetar(c.vista, {
    x: -c.corredor.larguraM / 2,
    y: c.corredor.alturaM,
    z,
  });
  const b = projetar(c.vista, { x: c.corredor.larguraM / 2, y: 0, z });
  return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
};

const dRet = (r: { x0: number; y0: number; x1: number; y1: number }) =>
  `M ${r.x0.toFixed(1)} ${r.y0.toFixed(1)} L ${r.x1.toFixed(1)} ${r.y0.toFixed(1)} L ${r.x1.toFixed(1)} ${r.y1.toFixed(1)} L ${r.x0.toFixed(1)} ${r.y1.toFixed(1)} Z`;

/** Limites das zonas de luz (do fundo para perto): cada luz cobre ate o meio da vizinha. */
const zonas = (c: CercoStoryboard) => {
  const zs = c.luzes.zs;
  return zs.map((z, i) => ({
    longe: i === 0 ? c.corredor.comprimentoM : (z + zs[i - 1]) / 2,
    perto: i === zs.length - 1 ? c.corredor.pertoM : (z + zs[i + 1]) / 2,
  }));
};

/** A luz i esta acesa no instante t (pisca ao acender, com semente). */
const acesa = (c: CercoStoryboard, i: number, t: number) => {
  const em = c.luzes.acendeEm[i];
  if (t < em) return false;
  if (t >= em + c.luzes.piscaSegundos) return true;
  return (
    random(
      `${c.semente}-pisca-${i}-${Math.floor(t * c.luzes.piscaPorSegundo)}`,
    ) > c.luzes.piscaLimiar
  );
};

// ---- o corredor parado (paredes, chao, teto, placa) ----
const CorredorParadoBase: React.FC<{
  c: CercoStoryboard;
  semPlaca?: boolean;
}> = ({ c, semPlaca = false }) => {
  const perto = corte(c, c.corredor.pertoM);
  const fundo = corte(c, c.corredor.comprimentoM);
  const v = c.vista;
  const linha = (d: string, k: string, cor: string, leve = false) => (
    <LinhaLapis
      key={k}
      d={d}
      semente={`${c.semente}-${k}`}
      estilo={leve ? c.tracoLeve : c.traco}
      cor={cor}
    />
  );
  const quad = (a: { x: number; y: number }[]) =>
    `M ${a.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`;
  // juntas do piso (linhas atravessadas) e do teto
  const juntas: React.ReactNode[] = [];
  for (
    let z = c.corredor.pertoM + c.pisoM;
    z < c.corredor.comprimentoM;
    z += c.pisoM
  ) {
    const r = corte(c, z);
    juntas.push(
      linha(
        `M ${r.x0} ${r.y1} L ${r.x1} ${r.y1}`,
        `piso-${z.toFixed(2)}`,
        PALETA.grafiteClaro,
        true,
      ),
    );
  }
  // linhas do piso para o fundo
  const fios = [-0.25, 0, 0.25].map((f) => {
    const x = f * c.corredor.larguraM;
    const a = projetar(v, { x, y: 0, z: c.corredor.pertoM });
    const b = projetar(v, { x, y: 0, z: c.corredor.comprimentoM });
    return linha(
      `M ${a.x} ${a.y} L ${b.x} ${b.y}`,
      `fio-${f}`,
      PALETA.grafiteClaro,
      true,
    );
  });
  // placa de SAIDA (sempre acesa) no fundo
  const s = c.saida;
  const ps0 = projetar(v, {
    x: -s.larguraM / 2,
    y: s.yM + s.alturaM / 2,
    z: c.corredor.comprimentoM,
  });
  const ps1 = projetar(v, {
    x: s.larguraM / 2,
    y: s.yM - s.alturaM / 2,
    z: c.corredor.comprimentoM,
  });
  const ph = ps1.y - ps0.y;
  return (
    <g>
      {/* teto, paredes, chao */}
      <path
        d={quad([
          { x: perto.x0, y: perto.y0 },
          { x: perto.x1, y: perto.y0 },
          { x: fundo.x1, y: fundo.y0 },
          { x: fundo.x0, y: fundo.y0 },
        ])}
        fill={PALETA.papel}
      />
      <path
        d={quad([
          { x: perto.x0, y: perto.y0 },
          { x: fundo.x0, y: fundo.y0 },
          { x: fundo.x0, y: fundo.y1 },
          { x: perto.x0, y: perto.y1 },
        ])}
        fill={PALETA.papel}
      />
      <path
        d={quad([
          { x: perto.x1, y: perto.y0 },
          { x: fundo.x1, y: fundo.y0 },
          { x: fundo.x1, y: fundo.y1 },
          { x: perto.x1, y: perto.y1 },
        ])}
        fill={PALETA.papel}
      />
      <path
        d={quad([
          { x: perto.x0, y: perto.y1 },
          { x: perto.x1, y: perto.y1 },
          { x: fundo.x1, y: fundo.y1 },
          { x: fundo.x0, y: fundo.y1 },
        ])}
        fill={PALETA.papelSombra}
      />
      <path d={dRet(fundo)} fill={PALETA.grafite} />
      {juntas}
      {fios}
      {/* quinas do corredor */}
      {linha(
        `M ${perto.x0} ${perto.y0} L ${fundo.x0} ${fundo.y0}`,
        "q1",
        PALETA.grafite,
      )}
      {linha(
        `M ${perto.x1} ${perto.y0} L ${fundo.x1} ${fundo.y0}`,
        "q2",
        PALETA.grafite,
      )}
      {linha(
        `M ${perto.x0} ${perto.y1} L ${fundo.x0} ${fundo.y1}`,
        "q3",
        PALETA.grafite,
      )}
      {linha(
        `M ${perto.x1} ${perto.y1} L ${fundo.x1} ${fundo.y1}`,
        "q4",
        PALETA.grafite,
      )}
      {linha(dRet(fundo), "fundo", PALETA.grafite)}
      {/* a placa (o contracampo olha para o outro lado: sem placa) */}
      {semPlaca ? null : (
        <>
          <rect
            x={ps0.x}
            y={ps0.y}
            width={ps1.x - ps0.x}
            height={ph}
            fill={PALETA.branco}
            stroke={PALETA.grafiteEscuro}
            strokeWidth={Math.max(2, ph * 0.08)}
          />
          <text
            x={(ps0.x + ps1.x) / 2}
            y={ps0.y + ph * 0.5 + ph * 0.62 * 0.36}
            fontFamily={FONTE_HQ.familia}
            fontWeight={FONTE_HQ.peso}
            fontSize={ph * 0.62}
            textAnchor="middle"
            fill={PALETA.grafiteEscuro}
          >
            {s.texto}
          </text>
        </>
      )}
    </g>
  );
};
const CorredorParado = React.memo(CorredorParadoBase);

/** Quanto a multidao andou (m, negativo = para perto) e o pulinho do passo (m) no instante t. */
const passoMultidao = (c: CercoStoryboard, t: number) => {
  let dz = 0;
  let sobe = 0;
  for (const p of c.multidao.passos ?? []) {
    const u = clamp01((t - p.em) / Math.max(1e-3, p.segundos));
    dz += p.dz * suave(u);
    sobe += (p.subirM ?? 0) * Math.sin(Math.PI * u);
  }
  return { dz, sobe };
};

/** As figuras de cada zona (do fundo para perto), sorteadas com semente. */
const figurasPorZona = (
  c: CercoStoryboard,
  dz = 0,
  sobe = 0,
): FiguraMultidao[][] => {
  const m = c.multidao;
  const zz = zonas(c);
  const por: FiguraMultidao[][] = zz.map(() => []);
  const todas = Array.from({ length: m.quantas }, (_, i) => {
    const r = (k: string) => random(`${m.semente}-${i}-${k}`);
    // mais gente perto do fundo? nao: espalhados por igual na profundidade
    const z0 = lerp(m.deZ, m.ateZ, (i + r("z")) / m.quantas);
    const z = z0 + dz;
    const meia = c.corredor.larguraM / 2 - m.margemM;
    const x = lerp(-meia, meia, r("x"));
    return { z, z0, x, cientista: r("tipo") < m.cientistas };
  }).sort((a, b) => b.z - a.z);
  const ALTURA_MODELO_PX = 492;
  for (const f of todas) {
    const p = projetar(c.vista, { x: f.x, y: sobe, z: f.z });
    const escala = (c.vista.focoPx * m.alturaM) / f.z / ALTURA_MODELO_PX;
    const L = m.livreTela;
    // a faixa livre vale para onde a figura estava parada (ela nao some ao andar)
    const p0 =
      dz === 0 ? p : projetar(c.vista, { x: f.x, y: 0, z: f.z0 });
    if (L && f.z0 < L.ateZ && Math.abs(p0.x - L.x) < L.meiaLarguraPx) continue;

    const i = zz.findIndex((q) => f.z <= q.longe && f.z > q.perto);
    if (i >= 0)
      por[i].push({
        tipo: f.cientista ? "cientista" : "seguranca",
        x: p.x,
        y: p.y,
        escala,
      });
  }
  return por;
};

/** O plano do corredor no instante t (luzes acendendo, gente aparecendo). */
export const CorredorCerco: React.FC<{ cerco: CercoStoryboard; t: number }> = ({
  cerco: c,
  t,
}) => {
  const zz = useMemo(() => zonas(c), [c]);
  const { dz, sobe } = passoMultidao(c, t);
  const grupos = useMemo(() => figurasPorZona(c, dz, sobe), [c, dz, sobe]);

  const elementos = useMemo(
    () => grupos.map((g, i) => <Multidao key={`m-${i}`} figuras={g} />),
    [grupos],
  );
  const v = c.vista;
  const L = c.luzes;
  return (
    <g>
      <CorredorParado c={c} />
      {zz.map((zona, i) => {
        const ligada = acesa(c, i, t);
        const zl = L.zs[i];
        const lamp = [
          { x: -L.larguraM / 2, z: zl + L.profundidadeM / 2 },
          { x: L.larguraM / 2, z: zl + L.profundidadeM / 2 },
          { x: L.larguraM / 2, z: zl - L.profundidadeM / 2 },
          { x: -L.larguraM / 2, z: zl - L.profundidadeM / 2 },
        ].map((q) => projetar(v, { x: q.x, y: c.corredor.alturaM, z: q.z }));
        const dLamp = `M ${lamp.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L ")} Z`;
        const ext = corte(c, zona.perto);
        const int = corte(c, zona.longe);
        const chaoA = projetar(v, {
          x: -L.larguraM * 1.6,
          y: 0,
          z: zl - L.profundidadeM,
        });
        const chaoB = projetar(v, {
          x: L.larguraM * 1.6,
          y: 0,
          z: zl - L.profundidadeM,
        });
        return (
          <g key={`zona-${i}`}>
            {ligada ? (
              <>
                {/* cone de luz da lampada ate o chao, e o povo embaixo dela */}
                <path
                  d={`M ${lamp[3].x} ${lamp[3].y} L ${lamp[2].x} ${lamp[2].y} L ${chaoB.x} ${chaoB.y} L ${chaoA.x} ${chaoA.y} Z`}
                  fill={PALETA.branco}
                  opacity={L.cone}
                />
                {elementos[i]}
                <path
                  d={dLamp}
                  fill={PALETA.branco}
                  stroke={PALETA.grafite}
                  strokeWidth={3}
                />
              </>
            ) : (
              <>
                {/* zona apagada: as paredes, o teto e o chao dela no escuro */}
                <path
                  d={`${dRet(ext)} ${dRet(int)}`}
                  fillRule="evenodd"
                  fill={PALETA.grafiteEscuro}
                />
                <path d={dLamp} fill={PALETA.grafite} />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** O contracampo: o corredor do outro lado, a porta fechada no fundo e as sombras de gente vindo pelos lados. */
export const FundoReacao: React.FC<{ cerco: CercoStoryboard; t: number }> = ({
  cerco: c,
  t,
}) => {
  const v = c.vista;
  const R = c.reacao;
  const Z = c.corredor.comprimentoM;
  const p0 = projetar(v, {
    x: -R.porta.larguraM / 2,
    y: R.porta.alturaM,
    z: Z,
  });
  const p1 = projetar(v, { x: R.porta.larguraM / 2, y: 0, z: Z });
  const S = R.sombras;
  const u = suave(clamp01((t - S.em) / Math.max(1e-3, S.segundos)));
  const sombras = Array.from({ length: S.quantas }, (_, i) => {
    const f = S.quantas > 1 ? i / (S.quantas - 1) - 0.5 : 0;
    const lado = f < 0 ? -1 : 1;
    const xPorta = f * R.porta.larguraM * 0.8;
    // cada sombra sai do pe da porta e vem pelo chao, abrindo para OS LADOS
    // (nunca pelo meio, onde fica a cabeca do Teo)
    const comp =
      S.comprimentoM * u * (0.8 + 0.4 * random(`${c.semente}-sombra-${i}`));
    const zFim = Math.max(c.corredor.pertoM + 0.9, Z - comp);
    const xLado = lado * (0.32 + 0.36 * Math.abs(f)) * c.corredor.larguraM;
    const xFim = lerp(xPorta, xLado, 1 - zFim / Z);
    const a = projetar(v, { x: xPorta - S.larguraM * 0.2, y: 0, z: Z });
    const b = projetar(v, { x: xPorta + S.larguraM * 0.2, y: 0, z: Z });
    const cB = projetar(v, { x: xFim + S.larguraM / 2, y: 0, z: zFim + 0.5 });
    const cA = projetar(v, { x: xFim - S.larguraM / 2, y: 0, z: zFim + 0.5 });
    // a ponta de perto: cabeca e chapeu (aba larga e copa), alongados no chao
    const cab = projetar(v, { x: xFim, y: 0, z: zFim + 0.15 });
    const aba = projetar(v, { x: xFim, y: 0, z: zFim - 0.15 });
    const copa = projetar(v, { x: xFim, y: 0, z: zFim - 0.4 });
    const rx = Math.abs(cB.x - cA.x) * 0.36;
    const cor = { fill: PALETA.grafiteEscuro, opacity: 0.85 };
    return (
      <g key={i}>
        <path
          d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${cB.x} ${cB.y} L ${cA.x} ${cA.y} Z`}
          {...cor}
        />
        <ellipse cx={cab.x} cy={cab.y} rx={rx} ry={rx * 0.7} {...cor} />
        <ellipse cx={aba.x} cy={aba.y} rx={rx * 1.55} ry={rx * 0.32} {...cor} />
        <ellipse
          cx={copa.x}
          cy={copa.y}
          rx={rx * 0.85}
          ry={rx * 0.55}
          {...cor}
        />
      </g>
    );
  });
  return (
    <g>
      <CorredorParado c={c} semPlaca />
      {/* o corredor de tras na penumbra, a porta clara la no fundo */}
      <rect
        x={-3000}
        y={-3000}
        width={7000}
        height={8000}
        fill={PALETA.grafiteEscuro}
        opacity={0.35}
      />
      <rect
        x={p0.x}
        y={p0.y}
        width={p1.x - p0.x}
        height={p1.y - p0.y}
        fill={PALETA.grafite}
        stroke={PALETA.grafiteEscuro}
        strokeWidth={4}
      />
      {/* a porta fechada: so uma fresta de luz embaixo */}
      <rect
        x={p0.x}
        y={p1.y - 4}
        width={p1.x - p0.x}
        height={4}
        fill={PALETA.papel}
      />
      {u > 0 ? sombras : null}
    </g>
  );
};

/** Close da mao apertando o lapis (palco, px). */
export const MaoApertaLapis: React.FC<{
  cerco: CercoStoryboard;
  t: number;
}> = ({ cerco: c, t }) => {
  const M = c.mao;
  const a = M.aperta;
  const w = suave(clamp01((t - a.em) / Math.max(1e-3, a.segundos)));
  const k = 1 - a.quanto * w;
  const fase = Math.floor(t * M.treme.porSegundo);
  const tx =
    (random(`${c.semente}-treme-x-${fase}`) - 0.5) * 2 * M.treme.px * w;
  const ty =
    (random(`${c.semente}-treme-y-${fase}`) - 0.5) * 2 * M.treme.px * w;
  const R = 110;
  // o lapis: entra pelo pe do punho (embaixo, a esquerda) e sai la em cima
  const inc = (M.lapis.inclinacaoGraus * Math.PI) / 180;
  const Lap =
    (LAPIS.grafite +
      LAPIS.madeira +
      Math.max(LAPIS.corpoMinimo, M.lapis.comprimento) +
      LAPIS.ponteira) *
    M.lapis.escala;
  const base = { x: -R * 0.5, y: R * 0.75 };
  const contorno = {
    stroke: PALETA.grafite,
    strokeWidth: 12,
    strokeLinejoin: "round" as const,
  };
  const B = M.borracha;
  // segurando um objeto: ele entra no punho (a parte de baixo some atras dos
  // dedos) e o polegar sobe e fecha POR CIMA dele (preso, nao apoiado)
  const sobePolegar = (segura: boolean) =>
    segura ? `translate(0 ${-R * 0.3})` : undefined;
  const punho = (objeto: React.ReactNode, comLapis = true, segura = false) => (
    <>
      {/* manga do moletom subindo do pe da tela */}
      <path
        d={`M -120 900 L -100 ${R * 0.6} L 100 ${R * 0.6} L 140 900 Z`}
        fill={PALETA.grafite}
      />
      {/* o lapis atravessa o punho na diagonal (sai entre o polegar e o
          indicador, ponta para cima e para a direita) */}
      {comLapis ? (
        <PontaLapis
          x={base.x + Lap * Math.sin(inc)}
          y={base.y - Lap * Math.cos(inc)}
          anguloGraus={180 + M.lapis.inclinacaoGraus}
          comprimento={M.lapis.comprimento}
          escala={M.lapis.escala}
          semPonta={M.lapis.semPonta ?? false}
        />
      ) : null}
      {objeto}
      {/* o punho fechado visto do lado do polegar (aperta: estreita na horizontal) */}
      <g transform={`scale(${k} ${2 - k})`}>
        <path
          d={`M ${-R} ${-R * 0.5} Q ${-R} ${-R * 0.95} ${-R * 0.5} ${-R * 0.95} L ${R * 0.55} ${-R * 0.95} Q ${R * 1.05} ${-R * 0.95} ${R * 1.05} ${-R * 0.4} L ${R * 1.0} ${R * 0.45} Q ${R} ${R * 0.85} ${R * 0.5} ${R * 0.85} L ${-R * 0.55} ${R * 0.85} Q ${-R} ${R * 0.85} ${-R} ${R * 0.4} Z`}
          fill={PALETA.branco}
          {...contorno}
        />
        {/* os dedos enrolados (dobras na horizontal, do lado direito) */}
        {[-0.3, 0.12, 0.5].map((f, i) => (
          <path
            key={i}
            d={`M ${R * 0.2} ${R * f} Q ${R * 0.6} ${R * (f - 0.06)} ${R * 1.0} ${R * f}`}
            fill="none"
            {...contorno}
            strokeWidth={9}
            strokeLinecap="round"
          />
        ))}
        {/* o polegar dobrado POR CIMA, apontando para o lapis */}
        <path
          transform={sobePolegar(segura)}
          d={`M ${-R * 0.98} ${-R * 0.05} Q ${-R * 0.9} ${-R * 0.62} ${-R * 0.3} ${-R * 0.72} L ${R * 0.2} ${-R * 0.78} Q ${R * 0.48} ${-R * 0.78} ${R * 0.46} ${-R * 0.5} Q ${R * 0.44} ${-R * 0.26} ${R * 0.14} ${-R * 0.26} L ${-R * 0.35} ${-R * 0.22} Q ${-R * 0.7} ${-R * 0.18} ${-R * 0.8} ${R * 0.12}`}
          fill={PALETA.branco}
          {...contorno}
          strokeWidth={10}
        />
        {/* a unha do polegar */}
        <path
          transform={sobePolegar(segura)}
          d={`M ${R * 0.22} ${-R * 0.7} Q ${R * 0.38} ${-R * 0.68} ${R * 0.38} ${-R * 0.52}`}
          fill="none"
          {...contorno}
          strokeWidth={7}
          strokeLinecap="round"
        />
      </g>
      {tracos}
    </>
  );
  const tracos = (
    <>
      {/* tracinhos de forca em volta do punho */}
      {w > 0.3
        ? [-1, 1].map((l) =>
            [0, 1, 2].map((j) => (
              <path
                key={`${l}-${j}`}
                d={`M ${l * (R * 1.3)} ${-R * 0.6 + j * R * 0.55} L ${l * (R * 1.3 + 50)} ${-R * 0.75 + j * R * 0.6}`}
                stroke={PALETA.grafiteEscuro}
                strokeWidth={10}
                strokeLinecap="round"
                opacity={suave((w - 0.3) / 0.3)}
              />
            )),
          )
        : null}
    </>
  );
  if (B) {
    // a borracha deitada saindo por cima do punho direito (espelhado)
    return (
      <g transform={`translate(${M.x + tx} ${M.y + ty}) scale(${M.escala})`}>
        {/* o toco deitado saindo por cima do punho esquerdo (deitado: nao vira "dedo") */}
        <g
          transform={`translate(${-B.afastamentoPx} 0) scale(${B.escalaPunho})`}
        >
          {punho(
            <PontaLapis
              x={
                (LAPIS.grafite +
                  LAPIS.madeira +
                  (Math.max(LAPIS.corpoMinimo, M.lapis.comprimento) +
                    LAPIS.ponteira) /
                    2) *
                  M.lapis.escala -
                R * 0.05
              }
              y={-R * 1.15}
              anguloGraus={-84}
              comprimento={M.lapis.comprimento}
              escala={M.lapis.escala}
              semPonta={M.lapis.semPonta ?? false}
            />,
            false,
            true,
          )}
        </g>
        {/* a borracha deitada saindo por cima do punho direito (espelhado) */}
        <g
          transform={`translate(${B.afastamentoPx} 0) scale(${-B.escalaPunho} ${B.escalaPunho})`}
        >
          {punho(
            <g
              transform={`translate(${R * 0.1} ${-R * 1.2}) rotate(-6) scale(${B.escala})`}
            >
              <Borracha tamanho={B.tamanho} />
            </g>,
            false,
            true,
          )}
          {/* a etiqueta "NAO USAR" pendurada por cima do punho (opcional) */}
          {B.etiqueta ? (
            <g
              transform={`translate(${R * 0.1} ${-R * 1.3}) rotate(-6) scale(${B.escala})`}
            >
              <Borracha
                tamanho={B.tamanho}
                etiqueta
                partes="etiqueta"
                escalaEtiqueta={0.75}
                rotMundoGraus={-6}
                espelhado
                balancoGraus={4 * Math.sin(t * 4)}
              />
            </g>
          ) : null}
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${M.x + tx} ${M.y + ty}) scale(${M.escala})`}>
      {punho(null)}
    </g>
  );
};
