import { CABELO_PADRAO, TesteBonecoProps } from "./TesteBoneco";

// Teste do cabelo (usa o componente TesteBoneco com outros dados).
// Sequencia: parado (cabelo imovel) -> vira a cabeca (cabelo atrasa e balanca)
// -> volta -> susto -> quique de trote -> parado de novo.
// Idle zerado de proposito: sem movimento da cabeca, o cabelo nao mexe.
export const TESTE_CABELO_PADRAO: TesteBonecoProps = {
  camera: {
    de: { x: 540, y: 830, zoom: 1.4 },
    para: { x: 540, y: 810, zoom: 1.45 },
    deriva: { amplitudePx: 3, grausMax: 0.15, cicloSegundos: 6 },
  },
  boneco: {
    semente: "fulano",
    x: 540,
    y: 1560,
    escala: 1.55,
    acompanhamentoSegundos: 0.07,
    cabelo: CABELO_PADRAO,
    idle: {
      respiracao: { amplitudePx: 0, cicloSegundos: 3.6 },
      balanco: { graus: 0, cicloSegundos: 4 },
    },
    deformacao: { limite: 0.12, frequencia: 2.2, amortecimento: 5 },
    poses: [
      { em: 0, pose: "neutro" },
      {
        em: 1.5,
        pose: "desenhando",
        antecipacao: 0.1,
        antecipacaoSegundos: 0.12,
      },
      { em: 3.0, pose: "neutro" },
      {
        em: 4.2,
        pose: "assustado",
        antecipacao: 0.15,
        antecipacaoSegundos: 0.15,
      },
      { em: 5.8, pose: "neutro" },
    ],
    sustos: [{ em: 4.2, intensidade: 1 }],
    quiques: [{ inicio: 6.4, fim: 9.0, cicloSegundos: 0.32, amplitudePx: 26 }],
    rosto: {
      trocaSegundos: 0.12,
      piscar: {},
      expressoes: [
        { em: 0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        {
          em: 1.4,
          olhos: "semicerrado",
          sobrancelhas: "franzidas",
          boca: "fechada",
        },
        { em: 2.9, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
        {
          em: 4.05,
          olhos: "arregalado",
          sobrancelhas: "levantadas",
          boca: "aberta",
        },
        {
          em: 6.2,
          olhos: "aberto",
          sobrancelhas: "preocupadas",
          boca: "tensa",
        },
        { em: 9.0, olhos: "aberto", sobrancelhas: "neutras", boca: "fechada" },
      ],
      olhar: {
        inicial: { x: 0, y: 0 },
        cabecaSegue: 0.5,
        atrasoCabecaSegundos: 0.1,
        chaves: [
          { em: 1.5, x: 0.7, y: 0.3 },
          { em: 3.0, x: 0, y: 0 },
          { em: 6.4, x: -0.6, y: 0 },
          { em: 9.0, x: 0, y: 0 },
        ],
      },
    },
  },
};
