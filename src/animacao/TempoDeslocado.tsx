import React, { useContext, useMemo } from "react";
import { Internals } from "remotion";

// Os filhos veem o tempo ATRASADO em `quadros` (useCurrentFrame = o de fora
// menos `quadros`), inclusive NEGATIVO: para desenhar dentro de uma cena o que
// a cena seguinte mostra, no tempo dela (ex.: o lado B do portal, que ainda
// esta no "passado" da cena B). Tudo continua funcao do quadro.
//
// Por que nao <Freeze frame={f - quadros}>: o Freeze troca o relogio do
// timeline, que o Remotion prende em >= 0 (o tempo negativo virava 0). Aqui so
// a origem da Sequence muda, entao o relogio de fora continua o de verdade.
// Usa `Internals.SequenceContext` (API interna do Remotion; versao fixa no
// package.json).

export const TempoDeslocado: React.FC<{
  quadros: number;
  children: React.ReactNode;
}> = ({ quadros, children }) => {
  const pai = useContext(Internals.SequenceContext);
  const valor = useMemo(
    () =>
      pai
        ? { ...pai, cumulatedFrom: pai.cumulatedFrom + quadros }
        : {
            playbackRate: 1,
            absoluteFrom: quadros,
            cumulatedFrom: quadros,
            cumulatedNegativeFrom: 0,
            relativeFrom: 0,
            parentFrom: 0,
            durationInFrames: Infinity,
            trimBefore: 0,
            id: "tempo-deslocado",
            width: null,
            height: null,
            premounting: false,
            postmounting: false,
            premountDisplay: null,
            postmountDisplay: null,
          },
    [pai, quadros],
  );
  return (
    <Internals.SequenceContext.Provider value={valor}>
      {children}
    </Internals.SequenceContext.Provider>
  );
};
