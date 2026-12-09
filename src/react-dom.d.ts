// Declaracao minima do react-dom (o pacote vem com o Remotion, sem @types):
// so o createPortal, usado pelo ClipeEpisodio para montar cada clipe numa
// sombra de DOM propria.
declare module "react-dom" {
  import type { ReactNode, ReactPortal } from "react";
  export function createPortal(children: ReactNode, container: Element | DocumentFragment): ReactPortal;
}
