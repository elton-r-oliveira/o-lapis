import { createContext } from "react";

// Segundos, no video inteiro, em que a cena atual comeca.
// Usado pelos ciclos de espera (respiracao, balanco) para continuarem sem emenda
// atraves dos cortes. Gestos e tempos do storyboard continuam relativos a cena.
export const InicioCenaSegundos = createContext(0);
