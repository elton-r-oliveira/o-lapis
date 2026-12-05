import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Beco sem saida (ep. 2, cena 5), na mesma vista de lado da rua: ao fundo,
// a parede comprida do beco INTEIRA de tijolos (fileiras desencontradas a
// lapis, alguns tijolos apagados); a direita, a parede que fecha o beco, vista
// em perspectiva (mais escura, `papelSombra`, fileiras fugindo para o ponto de
// fuga); chao `papelSombra` com juntas em perspectiva e um cano na parede.
// So grafite: mundo comum. Coordenadas do palco.

export type BecoStoryboard = {
  semente: string;
  /** Pe da parede do fundo (chao comeca aqui). */
  paredeBaseY: number;
  /** Topo dos tijolos desenhados (acima do quadro). */
  topoY: number;
  esquerda: number;
  /** x da parede que fecha o beco (a direita). */
  fundoX: number;
  /** Ate onde a parede do fundo e desenhada para a direita (px; passa da borda do quadro). */
  fundoProfundidadePx: number;
  /** Ponto de fuga (altura dos olhos, meio do quadro). */
  fuga: { x: number; y: number };
  tijolo: { larguraPx: number; alturaPx: number };
  /** Cano vertical na parede (x). */
  canoX?: number;
  traco: EstiloLinha;
  /** Traco mais leve dos tijolos (muitos). */
  tracoTijolo: EstiloLinha;
};

export const Beco: React.FC<{ beco: BecoStoryboard }> = ({ beco: b }) => {
  const linha = (d: string, chave: string, cor: string, leve = false) => (
    <LinhaLapis
      key={chave}
      d={d}
      semente={`${b.semente}-${chave}`}
      estilo={leve ? b.tracoTijolo : b.traco}
      cor={cor}
    />
  );
  const { fuga: F } = b;
  // projecao na parede do fundo do beco: um ponto (fundoX, y) visto mais perto
  const xFrente = b.fundoX + b.fundoProfundidadePx;
  const k = (xFrente - F.x) / (b.fundoX - F.x);
  const yNaFrente = (y: number) => F.y + (y - F.y) * k;
  const chaoFrenteY = yNaFrente(b.paredeBaseY);
  const baixo = chaoFrenteY + 1600;

  // ---- parede comprida: tijolos inteiros ----
  const W = b.tijolo.larguraPx;
  const H = b.tijolo.alturaPx;
  const tijolos: React.ReactNode[] = [];
  const fileiras = Math.ceil((b.paredeBaseY - b.topoY) / H);
  for (let f = 0; f < fileiras; f++) {
    const y = b.paredeBaseY - (f + 1) * H;
    tijolos.push(
      linha(
        `M ${b.esquerda} ${y} L ${b.fundoX} ${y}`,
        `fil-${f}`,
        PALETA.grafiteClaro,
        true,
      ),
    );
    const recuo = f % 2 ? W / 2 : 0;
    for (let x = b.esquerda + recuo; x < b.fundoX - 10; x += W) {
      // algumas juntas apagadas (desenho economico, a parede respira)
      if (random(`${b.semente}-j-${f}-${x}`) < 0.22) continue;
      tijolos.push(
        linha(
          `M ${x} ${y + 3} L ${x} ${y + H - 3}`,
          `j-${f}-${x}`,
          PALETA.grafiteClaro,
          true,
        ),
      );
    }
  }

  // ---- parede que fecha o beco, em perspectiva ----
  const fundo = `M ${b.fundoX} ${b.topoY - 400} L ${b.fundoX} ${b.paredeBaseY} L ${xFrente} ${chaoFrenteY} L ${xFrente} ${b.topoY - 400} Z`;
  const fundoTijolos: React.ReactNode[] = [];
  for (let f = 0; f < fileiras; f++) {
    const y = b.paredeBaseY - (f + 1) * H;
    fundoTijolos.push(
      linha(
        `M ${b.fundoX} ${y} L ${xFrente} ${yNaFrente(y)}`,
        `ff-${f}`,
        PALETA.grafite,
        true,
      ),
    );
  }
  // juntas verticais da parede do fundo, cada vez mais espacadas (perspectiva)
  [70, 170, 300, 470].forEach((dx, i) => {
    const x = b.fundoX + dx;
    const kk = (x - F.x) / (b.fundoX - F.x);
    for (let f = i % 2; f < fileiras; f += 2) {
      const y0 = b.paredeBaseY - (f + 1) * H;
      fundoTijolos.push(
        linha(
          `M ${x} ${F.y + (y0 - F.y) * kk} L ${x} ${F.y + (y0 + H - F.y) * kk}`,
          `fj-${i}-${f}`,
          PALETA.grafite,
          true,
        ),
      );
    }
  });

  // ---- chao: juntas fugindo para o ponto de fuga ----
  const juntasChao: React.ReactNode[] = [];
  for (let x = b.esquerda + 150, i = 0; x < b.fundoX; x += 300, i++) {
    const kk = (baixo - F.y) / (b.paredeBaseY - F.y);
    juntasChao.push(
      linha(
        `M ${x} ${b.paredeBaseY + 4} L ${F.x + (x - F.x) * kk} ${baixo}`,
        `chao-${i}`,
        PALETA.grafiteClaro,
      ),
    );
  }

  const canoX = b.canoX;
  return (
    <g>
      {/* chao */}
      <rect
        x={b.esquerda}
        y={b.paredeBaseY}
        width={xFrente - b.esquerda + 2000}
        height={baixo - b.paredeBaseY}
        fill={PALETA.papelSombra}
      />
      {juntasChao}
      {tijolos}
      {/* cano descendo a parede */}
      {canoX !== undefined ? (
        <g>
          <rect
            x={canoX - 14}
            y={b.topoY}
            width={28}
            height={b.paredeBaseY - 60 - b.topoY}
            fill={PALETA.papel}
          />
          {linha(
            dRetangulo(canoX - 14, b.topoY, 28, b.paredeBaseY - 60 - b.topoY),
            "cano",
            PALETA.grafite,
          )}
          {linha(
            `M ${canoX - 14} ${b.paredeBaseY - 60} L ${canoX + 30} ${b.paredeBaseY - 10}`,
            "cano-boca",
            PALETA.grafite,
          )}
          {[0.25, 0.6].map((u, i) =>
            linha(
              dRetangulo(
                canoX - 20,
                b.topoY + (b.paredeBaseY - b.topoY) * u,
                40,
                14,
              ),
              `cano-anel-${i}`,
              PALETA.grafite,
            ),
          )}
        </g>
      ) : null}
      {/* rodape da parede comprida */}
      {linha(
        `M ${b.esquerda} ${b.paredeBaseY} L ${b.fundoX} ${b.paredeBaseY}`,
        "rodape",
        PALETA.grafite,
      )}
      {/* parede do fundo, por cima do chao */}
      <path d={fundo} fill={PALETA.papelSombra} />
      {fundoTijolos}
      {linha(
        `M ${b.fundoX} ${b.topoY - 400} L ${b.fundoX} ${b.paredeBaseY}`,
        "quina",
        PALETA.grafite,
      )}
      {linha(
        `M ${b.fundoX} ${b.paredeBaseY} L ${xFrente} ${chaoFrenteY}`,
        "pe-fundo",
        PALETA.grafite,
      )}
    </g>
  );
};
