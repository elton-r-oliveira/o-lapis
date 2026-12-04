// Proporcoes FIXAS do boneco (HISTORIA.md, regra 3). Nunca altere por cena:
// tamanho na tela e so a `escala` do storyboard.
// Unidades: px do palco com escala 1. Origem no chao, entre os pes; y para baixo.
export const PROPORCOES = {
  // pernas (IK de dois ossos, pes plantados)
  coxa: 116,
  canela: 116,
  /** Altura do quadril em pe (acima do chao). */
  quadrilAltura: 238,
  /** Meia distancia entre os encaixes das pernas. */
  quadrilLargura: 24,
  // tronco (moletom), pivo no quadril
  tronco: {
    altura: 205,
    meiaLarguraBarra: 64,
    meiaLarguraOmbros: 72,
    raioOmbro: 28,
    /** Quanto a barra do moletom desce abaixo do quadril (cobre o cos). */
    barraAbaixoQuadril: 10,
  },
  /** Cos da calca: folga lateral alem do encaixe das pernas, topo acima do quadril, altura, raio. */
  cos: { folgaX: 14, acimaQuadril: 10, altura: 30, raio: 12 },
  /** Encaixe do ombro: recuo para dentro e para baixo a partir do canto do tronco. */
  ombro: { recuoX: 16, recuoY: 20 },
  braco: 108,
  antebraco: 104,
  pescoco: 14,
  cabecaRaio: 96,
  /** Quanto a cabeca se sobrepoe ao pescoco. */
  cabecaSobrePescoco: 6,
  mao: 15,
  pe: { rx: 28, ry: 13, avanco: 10 },
  espessura: {
    braco: 16,
    perna: 19,
    contornoCabeca: 7,
    contornoMao: 5,
    pescoco: 16,
    /** Folga cor de papel entre braco e tronco. */
    separacao: 5,
  },
  /**
   * Cabelo: tres pontas curtas e espetadas no topo da cabeca (coords da cabeca,
   * origem no centro). A linha do cabelo e um arco de raio `linhaRaio` entre
   * x = -baseX e +baseX; `pontas` e `vales` sao os vertices da borda de cima.
   * O pivo do movimento secundario fica no centro da linha do cabelo.
   */
  cabelo: {
    linhaRaio: 92,
    baseX: 64,
    // pontas de tamanhos diferentes, levemente penteadas para a direita da tela
    pontas: [
      { x: -40, y: -122 },
      { x: 12, y: -140 },
      { x: 56, y: -115 },
    ],
    vales: [
      { x: -16, y: -107 },
      { x: 32, y: -105 },
    ],
    /** Deslocamento ao virar o rosto (fracao do raio). */
    virar: 0.1,
  },
  rosto: {
    olhoX: 36,
    olhoY: -6,
    bocaY: 46,
    contornoOlho: 5,
    sobrancelha: 7,
    contornoBoca: 6,
    /** Deslocamento maximo das pecas do rosto ao `virar` (fracao do raio): falso 3/4. */
    virar: 0.24,
  },
} as const;
