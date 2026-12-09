import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { FONTE_MONO } from "../../estilo/fontes";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";
import { Borracha } from "../objetos/Borracha";

// O mural de experimentos (ep. 6, mudanca de historia): uma parede coberta de
// folhas presas com fita, setas e circulos a lapis, desenhos tecnicos de um
// lapis e de uma borracha, "fotos" de objetos apagados pela metade (corte
// limpo, sem nada do outro lado) e uma prancheta de testes riscados. No meio,
// a folha maior, batida a maquina, com o que alguem ja sabia.
// So grafite, papel e branco: mundo comum. Nada animado (o mural e parado).

export type FolhaMural = {
  x: number;
  y: number;
  largura: number;
  altura: number;
  anguloGraus: number;
  tipo: "lapis" | "borracha" | "fotoCaneca" | "fotoCubo" | "lista" | "prancheta";
};

export type MuralStoryboard = {
  semente: string;
  esquerda: number;
  direita: number;
  topoY: number;
  chaoY: number;
  fundoY: number;
  central: { x: number; y: number; largura: number; altura: number; linhas: string[]; fontePx: number };
  folhas: FolhaMural[];
  setas: { de: { x: number; y: number }; para: { x: number; y: number }; curva: number }[];
  /** Circulos a lapis em volta de pontos do mural. */
  circulos: { x: number; y: number; rx: number; ry: number }[];
  traco: EstiloLinha;
  tracoLeve: EstiloLinha;
};

const Fita: React.FC<{ x: number; y: number; angulo: number }> = ({ x, y, angulo }) => (
  <rect
    x={-26}
    y={-10}
    width={52}
    height={20}
    fill={PALETA.papelSombra}
    opacity={0.85}
    transform={`translate(${x} ${y}) rotate(${angulo})`}
  />
);

export const Mural: React.FC<{ mural: MuralStoryboard }> = ({ mural: m }) => {
  const linha = (d: string, chave: string, cor: string, leve = false) => (
    <LinhaLapis key={chave} d={d} semente={`${m.semente}-${chave}`} estilo={leve ? m.tracoLeve : m.traco} cor={cor} />
  );
  const w = m.direita - m.esquerda;
  const folha = (f: FolhaMural, i: number) => {
    const L = f.largura;
    const H = f.altura;
    const contorno = dRetangulo(-L / 2, -H / 2, L, H);
    let miolo: React.ReactNode = null;
    if (f.tipo === "lapis") {
      // desenho tecnico do lapis: corpo, madeira, ponta, cotas
      const c = L * 0.7;
      miolo = (
        <g>
          {linha(`M ${-c / 2} ${-14} L ${c / 3} ${-14} L ${c / 2} 0 L ${c / 3} 14 L ${-c / 2} 14 Z`, `f${i}-lapis`, PALETA.grafite)}
          {linha(`M ${c / 3} ${-14} L ${c / 3} 14 M ${-c / 2 + 16} ${-14} L ${-c / 2 + 16} 14`, `f${i}-lapis-l`, PALETA.grafite, true)}
          {linha(`M ${-c / 2} 40 L ${c / 2} 40 M ${-c / 2} 32 L ${-c / 2} 48 M ${c / 2} 32 L ${c / 2} 48`, `f${i}-cota`, PALETA.grafiteClaro, true)}
          {linha(`M ${-c / 2} ${-H / 2 + 26} L ${c / 4} ${-H / 2 + 26}`, `f${i}-tit`, PALETA.grafite, true)}
          {linha(`M ${-c / 2} ${H / 2 - 30} L ${c / 2} ${H / 2 - 30} M ${-c / 2} ${H / 2 - 18} L ${c / 6} ${H / 2 - 18}`, `f${i}-txt`, PALETA.grafiteClaro, true)}
        </g>
      );
    } else if (f.tipo === "borracha") {
      miolo = (
        <g>
          <g transform="scale(0.8)">
            <Borracha tamanho={100} />
          </g>
          {linha(`M ${-48} 36 L 48 36 M -48 28 L -48 44 M 48 28 L 48 44`, `f${i}-cota`, PALETA.grafiteClaro, true)}
          {linha(`M ${-L / 2 + 20} ${-H / 2 + 26} L ${L / 6} ${-H / 2 + 26}`, `f${i}-tit`, PALETA.grafite, true)}
          {linha(`M 64 -28 L 64 28 M 56 -28 L 72 -28 M 56 28 L 72 28`, `f${i}-cota2`, PALETA.grafiteClaro, true)}
        </g>
      );
    } else if (f.tipo === "fotoCaneca" || f.tipo === "fotoCubo") {
      // "foto": moldura escura, e um objeto cortado ao meio (a metade direita sumiu, corte limpo)
      const corte = (
        <clipPath id={`${m.semente}-corte-${i}`}>
          <rect x={-L / 2} y={-H / 2} width={L / 2 + 2} height={H} />
        </clipPath>
      );
      const obj =
        f.tipo === "fotoCaneca"
          ? `M -36 -40 L -32 34 L 32 34 L 36 -40 Z`
          : `M -40 -30 L -40 36 L 36 36 L 36 -30 Z M -40 -30 L -22 -48 L 54 -48 L 36 -30`;
      miolo = (
        <g>
          <rect x={-L / 2 + 10} y={-H / 2 + 10} width={L - 20} height={H - 34} fill={PALETA.grafiteClaro} />
          <defs>{corte}</defs>
          <g clipPath={`url(#${m.semente}-corte-${i})`}>
            <path d={obj} fill={PALETA.papel} />
            {linha(obj, `f${i}-obj`, PALETA.grafiteEscuro)}
          </g>
          {linha(`M 2 ${-H / 2 + 14} L 2 ${H / 2 - 30}`, `f${i}-meio`, PALETA.grafiteEscuro, true)}
        </g>
      );
    } else if (f.tipo === "lista" || f.tipo === "prancheta") {
      const n = Math.max(3, Math.floor((H - 50) / 30));
      miolo = (
        <g>
          {Array.from({ length: n }, (_, k) => {
            const y = -H / 2 + 36 + k * 30;
            const fim = L / 2 - 18 - random(`${m.semente}-l-${i}-${k}`) * L * 0.35;
            return (
              <g key={k}>
                {linha(`M ${-L / 2 + 18} ${y} L ${fim} ${y}`, `f${i}-l${k}`, PALETA.grafiteClaro, true)}
                {/* testes riscados */}
                {k % 2 === 1
                  ? linha(`M ${-L / 2 + 12} ${y + 4} L ${fim + 8} ${y - 6}`, `f${i}-r${k}`, PALETA.grafite, true)
                  : null}
              </g>
            );
          })}
        </g>
      );
    }
    const fundo = f.tipo === "prancheta" ? PALETA.branco : PALETA.branco;
    return (
      <g key={`folha-${i}`} transform={`translate(${f.x} ${f.y}) rotate(${f.anguloGraus})`}>
        {f.tipo === "prancheta" ? (
          <>
            <rect x={-L / 2 - 16} y={-H / 2 - 26} width={L + 32} height={H + 42} fill={PALETA.grafite} />
            <rect x={-34} y={-H / 2 - 36} width={68} height={24} fill={PALETA.grafiteEscuro} />
          </>
        ) : null}
        <path d={contorno} fill={fundo} />
        {linha(contorno, `f${i}`, PALETA.grafite, true)}
        {miolo}
        {f.tipo === "prancheta" ? null : (
          <>
            <Fita x={-L / 2 + 8} y={-H / 2 + 4} angulo={-35} />
            <Fita x={L / 2 - 8} y={-H / 2 + 4} angulo={35} />
          </>
        )}
      </g>
    );
  };
  const C = m.central;
  const ctorno = dRetangulo(C.x - C.largura / 2, C.y - C.altura / 2, C.largura, C.altura);
  return (
    <g>
      {/* parede e chao */}
      <rect x={m.esquerda} y={m.topoY} width={w} height={m.chaoY - m.topoY} fill={PALETA.papel} />
      <rect x={m.esquerda} y={m.chaoY} width={w} height={m.fundoY - m.chaoY} fill={PALETA.papelSombra} />
      {linha(`M ${m.esquerda} ${m.chaoY} L ${m.direita} ${m.chaoY}`, "rodape", PALETA.grafite)}
      {linha(`M ${m.esquerda} ${m.chaoY + 180} L ${m.direita} ${m.chaoY + 180}`, "chao-1", PALETA.grafiteClaro, true)}
      {m.folhas.map(folha)}
      {/* setas e circulos a lapis por cima das folhas */}
      {m.setas.map((s, i) => {
        const mx = (s.de.x + s.para.x) / 2;
        const my = (s.de.y + s.para.y) / 2 - s.curva;
        const ang = Math.atan2(s.para.y - my, s.para.x - mx);
        const a1 = ang + Math.PI * 0.85;
        const a2 = ang - Math.PI * 0.85;
        const p = s.para;
        return (
          <g key={`seta-${i}`}>
            {linha(`M ${s.de.x} ${s.de.y} Q ${mx} ${my} ${p.x} ${p.y}`, `seta-${i}`, PALETA.grafite)}
            {linha(
              `M ${p.x + 30 * Math.cos(a1)} ${p.y + 30 * Math.sin(a1)} L ${p.x} ${p.y} L ${p.x + 30 * Math.cos(a2)} ${p.y + 30 * Math.sin(a2)}`,
              `ponta-${i}`,
              PALETA.grafite,
            )}
          </g>
        );
      })}
      {m.circulos.map((c, i) =>
        linha(
          `M ${c.x + c.rx} ${c.y} A ${c.rx} ${c.ry} 0 1 1 ${c.x + c.rx * 0.96} ${c.y - c.ry * 0.25}`,
          `circ-${i}`,
          PALETA.grafite,
        ),
      )}
      {/* a folha central, batida a maquina */}
      <path d={ctorno} fill={PALETA.branco} />
      {linha(ctorno, "central", PALETA.grafite)}
      <Fita x={C.x - C.largura / 2 + 10} y={C.y - C.altura / 2 + 6} angulo={-30} />
      <Fita x={C.x + C.largura / 2 - 10} y={C.y - C.altura / 2 + 6} angulo={30} />
      <Fita x={C.x - C.largura / 2 + 10} y={C.y + C.altura / 2 - 6} angulo={30} />
      <Fita x={C.x + C.largura / 2 - 10} y={C.y + C.altura / 2 - 6} angulo={-30} />
      <g fontFamily={FONTE_MONO.familia} fontWeight={FONTE_MONO.peso} fontSize={C.fontePx} fill={PALETA.grafiteEscuro}>
        {C.linhas.map((l, i) => (
          <text
            key={i}
            x={C.x - C.largura / 2 + 34}
            y={C.y - C.altura / 2 + 70 + i * C.fontePx * 1.35}
          >
            {l}
          </text>
        ))}
      </g>
      {linha(
        `M ${C.x - C.largura / 2 + 34} ${C.y - C.altura / 2 + 82 + (C.linhas.length - 1) * C.fontePx * 1.35} L ${C.x + C.largura / 2 - 60} ${C.y - C.altura / 2 + 80 + (C.linhas.length - 1) * C.fontePx * 1.35}`,
        "sublinha",
        PALETA.grafite,
      )}
    </g>
  );
};
