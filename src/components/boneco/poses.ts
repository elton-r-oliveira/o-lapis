// Poses do boneco: conjuntos de numeros. O storyboard so escolhe o NOME;
// a passagem entre poses e por mola (ver Boneco.tsx).
//
// Convencoes:
//  - quadrilX/Y: deslocamento do quadril (px; Y positivo = agacha);
//  - peE/peD X: posicao do pe; Y: quanto o pe sobe (px, positivo = acima do chao);
//  - tronco, cabeca: inclinacao em graus (positivo = topo vai para a direita da tela);
//  - ombro: angulo do braco a partir de "pendurado" (0 = para baixo,
//    positivo = gira para a direita da tela, 180 = para cima);
//  - cotovelo: dobra do antebraco relativa ao braco (mesma convencao).
//  E = lado esquerdo da TELA, D = lado direito da tela.
export type PoseValores = {
  quadrilX: number;
  quadrilY: number;
  peEX: number;
  peEY: number;
  peDX: number;
  peDY: number;
  tronco: number;
  cabeca: number;
  ombroE: number;
  cotoveloE: number;
  ombroD: number;
  cotoveloD: number;
};

export const POSES = {
  neutro: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 0, cabeca: 0, ombroE: -10, cotoveloE: 8, ombroD: 10, cotoveloD: -8,
  },
  assustado: {
    quadrilX: 0, quadrilY: 10, peEX: -52, peEY: 0, peDX: 52, peDY: 0,
    tronco: 0, cabeca: 0, ombroE: -42, cotoveloE: -118, ombroD: 42, cotoveloD: 118,
  },
  desenhando: {
    quadrilX: -4, quadrilY: 4, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: 4, cabeca: 9, ombroE: -14, cotoveloE: 22, ombroD: 62, cotoveloD: 48,
  },
  /** Desanimado: cabeca baixa, bracos largados rentes ao corpo, quadril um pouco caido. */
  ombrosCaidos: {
    quadrilX: 0, quadrilY: 8, peEX: -34, peEY: 0, peDX: 34, peDY: 0,
    tronco: 2, cabeca: 16, ombroE: -3, cotoveloE: 2, ombroD: 3, cotoveloD: -2,
  },
  levantaMao: {
    quadrilX: 0, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: -3, cabeca: -5, ombroE: -14, cotoveloE: 10, ombroD: 162, cotoveloD: 14,
  },
  encurralado: {
    quadrilX: 0, quadrilY: 14, peEX: -56, peEY: 0, peDX: 56, peDY: 0,
    tronco: 0, cabeca: 0, ombroE: -58, cotoveloE: -14, ombroD: 58, cotoveloD: 14,
  },
  /** Sentado a mesa (corpo atras do tampo): braco esquerdo apoiado, cabeca inclinada para o papel. */
  sentadoMesa: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 3, cabeca: 8, ombroE: -6, cotoveloE: 98, ombroD: 28, cotoveloD: 40,
  },
  /** Agachado de frente, inclinado para a direita da tela, maos para baixo/frente (pegar algo no chao). */
  agachado: {
    quadrilX: 6, quadrilY: 88, peEX: -58, peEY: 0, peDX: 58, peDY: 0,
    tronco: 10, cabeca: 12, ombroE: 34, cotoveloE: 36, ombroD: 52, cotoveloD: 18,
  },
  /** Agachado olhando para baixo, maos recolhidas sobre os joelhos (deixa ver o que esta no chao). */
  agachadoOlha: {
    quadrilX: 6, quadrilY: 88, peEX: -58, peEY: 0, peDX: 58, peDY: 0,
    tronco: 8, cabeca: 16, ombroE: -18, cotoveloE: 70, ombroD: 18, cotoveloD: -70,
  },
  /** Em pe, braco direito da tela erguido para o lado (mostrar algo na mao, comemorar). */
  ergueObjeto: {
    quadrilX: 0, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: -4, cabeca: -6, ombroE: -14, cotoveloE: 10, ombroD: 140, cotoveloD: 22,
  },
  /** Em pe, segurando algo na frente do rosto para examinar (mao direita da tela), cabeca inclinada. */
  examinaObjeto: {
    quadrilX: 0, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: -2, cabeca: 10, ombroE: -12, cotoveloE: 14, ombroD: 96, cotoveloD: 74,
  },
  /** Duvida no maximo: o mesmo que examinaObjeto, com a cabeca bem inclinada e o corpo recuando. */
  duvidaMax: {
    quadrilX: -4, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: -5, cabeca: 15, ombroE: -16, cotoveloE: 20, ombroD: 90, cotoveloD: 82,
  },
  /** Examinando de perto: o objeto (mao direita da tela) bem perto do rosto, cabeca inclinada para ele. */
  examinaPerto: {
    quadrilX: 0, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: 2, cabeca: 12, ombroE: -12, cotoveloE: 14, ombroD: 62, cotoveloD: 108,
  },
  /** Cocando a cabeca com a mao esquerda da tela (A e B alternados = o cocar), mao direita segurando algo. */
  cocaCabecaA: {
    quadrilX: -2, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: -3, cabeca: 10, ombroE: -150, cotoveloE: -58, ombroD: 92, cotoveloD: 80,
  },
  cocaCabecaB: {
    quadrilX: -2, quadrilY: 0, peEX: -40, peEY: 0, peDX: 42, peDY: 0,
    tronco: -3, cabeca: 10, ombroE: -142, cotoveloE: -72, ombroD: 92, cotoveloD: 80,
  },
  /** Sentado a mesa segurando algo (mao direita da tela) a altura do rosto, para olhar. */
  segurarMaca: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 0, cabeca: 4, ombroE: -6, cotoveloE: 98, ombroD: 70, cotoveloD: 88,
  },
  /** De pe, braco esticado na diagonal para cima e para a esquerda da tela (aponta um titulo acima dele). */
  apontaCima: {
    quadrilX: 2, quadrilY: 0, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: -4, cabeca: -6, ombroE: -138, cotoveloE: -4, ombroD: 14, cotoveloD: -12,
  },
  /** Sentado, levando o que segura (mao direita da tela) a boca: cabeca vai ao encontro. */
  morderMaca: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 4, cabeca: 10, ombroE: -6, cotoveloE: 98, ombroD: 46, cotoveloD: 128,
  },
  /**
   * Skate (ep. 2): de pe no shape, de lado, pes afastados ao longo do skate e
   * levantados ate o topo do shape (~50 px do boneco acima do chao com o skate real
   * em escala 0.6), joelhos dobrados (o quadril sobe menos que os pes), tronco
   * um pouco para a frente (direita da tela), braco de tras para tras e o da
   * frente esticado para a frente (equilibrio, de perfil). Os joelhos dobram
   * para a frente (Boneco: `joelhos` tambem deslizando).
   */
  skate: {
    quadrilX: 6, quadrilY: -28, peEX: -84, peEY: 50, peDX: 80, peDY: 50,
    tronco: 8, cabeca: -4, ombroE: -38, cotoveloE: 30, ombroD: 58, cotoveloD: 34,
  },
  /**
   * Agachado desenhando no chao (ep. 2, casca de banana): quadril bem baixo,
   * tronco inclinado para a direita da tela (para onde ele risca), assim a mao
   * direita da tela alcanca o chao na frente e a direita dos pes. Use com
   * `joelhosLado: -1` (joelhos para a esquerda), para nao cobrir o desenho.
   */
  agachadoDesenha: {
    quadrilX: 6, quadrilY: 180, peEX: -62, peEY: 0, peDX: 52, peDY: 0,
    tronco: 32, cabeca: -6, ombroE: -20, cotoveloE: 30, ombroD: 20, cotoveloD: 10,
  },
  /** Mao na boca (ep. 2): mao esquerda da tela cobrindo a boca, a direita baixa (com o lapis). */
  maoNaBoca: {
    quadrilX: 0, quadrilY: 4, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: -2, cabeca: 6, ombroE: 70, cotoveloE: 132, ombroD: 14, cotoveloD: -6,
  },
} satisfies Record<string, PoseValores>;

export type NomePose = keyof typeof POSES;

export const CAMPOS_POSE = Object.keys(POSES.neutro) as (keyof PoseValores)[];

/** Campos do "corpo": se movem primeiro. Os outros (bracos, cabeca) vem depois, com atraso. */
export const CAMPOS_CORPO: ReadonlySet<keyof PoseValores> = new Set([
  "quadrilX", "quadrilY", "peEX", "peEY", "peDX", "peDY", "tronco",
]);
