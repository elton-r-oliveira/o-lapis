import React from "react";
import { random } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { dRetangulo, EstiloLinha, LinhaLapis } from "../traco/LinhaLapis";

// Muro baixo de obra fechando a calcada (ep. 2, cena 4): blocos de concreto
// empilhados (fileiras desencontradas, alguns faltando no topo), um cavalete
// listrado na frente e dois blocos soltos no chao. So grafite: mundo comum.
// Origem: `x` = borda esquerda, `baseY` = chao da frente do muro.

export type MuroObraStoryboard = {
  semente: string;
  x: number;
  largura: number;
  baseY: number;
  altura: number;
  traco: EstiloLinha;
};

const BLOCO = { largura: 104, altura: 52 };

export const MuroObra: React.FC<{ muro: MuroObraStoryboard }> = ({
  muro: m,
}) => {
  const linha = (d: string, chave: string, cor: string) => (
    <LinhaLapis
      key={chave}
      d={d}
      semente={`${m.semente}-${chave}`}
      estilo={m.traco}
      cor={cor}
    />
  );
  const fileiras = Math.round(m.altura / BLOCO.altura);
  const blocos: React.ReactNode[] = [];
  const contornos: React.ReactNode[] = [];
  for (let f = 0; f < fileiras; f++) {
    const y = m.baseY - (f + 1) * BLOCO.altura;
    const recuo = f % 2 ? -BLOCO.largura / 2 : 0;
    for (let c = 0; ; c++) {
      const x0 = m.x + recuo + c * BLOCO.largura;
      if (x0 >= m.x + m.largura) break;
      const xa = Math.max(m.x, x0);
      const xb = Math.min(m.x + m.largura, x0 + BLOCO.largura);
      // fileira de cima incompleta (obra parada)
      if (f === fileiras - 1 && random(`${m.semente}-falta-${c}`) < 0.35)
        continue;
      blocos.push(
        <rect
          key={`b${f}-${c}`}
          x={xa}
          y={y}
          width={xb - xa}
          height={BLOCO.altura}
          fill={PALETA.papelSombra}
        />,
      );
      contornos.push(
        linha(
          dRetangulo(xa, y, xb - xa, BLOCO.altura),
          `b${f}-${c}`,
          PALETA.grafite,
        ),
      );
      // furos do bloco
      if (xb - xa > BLOCO.largura * 0.8)
        contornos.push(
          <rect
            key={`f${f}-${c}`}
            x={xa + (xb - xa) * 0.2}
            y={y + BLOCO.altura * 0.3}
            width={(xb - xa) * 0.18}
            height={BLOCO.altura * 0.4}
            fill={PALETA.grafiteClaro}
          />,
          <rect
            key={`g${f}-${c}`}
            x={xa + (xb - xa) * 0.62}
            y={y + BLOCO.altura * 0.3}
            width={(xb - xa) * 0.18}
            height={BLOCO.altura * 0.4}
            fill={PALETA.grafiteClaro}
          />,
        );
    }
  }
  // cavalete listrado na frente do muro
  const cx = m.x + m.largura * 0.5;
  const tabua = { x: cx - 170, y: m.baseY - 250, w: 340, h: 60 };
  const listras: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const x = tabua.x + 10 + i * 60;
    listras.push(
      <path
        key={`l${i}`}
        d={`M ${x} ${tabua.y + tabua.h} L ${x + 30} ${tabua.y} L ${x + 60} ${tabua.y} L ${x + 30} ${tabua.y + tabua.h} Z`}
        fill={PALETA.grafiteEscuro}
      />,
    );
  }
  return (
    <g>
      {blocos}
      {contornos}
      {/* pes do cavalete */}
      {linha(
        `M ${tabua.x + 40} ${tabua.y} L ${tabua.x + 10} ${m.baseY + 20}`,
        "pe1",
        PALETA.grafiteEscuro,
      )}
      {linha(
        `M ${tabua.x + 300} ${tabua.y} L ${tabua.x + 330} ${m.baseY + 20}`,
        "pe2",
        PALETA.grafiteEscuro,
      )}
      <clipPath id={`${m.semente}-tabua`}>
        <rect x={tabua.x} y={tabua.y} width={tabua.w} height={tabua.h} />
      </clipPath>
      <rect
        x={tabua.x}
        y={tabua.y}
        width={tabua.w}
        height={tabua.h}
        fill={PALETA.papel}
      />
      <g clipPath={`url(#${m.semente}-tabua)`}>{listras}</g>
      {linha(
        dRetangulo(tabua.x, tabua.y, tabua.w, tabua.h),
        "tabua",
        PALETA.grafiteEscuro,
      )}
      {/* blocos soltos no chao, na frente */}
      {[{ x: m.x + m.largura - 60, y: m.baseY + 40 }].map((b, k) => (
        <g key={`s${k}`}>
          <rect
            x={b.x}
            y={b.y - BLOCO.altura}
            width={BLOCO.largura}
            height={BLOCO.altura}
            fill={PALETA.papelSombra}
          />
          {linha(
            dRetangulo(b.x, b.y - BLOCO.altura, BLOCO.largura, BLOCO.altura),
            `solto${k}`,
            PALETA.grafite,
          )}
        </g>
      ))}
    </g>
  );
};
