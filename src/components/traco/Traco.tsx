import React from "react";
import { evolvePath } from "@remotion/paths";
import { Fita } from "./geometria";

// Um traco ja calculado (fita de espessura variavel) com pontas redondas.
// O calculo (amostra, ruido, pressao, progresso) fica em Desenho.tsx.
export const TracoFita: React.FC<{ fita: Fita; cor: string }> = ({
  fita,
  cor,
}) => {
  if (!fita) return null;
  return (
    <>
      <path d={fita.d} fill={cor} />
      <circle
        cx={fita.inicio.x}
        cy={fita.inicio.y}
        r={fita.inicio.r}
        fill={cor}
      />
      <circle cx={fita.fim.x} cy={fita.fim.y} r={fita.fim.r} fill={cor} />
    </>
  );
};

/**
 * Traco de espessura UNIFORME revelado com evolvePath (stroke-dasharray).
 * Mais barato; use para linhas finas e regulares (hachuras, guias).
 */
export const TracoUniforme: React.FC<{
  d: string;
  progresso: number;
  espessura: number;
  cor: string;
}> = ({ d, progresso, espessura, cor }) => {
  if (progresso <= 0) return null;
  const ev = evolvePath(Math.min(1, progresso), d);
  return (
    <path
      d={d}
      fill="none"
      stroke={cor}
      strokeWidth={espessura}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={ev.strokeDasharray}
      strokeDashoffset={ev.strokeDashoffset}
    />
  );
};
