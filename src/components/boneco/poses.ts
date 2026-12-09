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
  /**
   * Tocando a parede a frente (ep. 4): de pe, braco direito da tela esticado para
   * a frente na altura do peito, palma na parede; o corpo um pouco para tras (receio).
   */
  tocaParede: {
    quadrilX: -4, quadrilY: 2, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: -3, cabeca: -2, ombroE: -10, cotoveloE: 10, ombroD: 84, cotoveloD: 4,
  },
  /**
   * Atravessando a parede (ep. 4), de olhos fechados: os DOIS bracos esticados
   * para a frente (direita da tela), como um sonambulo; o de tras um pouco mais
   * baixo. Assim nenhum braco fica para tras quando o corpo ja entrou.
   */
  atravessaParede: {
    quadrilX: -4, quadrilY: 2, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: -3, cabeca: -2, ombroE: 78, cotoveloE: 6, ombroD: 86, cotoveloD: 4,
  },
  /**
   * Tchauzinho (ep. 4): mao direita da tela na altura do ombro, ao lado do rosto,
   * antebraco para cima; cabeca um pouco inclinada (sem graca). O ACENO e o campo
   * `acenos` do boneco (oscila o cotovelo direito), nao uma segunda pose.
   */
  tchauzinho: {
    quadrilX: 0, quadrilY: 2, peEX: -38, peEY: 0, peDX: 40, peDY: 0,
    tronco: -2, cabeca: 7, ombroE: -10, cotoveloE: 8, ombroD: 49, cotoveloD: 119,
  },
  /**
   * Martelo (ep. 4), virado para a direita da tela. Preparando a marretada: os dois
   * bracos sobem juntos para tras da cabeca (maos acima e a esquerda dela), o corpo
   * inclina para tras. O cabo segue o antebraco (ver `pegadaDasMaos`).
   */
  seguraMarteloAlto: {
    quadrilX: -8, quadrilY: 6, peEX: -52, peEY: 0, peDX: 50, peDY: 0,
    tronco: -10, cabeca: 6, ombroE: -122, cotoveloE: -79, ombroD: 221, cotoveloD: -2,
  },
  /** O golpe: bracos juntos esticados para a frente e para baixo, corpo inclinado para a frente, joelhos dobrados. */
  marretada: {
    quadrilX: 10, quadrilY: 18, peEX: -54, peEY: 0, peDX: 56, peDY: 0,
    tronco: 18, cabeca: 6, ombroE: 13, cotoveloE: 48, ombroD: -25, cotoveloD: 70,
  },
  /** Segurando algo pesado: os dois bracos para baixo e a frente, maos juntas na frente do quadril, corpo para tras. */
  seguraMarteloPesado: {
    quadrilX: -6, quadrilY: 14, peEX: -50, peEY: 0, peDX: 50, peDY: 0,
    tronco: -7, cabeca: -4, ombroE: 2, cotoveloE: 32, ombroD: 11, cotoveloD: -38,
  },
  /**
   * Martelo numa mao so (ep. 4), na mao ESQUERDA da tela (a direita fica com o
   * lapis), virado para a direita da tela. O objeto vai preso a mao por
   * `objetoNaMao` (cabeca seguindo o antebraco). Segurando: braco baixo e um
   * pouco para fora, o martelo pendurado ao lado do corpo, cabeca para baixo;
   * o corpo pende um pouco para o outro lado (pesado, mas da). Mao livre solta.
   */
  seguraMarteloUmaMao: {
    quadrilX: 4, quadrilY: 6, peEX: -44, peEY: 0, peDX: 40, peDY: 0,
    tronco: 4, cabeca: 5, ombroE: -14, cotoveloE: 4, ombroD: 14, cotoveloD: -12,
  },
  /**
   * Armando o golpe com uma mao: braco erguido acima e atras da cabeca, o
   * antebraco caido para tras (o martelo com a cabeca la atras, as costas);
   * corpo inclinado para tras, a mao livre vai para a frente (equilibrio).
   */
  ergueMarteloUmaMao: {
    quadrilX: -8, quadrilY: 10, peEX: -54, peEY: 0, peDX: 50, peDY: 0,
    tronco: -9, cabeca: 4, ombroE: -168, cotoveloE: 100, ombroD: 34, cotoveloD: 46,
  },
  /**
   * Ep. 5: o golpe para a ESQUERDA da tela (o alvo do lado da mao do martelo).
   * Armando: o braco esquerdo erguido pelo lado do ombro, quase reto, o martelo
   * apontando para cima e para fora (nunca atras da cabeca); corpo inclinado
   * para a direita, a mao livre para a frente.
   */
  ergueMarteloLado: {
    quadrilX: 8, quadrilY: 10, peEX: -54, peEY: 0, peDX: 50, peDY: 0,
    tronco: 9, cabeca: -4, ombroE: -150, cotoveloE: 25, ombroD: 30, cotoveloD: 40,
  },
  /**
   * O golpe de ergueMarteloLado: o braco desce POR FORA, do lado do ombro, ate
   * apontar para a esquerda; corpo para a esquerda, joelhos dobrados, a mao
   * livre vai para tras (direita).
   */
  marretadaLado: {
    quadrilX: -12, quadrilY: 18, peEX: -58, peEY: 0, peDX: 58, peDY: 0,
    tronco: -16, cabeca: -6, ombroE: -100, cotoveloE: -10, ombroD: 24, cotoveloD: -30,
  },
  /**
   * O golpe com uma mao: o braco vem POR CIMA da cabeca (giro curto, ver
   * POSES_GIRO_CURTO) e desce para a frente, quase reto,
   * apontando para a direita da tela na altura do peito; a cabeca do martelo
   * chega a frente dele (a redoma). Corpo para a frente, joelhos dobrados, a
   * mao livre vai para tras.
   */
  marretadaUmaMao: {
    quadrilX: 12, quadrilY: 18, peEX: -58, peEY: 0, peDX: 58, peDY: 0,
    tronco: 16, cabeca: 6, ombroE: 84, cotoveloE: 10, ombroD: -24, cotoveloD: 30,
  },
  /** As duas maos juntas na frente do peito, cotovelos para fora, cabeca olhando para elas (o tapinha de "pronto"). */
  batePalmas: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 0, cabeca: 8, ombroE: -32, cotoveloE: 138, ombroD: 32, cotoveloD: -137,
  },
  /**
   * Na ponta dos pes (ep. 5, saindo de fininho): quadril um pouco mais alto,
   * tronco curvado para a frente, as duas maos erguidas na frente do peito com
   * os pulsos caidos (o "de fininho" de desenho animado).
   */
  pontaDosPes: {
    quadrilX: 2, quadrilY: -4, peEX: -30, peEY: 0, peDX: 32, peDY: 0,
    tronco: 7, cabeca: 2, ombroE: 52, cotoveloE: 104, ombroD: 60, cotoveloD: 98,
  },
  /**
   * Erguendo o lapis para desenhar (ep. 5, o gancho): braco direito da tela
   * para a frente e para cima, o lapis apontando para o ar a frente dele;
   * o corpo firme, um pouco para tras, a outra mao fechada junto ao corpo.
   */
  ergueLapis: {
    quadrilX: -4, quadrilY: 4, peEX: -46, peEY: 0, peDX: 46, peDY: 0,
    tronco: -5, cabeca: -4, ombroE: -16, cotoveloE: 40, ombroD: 128, cotoveloD: 30,
  },
  /**
   * Empurrando uma cadeira para a esquerda da tela (ep. 5, travando a porta):
   * os dois bracos para a frente e para baixo, maos na altura do assento, o
   * corpo inclinado para o lado do empurrao, pernas abertas fazendo forca.
   */
  empurraCadeira: {
    quadrilX: 8, quadrilY: 12, peEX: -56, peEY: 0, peDX: 52, peDY: 0,
    tronco: -12, cabeca: -6, ombroE: -62, cotoveloE: -14, ombroD: -40, cotoveloD: -36,
  },
  /**
   * Agachado riscando o chao A ESQUERDA da tela (ep. 6, o tobogã): o espelho de
   * agachadoDesenha. Quadril bem baixo, tronco quase reto (o alcance da cena
   * inclina o resto); a mao direita da tela segue o lapis e a esquerda apoia
   * no joelho. Use com `joelhosLado: 1` para nao cobrir o desenho.
   */
  agachadoRiscaEsq: {
    quadrilX: -6, quadrilY: 130, peEX: -56, peEY: 0, peDX: 60, peDY: 0,
    tronco: 4, cabeca: -4, ombroE: -16, cotoveloE: -24, ombroD: -20, cotoveloD: -10,
  },
  /**
   * Espiando dentro de um buraco a esquerda da tela (ep. 6, a boca do tobogã):
   * corpo dobrado para a frente e para baixo, cabeca inclinada para la, maos
   * nos joelhos.
   */
  espiaBuraco: {
    quadrilX: 6, quadrilY: 40, peEX: -40, peEY: 0, peDX: 46, peDY: 0,
    tronco: -26, cabeca: -12, ombroE: 8, cotoveloE: 30, ombroD: -14, cotoveloD: -24,
  },
  /**
   * Joinha (ep. 6): a mao ESQUERDA da tela fechada na frente do peito, antebraco
   * para cima (o polegar e o objeto na mao `polegar` da cena); a direita baixa,
   * com o lapis. Corpo reto, um pouco orgulhoso.
   */
  joinha: {
    quadrilX: 0, quadrilY: 0, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: 2, cabeca: -4, ombroE: -18, cotoveloE: -146, ombroD: 12, cotoveloD: -10,
  },
  /**
   * Correndo abaixado riscando o chao (ep. 6, a volta em torno dos
   * seguranças): virado para a ESQUERDA da tela (espelhe para a direita),
   * tronco bem inclinado para a frente, pernas abertas no meio da passada, o
   * braco esquerdo da tela para a frente; o direito (o do lapis) fica para
   * tras, arrastando o lapis no chao (alcance da cena).
   */
  correRisca: {
    quadrilX: -10, quadrilY: 70, peEX: -96, peEY: -14, peDX: 84, peDY: 0,
    tronco: -34, cabeca: 14, ombroE: -70, cotoveloE: -50, ombroD: 40, cotoveloD: 10,
  },
  /**
   * Dar de ombros (ep. 5, depois de ler "NAO USAR"): os dois antebracos abertos
   * para os lados, maos na altura da cintura com as palmas para cima, a cabeca
   * inclinada.
   */
  daOmbrosTeo: {
    quadrilX: 0, quadrilY: -4, peEX: -40, peEY: 0, peDX: 40, peDY: 0,
    tronco: 0, cabeca: 10, ombroE: -24, cotoveloE: -80, ombroD: 24, cotoveloD: 80,
  },
  /**
   * Erguendo as DUAS maos (ep. 5, o gancho): o toco na esquerda da tela e a
   * borracha na direita, os bracos para cima e para os lados, corpo firme.
   */
  ergueTocoEBorracha: {
    quadrilX: 0, quadrilY: 6, peEX: -50, peEY: 0, peDX: 50, peDY: 0,
    tronco: 0, cabeca: -4, ombroE: -128, cotoveloE: -26, ombroD: 128, cotoveloD: 26,
  },
  /**
   * Olhando o que tem nas maos (ep. 6, o mural): as duas maos na frente do
   * peito, um palmo uma da outra, cotovelos junto ao corpo (nao e dar de
   * ombros); `olhaToco`/`olhaBorracha` inclinam a cabeca para cada mao.
   */
  olhaAsMaos: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 3, cabeca: 0, ombroE: -50, cotoveloE: 140, ombroD: 50, cotoveloD: -140,
  },
  olhaToco: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 3, cabeca: -13, ombroE: -58, cotoveloE: 140, ombroD: 46, cotoveloD: -134,
  },
  olhaBorracha: {
    quadrilX: 0, quadrilY: 0, peEX: -38, peEY: 0, peDX: 38, peDY: 0,
    tronco: 3, cabeca: 13, ombroE: -46, cotoveloE: 134, ombroD: 58, cotoveloD: -140,
  },
  /**
   * Sentado no chao (ep. 7, na calcada): o quadril la embaixo, os pes abertos
   * para os lados, as maos apoiadas nos joelhos.
   */
  sentadoChao: {
    quadrilX: 0, quadrilY: 200, peEX: -110, peEY: 0, peDX: 110, peDY: 0,
    tronco: 0, cabeca: 4, ombroE: -24, cotoveloE: -20, ombroD: 24, cotoveloD: 20,
  },
  /** Sentado no chao olhando para cima (a passagem), cabeca para tras. */
  sentadoOlhaCima: {
    quadrilX: 0, quadrilY: 200, peEX: -110, peEY: 0, peDX: 110, peDY: 0,
    tronco: -2, cabeca: -6, ombroE: -30, cotoveloE: -30, ombroD: 30, cotoveloD: 30,
  },
  /** Sentado no chao, a mao direita da tela aberta na frente do peito (olha a mao). */
  sentadoOlhaMao: {
    quadrilX: 0, quadrilY: 200, peEX: -110, peEY: 0, peDX: 110, peDY: 0,
    tronco: 4, cabeca: 12, ombroE: -24, cotoveloE: -20, ombroD: 40, cotoveloD: -130,
  },

} satisfies Record<string, PoseValores>;

export type NomePose = keyof typeof POSES;

/**
 * Poses em que os ombros chegam pelo caminho MAIS CURTO (como `giroCurto` na
 * chave): a marretada de uma mao vem de ergueMarteloUmaMao (braco para cima e
 * para tras) por cima da cabeca, nao por baixo do corpo.
 */
export const POSES_GIRO_CURTO: ReadonlySet<NomePose> = new Set<NomePose>([
  "marretadaUmaMao",
]);

export const CAMPOS_POSE = Object.keys(POSES.neutro) as (keyof PoseValores)[];

/** Campos do "corpo": se movem primeiro. Os outros (bracos, cabeca) vem depois, com atraso. */
export const CAMPOS_CORPO: ReadonlySet<keyof PoseValores> = new Set([
  "quadrilX", "quadrilY", "peEX", "peEY", "peDX", "peDY", "tronco",
]);
