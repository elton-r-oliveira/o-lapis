import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { Porta, PortaStoryboard } from "./Porta";

// Laboratorio (ep. 4, cena 4): o mundo real de volta, visto de lado como a rua
// e o beco. Parede (papel) com uma faixa de azulejo a meia altura, chao
// `papelSombra`; na ponta esquerda a COLUNA de onde o Teo sai (ele e recortado
// pela face direita dela); bancadas compridas com vidraria e um microscopio,
// um quadro branco com contas rabiscadas (ilegiveis de proposito), armarios
// altos, luminarias penduradas e, na direita, a porta para a sala do vidro.
// So grafite: mundo comum, nada treme. Coordenadas do palco; a cena pode ser
// mais larga que o quadro (a camera anda para a direita).

/** Objeto em cima de uma bancada; `x` = centro, contado da borda esquerda da bancada. */
export type ItemBancada = {
  tipo: "frasco" | "bequer" | "tubos" | "microscopio" | "balao";
  x: number;
  /** Tamanho relativo (padrao 1). */
  escala?: number;
  /** Nivel do liquido (0-1, padrao 0.45). Sem efeito no microscopio. */
  nivel?: number;
  /** Espelha na horizontal (microscopio olhando para a esquerda). */
  espelhar?: boolean;
};

export type BancadaLab = {
  /** Borda esquerda e largura (px). */
  x: number;
  largura: number;
  /** Altura do tampo acima do chao (px). */
  altura: number;
  /** Largura de cada porta do gabinete (px; padrao 160). */
  portaPx?: number;
  itens: ItemBancada[];
};

export type QuadroLab = {
  x: number;
  y: number;
  largura: number;
  altura: number;
  /** Linhas de "contas" rabiscadas (padrao 4). */
  linhas?: number;
};

export type ArmarioLab = {
  x: number;
  largura: number;
  altura: number;
};

export type LuminariaLab = {
  x: number;
  /** y da cupula (o fio desce do topo da parede ate aqui). */
  y: number;
  largura: number;
};

export type LaboratorioStoryboard = {
  semente: string;
  /** Pe da parede = linha do chao (y). */
  chaoY: number;
  /** Topo desenhado da parede (acima do quadro). */
  topoY: number;
  /** Ate onde o chao vai para baixo (px abaixo do chaoY). */
  chaoProfundidadePx: number;
  esquerda: number;
  direita: number;
  /** Faixa (barrado) na parede: altura acima do chao e espessura (px). Ausente = sem faixa. */
  faixa?: { alturaPx: number; espessuraPx: number };
  /** Coluna/parede da esquerda: `faceX` = face direita (o Teo sai dela). */
  coluna: { faceX: number; largura: number };
  bancadas: BancadaLab[];
  quadros: QuadroLab[];
  armarios: ArmarioLab[];
  luminarias: LuminariaLab[];
  /** Porta da direita (para a sala do vidro); mesmo componente da porta da rua. */
  porta?: PortaStoryboard;
  traco: EstiloLinha;
  /** Traco leve (rabiscos do quadro, juntas, detalhes). */
  tracoLeve: EstiloLinha;
};

/** Coordenadas uteis para a cena (recorte do Teo, porta, chao). */
export const coordenadasLaboratorio = (l: LaboratorioStoryboard) => ({
  /** Face da coluna de saida: do Teo, so aparece o que esta a direita deste x. */
  faceSaidaX: l.coluna.faceX,
  chaoY: l.chaoY,
  porta: l.porta
    ? {
        x: l.porta.x,
        esquerda: l.porta.x - l.porta.largura / 2,
        direita: l.porta.x + l.porta.largura / 2,
        topoY: l.porta.baseY - l.porta.altura,
        baseY: l.porta.baseY,
      }
    : null,
  /** y do tampo de cada bancada (na ordem da lista). */
  tampos: l.bancadas.map((b) => ({ x: b.x, largura: b.largura, y: l.chaoY - b.altura })),
});

type Linha = (d: string, chave: string, cor: string, leve?: boolean) => React.ReactNode;

// ---------- vidraria e microscopio (origem: centro da base, no tampo) ----------

const Item: React.FC<{ item: ItemBancada; x: number; y: number; linha: Linha; chave: string }> = ({
  item,
  x,
  y,
  linha,
  chave,
}) => {
  const k = item.escala ?? 1;
  const nivel = item.nivel ?? 0.45;
  const c = (sub: string) => `${chave}-${sub}`;
  const tr = `translate(${x} ${y}) scale(${item.espelhar ? -k : k} ${k})`;
  if (item.tipo === "frasco") {
    // erlenmeyer: gargalo estreito, corpo em cone
    const bw = 62; // meia base
    const nw = 14; // meio gargalo
    const hb = 96; // corpo
    const hn = 44; // gargalo
    const contorno = `M ${-nw} ${-hb - hn} L ${-nw} ${-hb} L ${-bw} 0 L ${bw} 0 L ${nw} ${-hb} L ${nw} ${-hb - hn}`;
    const hl = hb * nivel;
    const wl = bw - (bw - nw) * nivel;
    return (
      <g transform={tr}>
        <path d={`${contorno} Z`} fill={PALETA.branco} />
        <path d={`M ${-bw} 0 L ${bw} 0 L ${wl} ${-hl} L ${-wl} ${-hl} Z`} fill={PALETA.grafiteClaro} />
        {linha(contorno, c("vidro"), PALETA.grafite)}
        {linha(`M ${-nw - 6} ${-hb - hn} L ${nw + 6} ${-hb - hn}`, c("boca"), PALETA.grafite)}
      </g>
    );
  }
  if (item.tipo === "balao") {
    // balao de fundo redondo num suporte de tres pernas
    const r = 46;
    const hn = 56;
    const cy = -r - 22;
    const contorno = `M -11 ${cy - r - hn + 6} L -11 ${cy - r + 6} A ${r} ${r} 0 1 0 11 ${cy - r + 6} L 11 ${cy - r - hn + 6}`;
    const yl = cy + r - 2 * r * nivel;
    const meia = Math.sqrt(Math.max(0, r * r - (yl - cy) * (yl - cy)));
    return (
      <g transform={tr}>
        <circle cx={0} cy={cy} r={r} fill={PALETA.branco} />
        <rect x={-11} y={cy - r - hn + 6} width={22} height={hn} fill={PALETA.branco} />
        <path
          d={`M ${-meia} ${yl} A ${r} ${r} 0 ${nivel > 0.5 ? 1 : 0} 0 ${meia} ${yl} Z`}
          fill={PALETA.grafiteClaro}
        />
        {linha(contorno, c("vidro"), PALETA.grafite)}
        {linha(`M -40 0 L -24 ${cy + r * 0.7}`, c("perna-e"), PALETA.grafite)}
        {linha(`M 40 0 L 24 ${cy + r * 0.7}`, c("perna-d"), PALETA.grafite)}
      </g>
    );
  }
  if (item.tipo === "bequer") {
    const w = 40;
    const h = 92;
    const contorno = `M ${-w - 6} ${-h} L ${-w} ${-h + 8} L ${-w} 0 L ${w} 0 L ${w} ${-h}`;
    return (
      <g transform={tr}>
        <rect x={-w} y={-h} width={w * 2} height={h} fill={PALETA.branco} />
        <rect x={-w} y={-h * nivel} width={w * 2} height={h * nivel} fill={PALETA.grafiteClaro} />
        {linha(contorno, c("vidro"), PALETA.grafite)}
        {[0.3, 0.55, 0.8].map((f, i) =>
          linha(`M ${w - 4} ${-h * f} L ${w - 18} ${-h * f}`, c(`marca-${i}`), PALETA.grafite, true),
        )}
      </g>
    );
  }
  if (item.tipo === "tubos") {
    // suporte com quatro tubos de ensaio, cada um num nivel
    const tubos = [-54, -18, 18, 54];
    return (
      <g transform={tr}>
        {tubos.map((tx, i) => {
          const h = 120;
          const top = -h - 10;
          const nv = 0.25 + 0.5 * random(`${chave}-tubo-${i}`);
          const d = `M ${tx - 11} ${top} L ${tx - 11} ${-22} A 11 11 0 0 0 ${tx + 11} ${-22} L ${tx + 11} ${top}`;
          return (
            <g key={i}>
              <path d={`${d} Z`} fill={PALETA.branco} />
              <path
                d={`M ${tx - 11} ${-22 - (h - 22) * nv} L ${tx - 11} ${-22} A 11 11 0 0 0 ${tx + 11} ${-22} L ${tx + 11} ${-22 - (h - 22) * nv} Z`}
                fill={PALETA.grafiteClaro}
              />
              {linha(d, c(`tubo-${i}`), PALETA.grafite)}
            </g>
          );
        })}
        <rect x={-80} y={-70} width={160} height={20} fill={PALETA.grafite} />
        {linha(`M -72 -50 L -72 0`, c("pe-e"), PALETA.grafite)}
        {linha(`M 72 -50 L 72 0`, c("pe-d"), PALETA.grafite)}
      </g>
    );
  }
  // microscopio: base, braco curvo, platina e tubo inclinado com a ocular
  const corpo = `M -60 0 L 60 0 L 60 -22 L 18 -22 L 18 -60 C 30 -110 30 -150 -6 -196 L -30 -178 C -4 -146 -6 -110 -26 -70 L -26 -22 L -60 -22 Z`;
  const tubo = `M -26 -150 L 34 -238 L 58 -222 L 0 -134 Z`;
  return (
    <g transform={tr}>
      <path d={corpo} fill={PALETA.grafite} />
      <path d={tubo} fill={PALETA.grafiteEscuro} />
      <rect x={-56} y={-96} width={86} height={12} fill={PALETA.grafiteEscuro} />
      <path d="M 26 -244 L 50 -264 L 74 -246 L 52 -228 Z" fill={PALETA.grafiteEscuro} />
      {linha(corpo, c("corpo"), PALETA.grafiteEscuro)}
      {linha(`M 4 -122 L -8 -100`, c("objetiva"), PALETA.grafiteEscuro)}
    </g>
  );
};

// ---------- rabiscos do quadro (contas ilegiveis) ----------

/** Um "termo" rabiscado: laco de onda (um traco, um M so). */
const dRabisco = (x: number, y: number, w: number, h: number, s: string) => {
  const n = Math.max(2, Math.round(w / 18));
  let d = `M ${x} ${y}`;
  for (let i = 0; i < n; i++) {
    const x1 = x + (w * (i + 0.5)) / n;
    const x2 = x + (w * (i + 1)) / n;
    const a = h * (0.55 + 0.6 * random(`${s}-${i}`));
    d += ` Q ${x1} ${y - a * (i % 2 ? -0.35 : 1)} ${x2} ${y + (random(`${s}-y${i}`) - 0.5) * 4}`;
  }
  return d;
};

const Quadro: React.FC<{ q: QuadroLab; linha: Linha; chave: string }> = ({ q, linha, chave }) => {
  const nl = q.linhas ?? 4;
  const m = 40;
  const passo = (q.altura - m * 2) / nl;
  const tracos: React.ReactNode[] = [];
  // grafico no canto de baixo (as linhas que chegam nele param antes)
  const gx = q.x + q.largura * 0.62;
  const gy = q.y + q.altura - m;
  const gw = q.largura * 0.32;
  const gh = passo * 1.6;
  for (let li = 0; li < nl; li++) {
    const y = q.y + m + passo * (li + 0.6);
    let x = q.x + m + (li % 2 ? 30 : 0);
    const fim = y > gy - gh - 16 ? gx - 30 : q.x + q.largura * 0.92 - m;
    let t = 0;
    while (x < fim - 40) {
      const s = `${chave}-${li}-${t}`;
      const w = Math.min(fim - x, 40 + 90 * random(s));
      tracos.push(linha(dRabisco(x, y, w, 18, s), `rab-${li}-${t}`, PALETA.grafite, true));
      x += w + 18;
      // entre termos: "=" ou "+" (dois tracos curtos)
      if (x < fim - 60) {
        const sinal = random(`${s}-op`);
        if (sinal < 0.45) {
          tracos.push(linha(`M ${x} ${y - 6} L ${x + 22} ${y - 6}`, `eq1-${li}-${t}`, PALETA.grafite, true));
          tracos.push(linha(`M ${x} ${y + 4} L ${x + 22} ${y + 4}`, `eq2-${li}-${t}`, PALETA.grafite, true));
        } else {
          tracos.push(linha(`M ${x} ${y - 1} L ${x + 22} ${y - 1}`, `mais1-${li}-${t}`, PALETA.grafite, true));
          tracos.push(linha(`M ${x + 11} ${y - 12} L ${x + 11} ${y + 10}`, `mais2-${li}-${t}`, PALETA.grafite, true));
        }
        x += 40;
      }
      t++;
    }
  }
  // o grafico: eixos (um traco) e a curva (outro)
  tracos.push(linha(`M ${gx} ${gy - gh} L ${gx} ${gy} L ${gx + gw} ${gy}`, "eixos", PALETA.grafite, true));
  tracos.push(
    linha(
      `M ${gx + 8} ${gy - 12} C ${gx + gw * 0.35} ${gy - 10} ${gx + gw * 0.5} ${gy - gh * 0.95} ${gx + gw * 0.92} ${gy - gh * 0.8}`,
      "curva",
      PALETA.grafite,
      true,
    ),
  );
  // a resposta sublinhada duas vezes e circulada
  const ry = q.y + m + passo * (nl - 0.4);
  const rx = q.x + m + 20;
  tracos.push(
    linha(
      `M ${rx + 150} ${ry - 26} C ${rx + 230} ${ry - 30} ${rx + 240} ${ry + 18} ${rx + 120} ${ry + 20} C ${rx - 10} ${ry + 22} ${rx - 30} ${ry - 30} ${rx + 160} ${ry - 32}`,
      "circulo",
      PALETA.grafiteEscuro,
    ),
  );
  return (
    <g>
      <rect x={q.x} y={q.y} width={q.largura} height={q.altura} fill={PALETA.branco} />
      {tracos}
      {linha(dRetangulo(q.x, q.y, q.largura, q.altura), "moldura", PALETA.grafite)}
      {/* aparador de pincel embaixo */}
      <rect x={q.x + q.largura * 0.1} y={q.y + q.altura} width={q.largura * 0.8} height={14} fill={PALETA.grafite} />
      <rect x={q.x + q.largura * 0.2} y={q.y + q.altura - 10} width={44} height={10} rx={4} fill={PALETA.grafiteEscuro} />
    </g>
  );
};

// ---------- pecas grandes ----------

export const Bancada: React.FC<{
  bancada: BancadaLab;
  chaoY: number;
  linha: Linha;
  chave: string;
}> = ({ bancada: b, chaoY, linha, chave }) => {
  const yT = chaoY - b.altura;
  const tampo = 20;
  const recuo = 24; // rodape recuado do gabinete
  const portaPx = b.portaPx ?? 160;
  const nPortas = Math.max(1, Math.round(b.largura / portaPx));
  const wp = b.largura / nPortas;
  const corpoY = yT + tampo;
  const corpoH = chaoY - recuo - corpoY;
  return (
    <g>
      {b.itens.map((it, i) => (
        <Item key={i} item={it} x={b.x + it.x} y={yT} linha={linha} chave={`${chave}-it${i}`} />
      ))}
      <rect x={b.x + 10} y={chaoY - recuo} width={b.largura - 20} height={recuo} fill={PALETA.grafite} />
      <rect x={b.x} y={corpoY} width={b.largura} height={corpoH} fill={PALETA.papelSombra} />
      {linha(dRetangulo(b.x, corpoY, b.largura, corpoH), `${chave}-corpo`, PALETA.grafite)}
      {Array.from({ length: nPortas - 1 }, (_, i) =>
        linha(
          `M ${b.x + wp * (i + 1)} ${corpoY + 6} L ${b.x + wp * (i + 1)} ${chaoY - recuo - 4}`,
          `${chave}-div-${i}`,
          PALETA.grafite,
        ),
      )}
      {Array.from({ length: nPortas }, (_, i) => {
        // puxadores perto da divisao (portas em pares)
        const px = b.x + wp * i + (i % 2 ? 22 : wp - 22);
        return linha(`M ${px} ${corpoY + 30} L ${px} ${corpoY + 78}`, `${chave}-pux-${i}`, PALETA.grafiteEscuro);
      })}
      <rect x={b.x - 14} y={yT} width={b.largura + 28} height={tampo} fill={PALETA.grafiteEscuro} />
    </g>
  );
};

const Armario: React.FC<{ a: ArmarioLab; chaoY: number; linha: Linha; chave: string }> = ({
  a,
  chaoY,
  linha,
  chave,
}) => {
  const y0 = chaoY - a.altura;
  const meio = y0 + a.altura * 0.55;
  const xm = a.x + a.largura / 2;
  const prateleiras = [0.25, 0.42].map((f) => y0 + a.altura * f);
  const vidros: React.ReactNode[] = [];
  // silhuetas de frascos nas prateleiras (chapadas, sem detalhe)
  [y0 + a.altura * 0.25, y0 + a.altura * 0.42, meio - 12].forEach((py, i) => {
    for (let j = 0; j < 3; j++) {
      const s = `${chave}-garrafa-${i}-${j}`;
      const gx = a.x + 30 + (a.largura - 60) * ((j + 0.3 + 0.4 * random(s)) / 3);
      const gh = 40 + 36 * random(`${s}-h`);
      vidros.push(
        <rect key={s} x={gx - 12} y={py - gh} width={24} height={gh} rx={5} fill={PALETA.grafiteClaro} />,
      );
    }
  });
  return (
    <g>
      <rect x={a.x} y={y0} width={a.largura} height={a.altura} fill={PALETA.papelSombra} />
      <rect x={a.x + 16} y={y0 + 16} width={a.largura - 32} height={meio - y0 - 24} fill={PALETA.branco} />
      {vidros}
      {prateleiras.map((py, i) =>
        linha(`M ${a.x + 16} ${py} L ${a.x + a.largura - 16} ${py}`, `${chave}-prat-${i}`, PALETA.grafite, true),
      )}
      {linha(dRetangulo(a.x, y0, a.largura, a.altura), `${chave}-caixa`, PALETA.grafite)}
      {linha(`M ${xm} ${y0 + 8} L ${xm} ${chaoY - 8}`, `${chave}-meio`, PALETA.grafite)}
      {linha(`M ${a.x + 8} ${meio} L ${a.x + a.largura - 8} ${meio}`, `${chave}-cintura`, PALETA.grafite)}
      {linha(`M ${xm - 18} ${meio + 40} L ${xm - 18} ${meio + 100}`, `${chave}-pux-e`, PALETA.grafiteEscuro)}
      {linha(`M ${xm + 18} ${meio + 40} L ${xm + 18} ${meio + 100}`, `${chave}-pux-d`, PALETA.grafiteEscuro)}
    </g>
  );
};

const Luminaria: React.FC<{ l: LuminariaLab; topoY: number; linha: Linha; chave: string }> = ({
  l,
  topoY,
  linha,
  chave,
}) => {
  const w = l.largura / 2;
  const h = l.largura * 0.38;
  const cupula = `M ${l.x - 16} ${l.y} L ${l.x + 16} ${l.y} L ${l.x + w} ${l.y + h} L ${l.x - w} ${l.y + h} Z`;
  return (
    <g>
      {linha(`M ${l.x} ${topoY} L ${l.x} ${l.y}`, `${chave}-fio`, PALETA.grafite, true)}
      <path d={`M ${l.x - w * 0.42} ${l.y + h} A ${w * 0.42} ${w * 0.32} 0 0 0 ${l.x + w * 0.42} ${l.y + h} Z`} fill={PALETA.branco} />
      {linha(`M ${l.x - w * 0.42} ${l.y + h} A ${w * 0.42} ${w * 0.32} 0 0 0 ${l.x + w * 0.42} ${l.y + h}`, `${chave}-lampada`, PALETA.grafite, true)}
      <path d={cupula} fill={PALETA.grafite} />
      {linha(cupula, `${chave}-cupula`, PALETA.grafiteEscuro)}
    </g>
  );
};

export const Laboratorio: React.FC<{ lab: LaboratorioStoryboard }> = ({ lab: l }) => {
  const linha: Linha = (d, chave, cor, leve = false) => (
    <LinhaLapis
      key={chave}
      d={d}
      semente={`${l.semente}-${chave}`}
      estilo={leve ? l.tracoLeve : l.traco}
      cor={cor}
    />
  );
  const fundo = l.chaoY + l.chaoProfundidadePx;
  const w = l.direita - l.esquerda;
  const fx = l.faixa;
  const fy = fx ? l.chaoY - fx.alturaPx : 0;
  const colE = l.coluna.faceX - l.coluna.largura;
  return (
    <g>
      {/* chao */}
      <rect x={l.esquerda} y={l.chaoY} width={w} height={fundo - l.chaoY} fill={PALETA.papelSombra} />
      {[0.12, 0.42].map((f, i) => {
        const y = l.chaoY + l.chaoProfundidadePx * f;
        return linha(`M ${l.esquerda} ${y} L ${l.direita} ${y}`, `chao-${i}`, PALETA.grafiteClaro, true);
      })}
      {/* barrado na parede: duas linhas paralelas */}
      {fx ? linha(`M ${l.esquerda} ${fy} L ${l.direita} ${fy}`, "faixa-1", PALETA.grafiteClaro) : null}
      {fx
        ? linha(`M ${l.esquerda} ${fy + fx.espessuraPx} L ${l.direita} ${fy + fx.espessuraPx}`, "faixa-2", PALETA.grafiteClaro, true)
        : null}
      {linha(`M ${l.esquerda} ${l.chaoY} L ${l.direita} ${l.chaoY}`, "rodape", PALETA.grafite)}
      {l.quadros.map((q, i) => (
        <Quadro key={`q${i}`} q={q} linha={linha} chave={`quadro-${i}`} />
      ))}
      {l.armarios.map((a, i) => (
        <Armario key={`a${i}`} a={a} chaoY={l.chaoY} linha={linha} chave={`armario-${i}`} />
      ))}
      {l.porta ? <Porta porta={l.porta} /> : null}
      {l.bancadas.map((b, i) => (
        <Bancada key={`b${i}`} bancada={b} chaoY={l.chaoY} linha={linha} chave={`bancada-${i}`} />
      ))}
      {l.luminarias.map((lu, i) => (
        <Luminaria key={`l${i}`} l={lu} topoY={l.topoY} linha={linha} chave={`lum-${i}`} />
      ))}
      {/* coluna da esquerda (o Teo sai pela face direita dela) */}
      <rect x={colE} y={l.topoY} width={l.coluna.largura} height={fundo - l.topoY} fill={PALETA.papelSombra} />
      {/* ela vem para a frente ate a borda de baixo: o Teo pisa em qualquer fundura do chao */}
      {linha(`M ${l.coluna.faceX} ${l.topoY} L ${l.coluna.faceX} ${fundo}`, "coluna-face", PALETA.grafite)}
      {linha(`M ${l.coluna.faceX - 34} ${l.topoY} L ${l.coluna.faceX - 34} ${fundo}`, "coluna-quina", PALETA.grafiteClaro, true)}
    </g>
  );
};
