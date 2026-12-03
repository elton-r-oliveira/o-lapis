import React, { useEffect, useMemo } from "react";
import {
  BackSide,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Quaternion,
  Vector3,
} from "three";
import { PALETA } from "../paleta";

// Mascote de programa infantil: apresentador numa fantasia de coelho amarela.
// Fofo de longe; de perto o sorriso vai longe demais e os olhos nunca piscam.
// De frente para +Z. Altura total ALTURA_MASCOTE (~4.03 unidades) em pe.
// Origem: pose "empe" = nos pes (y = 0); pose "sentado" = no ponto de assento
// (fundo do contorno do corpo, y = 0), pes abaixo de y = 0.
// Materiais flat (MeshBasicMaterial) com contorno preto por casco invertido.
// Prop `sombrio` (0 a 1): rosto que vai ficando maligno de forma continua
// (valores em 1 em SOMBRIO_MAXIMO). Em 0 o rosto e exatamente o original.

type Vec3 = [number, number, number];

export type ExpressaoMascote = "neutra" | "sorrindo" | "encarando";
export type AcaoMascote = "parado" | "acenando" | "maosNosOlhos";
/**
 * "empe" (padrao): origem nos pes.
 * "sentado": de frente, coxas para +Z e canelas descendo dos joelhos; corpo,
 * cabeca e bracos identicos ao em pe (bracos ao lado do corpo, gestos
 * funcionam igual). Origem no assento. Diferencas no sentado:
 *  - `alturaPulo` e IGNORADO (sentado nao pula);
 *  - `anguloBalanco` gira so o tronco (corpo, bracos, cabeca) com pivo no
 *    assento; as pernas ficam paradas apoiadas;
 *  - `deslocamentoY` (respiracao) sobe o tronco; pernas ficam.
 */
export type PoseMascote = "empe" | "sentado";

export type MascoteCoelhoProps = {
  /** Pose do corpo. Padrao "empe". Ver PoseMascote. */
  pose?: PoseMascote;
  expressao?: ExpressaoMascote;
  /** 0 = cabeca reta, 1 = inclinacao lateral maxima (~27 graus). Clamp aplicado. */
  inclinacaoCabeca?: number;
  /**
   * Pose (sem tempo): "acenando" levanta o braco direito proporcionalmente a
   * `progresso` (0 = braco parado, 1 = braco levantado). Ignorado se
   * `anguloBracoDireito` vier definido. "maosNosOlhos" usa `progresso` como
   * peso da pose (ignorado se `pesoMaosNosOlhos` vier definido).
   */
  acao?: AcaoMascote;
  /** Progresso da acao, 0 a 1. Clamp aplicado. */
  progresso?: number;
  /**
   * Rosto "sombrio", 0 a 1 (padrao 0 = rosto normal, identico ao original).
   * Continuo: sorriso alarga e as pontas sobem alem do contorno da cabeca,
   * aparecem dentes, olhos crescem e perdem o brilho, palpebra pesada desce,
   * sobrancelhas inclinadas surgem e o amarelo da cabeca escurece.
   * Valores em 1: SOMBRIO_MAXIMO. Estatico para um dado valor (sem piscar).
   * Clamp aplicado.
   */
  sombrio?: number;
  /**
   * Angulo do braco direito do mascote (lado -X), em rad, medido a partir do
   * braco pendurado (0 = colado ao corpo, BRACO_LEVANTADO = erguido).
   * Ja calculado por quem anima (ex.: MascoteAnimado). Ausente = pose de `acao`.
   */
  anguloBracoDireito?: number;
  /** Igual a `anguloBracoDireito`, para o braco esquerdo (lado +X). Ausente = BRACO_ABERTURA. */
  anguloBracoEsquerdo?: number;
  /**
   * Pose de palmas (sem tempo): 0 = bracos na pose base (angulos acima),
   * 1 = as duas maos na frente do peito. Clamp aplicado.
   */
  pesoPalmas?: number;
  /** Na pose de palmas: 0 = maos encostadas, 1 = maos afastadas. Clamp aplicado. */
  aberturaPalmas?: number;
  /**
   * Pose "maos nos olhos" (sem tempo): 0 = bracos na pose anterior (base ou
   * palmas), 1 = as duas maos cobrindo os olhos, na frente da cabeca.
   * As maos acompanham a inclinacao da cabeca. Prioridade sobre palmas.
   */
  pesoMaosNosOlhos?: number;
  /** Respiracao: quanto corpo e cabeca sobem (unidades do mascote). Pes ficam parados. */
  deslocamentoY?: number;
  /** Pulo: o mascote INTEIRO (pes inclusive) sobe essa altura (unidades do mascote). Ignorado sentado. */
  alturaPulo?: number;
  /** Balanco lateral do corpo inteiro, rotacao em Z (rad) com pivo nos pes (sentado: so o tronco, pivo no assento). */
  anguloBalanco?: number;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
};

// ---------------------------------------------------------------------------
// Proporcoes fixas (iguais em todas as cenas)
// ---------------------------------------------------------------------------
const CONTORNO = 0.03;

const PERNA_RAIO = 0.17;
const PERNA_COMPRIMENTO = 0.45;
const PERNA_X = 0.24;
const PERNA_Y = 0.42;
const PE_TAMANHO: Vec3 = [0.2, 0.11, 0.3];

const CORPO_RAIO = 0.55;
const CORPO_COMPRIMENTO = 0.6;
const CORPO_Y = 1.3;
const BARRIGA_TAMANHO: Vec3 = [0.36, 0.46, 0.16];

const OMBRO_X = 0.52;
const OMBRO_Y = 1.75;
const BRACO_RAIO = 0.12;
const BRACO_COMPRIMENTO = 0.55;
const MAO_RAIO = 0.16;
/** rad, braco parado levemente afastado do corpo. */
export const BRACO_ABERTURA = 0.22;
/**
 * rad, braco erguido no aceno (mao acima do ombro, ao lado da cabeca).
 * Constante de POSE/proporcao do personagem, nao de tempo: os tempos e a
 * amplitude do aceno vem do storyboard (ver MascoteAnimado).
 */
export const BRACO_LEVANTADO = 2.5;
/** Distancia ombro -> centro da mao (braco reto). */
const MAO_ALCANCE = BRACO_COMPRIMENTO + BRACO_RAIO * 0.6;

// --- Constantes de POSE dos gestos (onde as maos ficam; nada de tempo) -----
// Visto de frente, so x/y aparecem; z so decide quem fica na frente. Nos
// gestos, ombro e mao avancam em z para o braco passar NA FRENTE do corpo e
// da cabeca (o mascote na TV e achatado em Z, entao isso nao muda a silhueta).
/** POSE: z do ombro nos gestos (braco solto do corpo, por cima da barriga). */
const OMBRO_Z_GESTO = 0.5;
/** POSE palmas: altura das maos (frente do peito, abaixo do ombro). */
const PALMAS_Y = 1.55;
/** POSE palmas: x do centro da mao com as maos encostadas (contornos se tocam). */
const PALMAS_X_FECHADA = MAO_RAIO + CONTORNO * 0.5;
/** POSE palmas: x do centro da mao com as maos afastadas entre uma palma e outra. */
const PALMAS_X_ABERTA = 0.45;
/** POSE palmas: z das maos (na frente da barriga, que vai ate ~0.65). */
const PALMAS_Z = 0.85;
/** POSE maos nos olhos: mao maior (raio) para cobrir o olho inteiro com folga. */
const MAO_OLHOS_ESCALA = 1.4;
/** POSE maos nos olhos: mao achatada em z (palma encostada no rosto). */
const MAO_OLHOS_ACHATAMENTO = 0.6;
/** POSE maos nos olhos: a mao esquerda fica um pouco na frente da direita (sem z-fighting onde se cruzam). */
const MAO_OLHOS_Z_ESQUERDA = 0.05;

const RABO_RAIO = 0.2;

const PESCOCO_Y = 2.05; // pivo da inclinacao da cabeca
const CABECA_RAIO = 0.62;
const CABECA_ALTURA = 0.58; // centro da cabeca acima do pivo
const CABECA_ESCALA: Vec3 = [1.06, 0.96, 1];
const INCLINACAO_MAX = (27 * Math.PI) / 180;

const ORELHA_RAIO = 0.13;
const ORELHA_COMPRIMENTO = 0.95;
const ORELHA_BASE: Vec3 = [0.27, 0.42, -0.04]; // relativo ao centro da cabeca
const ORELHA_ABERTURA = 0.18;
const ORELHA_DOBRA = 0.55; // ponta da orelha direita cai pra frente (detalhe torto)

/** Altura total (pes ate a ponta da orelha reta), calculada das proporcoes, para enquadrar o mascote. */
export const ALTURA_MASCOTE =
  PESCOCO_Y +
  CABECA_ESCALA[1] *
    (CABECA_ALTURA +
      ORELHA_BASE[1] +
      (ORELHA_COMPRIMENTO + ORELHA_RAIO) * Math.cos(ORELHA_ABERTURA));

/**
 * Altura do assento acima dos pes na pose em pe: fundo do CONTORNO do corpo
 * (onde o quadril encosta na almofada). Na pose sentada o tronco desce
 * exatamente isso, entao a escala do corpo e a mesma nas duas poses.
 */
export const ALTURA_ASSENTO_EM_PE =
  CORPO_Y - CORPO_COMPRIMENTO / 2 - CORPO_RAIO - CONTORNO;

/** Altura do mascote sentado: do assento (y = 0) ate a ponta da orelha reta. */
export const ALTURA_MASCOTE_SENTADO = ALTURA_MASCOTE - ALTURA_ASSENTO_EM_PE;

// --- Constantes de POSE sentado (sem tempo), relativas ao assento (y = 0) ---
// Mesmas pecas da perna em pe (raio, pe), so dobradas: coxa quase horizontal
// para +Z, canela descendo do joelho, pe apontando para +Z.
/** POSE sentado: quadril (centro da ponta de tras da coxa), dentro do corpo. Coxa com o contorno apoiado em y = 0. */
const SENTADO_QUADRIL: Vec3 = [PERNA_X, PERNA_RAIO + CONTORNO, 0];
/** POSE sentado: joelho (centro), coxa levemente caida para a frente. */
const SENTADO_JOELHO: Vec3 = [PERNA_X + 0.02, PERNA_RAIO + CONTORNO - 0.07, 0.7];
/** POSE sentado: tornozelo (centro da ponta de baixo da canela). */
const SENTADO_TORNOZELO: Vec3 = [PERNA_X + 0.02, -0.28, 0.74];
/** Pe em relacao a ponta de baixo da perna (igual a pose em pe). */
const PE_OFFSET: [number, number] = [
  PE_TAMANHO[1] - (PERNA_Y - PERNA_COMPRIMENTO / 2), // y
  0.08, // z
];

/** Alcance das pernas sentado (com contorno), para o cenario cobrir: z maximo (ponta do pe) e y minimo (sola). */
export const PERNAS_SENTADO_LIMITES = {
  zJoelho: SENTADO_JOELHO[2] + PERNA_RAIO + CONTORNO,
  zMaximo: SENTADO_TORNOZELO[2] + PE_OFFSET[1] + PE_TAMANHO[2] + CONTORNO,
  yMinimo: SENTADO_TORNOZELO[1] + PE_OFFSET[0] - PE_TAMANHO[1] - CONTORNO,
} as const;

const OLHO_RAIO = 0.105;
const OLHO_LON = 0.3;
const OLHO_LAT = 0.16;

const NARIZ_TAMANHO: Vec3 = [0.075, 0.05, 0.05];
const NARIZ_LAT = -0.04;

/**
 * POSE maos nos olhos: z do centro da mao, na frente do ponto mais saliente
 * do rosto (nariz + contorno), contando a espessura da mao e uma folga.
 */
const MAO_OLHOS_Z =
  CABECA_RAIO +
  NARIZ_TAMANHO[2] +
  0.015 +
  MAO_RAIO * MAO_OLHOS_ACHATAMENTO +
  CONTORNO +
  0.04;

// ---------------------------------------------------------------------------
// Expressoes (olhos e boca). Angulos em radianos sobre a esfera da cabeca.
// ---------------------------------------------------------------------------
type FormaBoca = {
  largura: number; // meia-largura angular (lon)
  altura: number; // lat do centro da borda superior
  curvatura: number; // quanto as pontas sobem
  cantos: number; // subida extra e brusca perto das pontas (rigidez)
  abertura: number; // abertura no centro
  espessura: number; // espessura minima da linha
  pontas?: number; // subida extra das pontas (termo u^4; so no sombrio)
};

type Expressao = {
  olhoEscala: Vec3;
  brilhoRaio: number;
  brilhoOffset: [number, number];
  boca: FormaBoca;
  dentes: boolean;
  lingua: boolean;
};

const EXPRESSOES: Record<ExpressaoMascote, Expressao> = {
  neutra: {
    olhoEscala: [1, 1, 0.55],
    brilhoRaio: 0.032,
    brilhoOffset: [-0.035, 0.04],
    boca: {
      largura: 0.92,
      altura: -0.22,
      curvatura: 0.17,
      cantos: 0,
      abertura: 0.05,
      espessura: 0.028,
    },
    dentes: false,
    lingua: false,
  },
  sorrindo: {
    // olhos apertados, mas nao fechados; sorriso aberto quase de orelha a orelha
    olhoEscala: [1.05, 0.68, 0.55],
    brilhoRaio: 0.028,
    brilhoOffset: [-0.035, 0.025],
    boca: {
      largura: 1.12,
      altura: -0.24,
      curvatura: 0.26,
      cantos: 0,
      abertura: 0.24,
      espessura: 0.03,
    },
    dentes: true,
    lingua: true,
  },
  encarando: {
    // olhos maiores, brilho reduzido a um ponto fixo central; sorriso reto e travado
    olhoEscala: [1.22, 1.22, 0.55],
    brilhoRaio: 0.016,
    brilhoOffset: [0, 0],
    boca: {
      largura: 1.0,
      altura: -0.22,
      curvatura: 0.05,
      cantos: 0.9,
      abertura: 0.035,
      espessura: 0.028,
    },
    dentes: false,
    lingua: false,
  },
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const suave01 = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

// ---------------------------------------------------------------------------
// Rosto sombrio (prop `sombrio`, 0 a 1). Valores de cada elemento em
// sombrio = 1; entre 0 e 1 tudo e interpolado continuamente (nada aparece em
// degrau: o que "surge" cresce a partir de tamanho zero). Angulos em radianos
// sobre a esfera da cabeca (lon = horizontal, lat = vertical), como a boca.
// Vale para qualquer expressao: a boca/olhos da expressao sao o ponto de
// partida e vao em direcao a estes valores.
// ---------------------------------------------------------------------------
export const SOMBRIO_MAXIMO = {
  /**
   * Meia-largura angular do sorriso (lon). > PI/2: as pontas passam da borda
   * da cabeca vista de frente e somem atras do contorno preto.
   */
  larguraSorriso: 1.75,
  /** Somado a curvatura da boca (termo u^2: o sorriso inteiro curva mais). */
  curvaturaExtra: 0.15,
  /**
   * Subida das pontas (lat, termo u^4 com u = lon / larguraSorriso): o meio
   * fica quase reto e as pontas sobem em gancho pela lateral da cabeca.
   */
  subidaPontas: 0.95,
  /** Somado a abertura do centro da boca (espaco preto para os dentes). */
  aberturaBoca: 0.09,
  /** Somado a espessura minima da linha da boca (pontas grossas o bastante para ler pequeno). */
  espessuraBoca: 0.045,
  /** Dentes: faixas verticais finas PALETA.amareloClaro sobre o preto da boca. */
  dentes: {
    /** Quantos dentes, distribuidos por igual na parte aberta da boca. */
    quantidade: 9,
    /** Ate que fracao da meia-largura da boca vao os dentes (|u| <= alcance). */
    alcance: 0.6,
    /** Largura angular de cada dente (lon). Cresce de 0 ate isso com sombrio. */
    largura: 0.05,
    /** Fracao da altura local da boca livre acima do dente (gengiva). */
    margemTopo: 0.08,
    /** Fracao da altura local da boca livre abaixo do dente. */
    margemBase: 0.22,
  },
  /** sombrio em que os dois dentinhos da expressao "sorrindo" terminam de sumir. */
  dentesFofosSomemEm: 0.4,
  /** Multiplica a escala dos olhos (x e y). */
  escalaOlhos: 1.2,
  /** sombrio em que o brilho dos olhos termina de sumir (encolhe ate 0). */
  brilhoSomeEm: 0.7,
  /**
   * Palpebra de cima (cor do rosto), estatica: fracao da altura do olho
   * coberta no centro e inclinacao da borda (rad; o canto de dentro desce).
   */
  palpebra: { cobertura: 0.42, inclinacao: 0.38 },
  /** Sobrancelhas pretas finas, descendo em direcao ao centro do rosto. */
  sobrancelha: {
    /** Comprimento angular (lon). Cresce de 0 ate isso, a partir do meio. */
    comprimento: 0.32,
    /** Espessura angular (lat). */
    espessura: 0.04,
    /** Queda (lat por lon) em direcao ao centro: ponta de dentro mais baixa. */
    inclinacao: 0.55,
    /** Folga (lat) entre o topo do olho e o meio da sobrancelha. */
    folga: 0.07,
  },
  /** Cor da cabeca (esfera e orelhas) e da palpebra em sombrio = 1. */
  corRosto: PALETA.amareloEscuro,
} as const;

/** Cor do rosto para um valor de sombrio (amarelo -> amareloEscuro). */
const corRostoSombrio = (s: number): string => {
  if (s <= 0) return PALETA.amarelo;
  return (
    "#" +
    new Color(PALETA.amarelo)
      .lerp(new Color(SOMBRIO_MAXIMO.corRosto), s)
      .getHexString()
  );
};

/** Boca da expressao levada em direcao a boca sombria (s = 0: identica). */
const bocaSombria = (b: FormaBoca, s: number): FormaBoca => ({
  largura: b.largura + (SOMBRIO_MAXIMO.larguraSorriso - b.largura) * s,
  altura: b.altura,
  curvatura: b.curvatura + SOMBRIO_MAXIMO.curvaturaExtra * s,
  cantos: b.cantos,
  pontas: (b.pontas ?? 0) + SOMBRIO_MAXIMO.subidaPontas * s,
  abertura: b.abertura + SOMBRIO_MAXIMO.aberturaBoca * s,
  espessura: b.espessura + SOMBRIO_MAXIMO.espessuraBoca * s,
});

/** Expressao com o sombrio aplicado (s = 0 devolve o mesmo objeto). */
const expressaoSombria = (e: Expressao, s: number): Expressao => {
  if (s <= 0) return e;
  const k = 1 + (SOMBRIO_MAXIMO.escalaOlhos - 1) * s;
  return {
    ...e,
    olhoEscala: [e.olhoEscala[0] * k, e.olhoEscala[1] * k, e.olhoEscala[2]],
    brilhoRaio:
      e.brilhoRaio * (1 - suave01(s / SOMBRIO_MAXIMO.brilhoSomeEm)),
    boca: bocaSombria(e.boca, s),
  };
};

// Geometria criada a cada mudanca e descartada quando sai de uso.
const useGeometria = (criar: () => BufferGeometry, deps: unknown[]) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geo = useMemo(criar, deps);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
};

// ---------------------------------------------------------------------------
// Primitivas flat com contorno
// ---------------------------------------------------------------------------
const Mat: React.FC<{ cor: string }> = ({ cor }) => (
  <meshBasicMaterial color={cor} toneMapped={false} />
);
const MatContorno: React.FC = () => (
  <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
);

// Elipsoide (esfera unitaria escalada pelos semi-eixos).
const Elipsoide: React.FC<{
  semiEixos: Vec3;
  cor: string;
  position?: Vec3;
  rotation?: Vec3;
  contorno?: number;
}> = ({ semiEixos, cor, position, rotation, contorno = CONTORNO }) => (
  <group position={position} rotation={rotation}>
    <mesh scale={semiEixos}>
      <sphereGeometry args={[1, 32, 20]} />
      <Mat cor={cor} />
    </mesh>
    {contorno > 0 ? (
      <mesh
        scale={[
          semiEixos[0] + contorno,
          semiEixos[1] + contorno,
          semiEixos[2] + contorno,
        ]}
      >
        <sphereGeometry args={[1, 32, 20]} />
        <MatContorno />
      </mesh>
    ) : null}
  </group>
);

// Capsula vertical (eixo Y), centrada na origem do grupo.
const Capsula: React.FC<{
  raio: number;
  comprimento: number;
  cor: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: Vec3;
  contorno?: number;
}> = ({
  raio,
  comprimento,
  cor,
  position,
  rotation,
  scale,
  contorno = CONTORNO,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh>
      <capsuleGeometry args={[raio, comprimento, 8, 24]} />
      <Mat cor={cor} />
    </mesh>
    {contorno > 0 ? (
      <mesh>
        <capsuleGeometry args={[raio + contorno, comprimento, 8, 24]} />
        <MatContorno />
      </mesh>
    ) : null}
  </group>
);

// Posiciona o filho na superficie de uma esfera (raio r) em lon/lat, com +Z = normal.
const NaEsfera: React.FC<{
  r: number;
  lon: number;
  lat: number;
  children: React.ReactNode;
}> = ({ r, lon, lat, children }) => (
  <group rotation={[0, lon, 0]}>
    <group rotation={[-lat, 0, 0]}>
      <group position={[0, 0, r]}>{children}</group>
    </group>
  </group>
);

// Faixa em (lon, lat) projetada sobre a esfera de raio r, bem subdividida
// (triangulos pequenos para nao "afundar" na esfera). Para cada lon amostrado,
// vai de latInferior(lon) a latSuperior(lon).
const LINHAS_FAIXA = 6;
const criarFaixaNaEsfera = (
  lonMin: number,
  lonMax: number,
  amostras: number,
  latInferior: (lon: number) => number,
  latSuperior: (lon: number) => number,
  r: number,
) => {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= amostras; i++) {
    const lon = lonMin + ((lonMax - lonMin) * i) / amostras;
    const a = latInferior(lon);
    const b = latSuperior(lon);
    for (let j = 0; j <= LINHAS_FAIXA; j++) {
      const lat = a + ((b - a) * j) / LINHAS_FAIXA;
      pos.push(
        r * Math.cos(lat) * Math.sin(lon),
        r * Math.sin(lat),
        r * Math.cos(lat) * Math.cos(lon),
      );
    }
  }
  const n = LINHAS_FAIXA + 1;
  for (let i = 0; i < amostras; i++) {
    for (let j = 0; j < LINHAS_FAIXA; j++) {
      const v = i * n + j;
      idx.push(v, v + n, v + 1, v + 1, v + n, v + n + 1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
};

// ---------------------------------------------------------------------------
// Boca
// ---------------------------------------------------------------------------
const AMOSTRAS_BOCA = 40;

const bordaSuperior = (b: FormaBoca, lon: number) => {
  const u = lon / b.largura;
  const canto = Math.max(0, Math.abs(u) - 0.82) * b.cantos;
  const pontas = b.pontas ? b.pontas * u * u * u * u : 0;
  return b.altura + b.curvatura * u * u + canto + pontas;
};
const bordaInferior = (b: FormaBoca, lon: number) => {
  const u = lon / b.largura;
  return bordaSuperior(b, lon) - b.espessura - b.abertura * (1 - u * u);
};

const LINGUA_LARGURA = 0.34;
const LINGUA_ALTURA = 0.1;

// Dentes do sorriso sombrio: faixas verticais finas sobre o preto da boca,
// presas perto da borda de cima e acompanhando a curva da boca.
const Dentes: React.FC<{ b: FormaBoca; s: number }> = ({ b, s }) => {
  const D = SOMBRIO_MAXIMO.dentes;
  const meiaLargura = (D.largura * s) / 2;
  const geo = useGeometria(() => {
    const pos: number[] = [];
    const idx: number[] = [];
    const alcance = b.largura * D.alcance;
    for (let i = 0; i < D.quantidade; i++) {
      const centro =
        D.quantidade > 1 ? -alcance + (2 * alcance * i) / (D.quantidade - 1) : 0;
      const parte = criarFaixaNaEsfera(
        centro - meiaLargura,
        centro + meiaLargura,
        2,
        (lon) => {
          const sup = bordaSuperior(b, lon);
          return sup - (sup - bordaInferior(b, lon)) * (1 - D.margemBase);
        },
        (lon) => {
          const sup = bordaSuperior(b, lon);
          return sup - (sup - bordaInferior(b, lon)) * D.margemTopo;
        },
        CABECA_RAIO + 0.014,
      );
      const base = pos.length / 3;
      pos.push(...(parte.getAttribute("position").array as Float32Array));
      const ind = parte.getIndex();
      if (ind) for (const v of ind.array) idx.push(base + v);
      parte.dispose();
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }, [b.largura, b.altura, b.curvatura, b.cantos, b.abertura, b.espessura, b.pontas, meiaLargura]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial
        color={PALETA.amareloClaro}
        side={DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
};

const Boca: React.FC<{ e: Expressao; s: number }> = ({ e, s }) => {
  const b = e.boca;
  const deps = [b.largura, b.altura, b.curvatura, b.cantos, b.abertura, b.espessura, b.pontas];
  const geoBoca = useGeometria(
    () =>
      criarFaixaNaEsfera(
        -b.largura,
        b.largura,
        AMOSTRAS_BOCA,
        (lon) => bordaInferior(b, lon),
        (lon) => bordaSuperior(b, lon),
        CABECA_RAIO + 0.006,
      ),
    deps,
  );
  const geoLingua = useGeometria(
    () =>
      criarFaixaNaEsfera(
        -LINGUA_LARGURA,
        LINGUA_LARGURA,
        20,
        (lon) => bordaInferior(b, lon) + 0.012,
        (lon) => {
          const u = lon / LINGUA_LARGURA;
          return bordaInferior(b, lon) + 0.012 + LINGUA_ALTURA * (1 - u * u);
        },
        CABECA_RAIO + 0.01,
      ),
    deps,
  );
  const dentesLat = e.boca.altura - 0.06;
  // Os dois dentinhos "fofos" (expressao sorrindo) encolhem enquanto os
  // dentes sombrios aparecem, para nao brigarem no meio da boca.
  const escalaDentesFofos =
    1 - suave01(s / SOMBRIO_MAXIMO.dentesFofosSomemEm);
  return (
    <group>
      <mesh geometry={geoBoca}>
        <meshBasicMaterial
          color={PALETA.preto}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
      {e.lingua ? (
        <mesh geometry={geoLingua}>
          <meshBasicMaterial
            color={PALETA.azulMarinho}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ) : null}
      {e.dentes && escalaDentesFofos > 0
        ? [-0.045, 0.045].map((lon) => (
            <NaEsfera key={lon} r={CABECA_RAIO} lon={lon} lat={dentesLat}>
              <mesh
                scale={
                  s > 0
                    ? [escalaDentesFofos, escalaDentesFofos, escalaDentesFofos]
                    : undefined
                }
              >
                <boxGeometry args={[0.05, 0.075, 0.02]} />
                <Mat cor={PALETA.amarelo} />
              </mesh>
            </NaEsfera>
          ))
        : null}
      {s > 0 ? <Dentes b={b} s={s} /> : null}
    </group>
  );
};

// ---------------------------------------------------------------------------
// Palpebra de cima (sombrio): calota da frente de um elipsoide um pouco maior
// que o olho, so na parte acima de uma reta inclinada (canto de dentro mais
// baixo). Cobre o topo do olho na cor do rosto. Estatica: nunca pisca.
// ---------------------------------------------------------------------------
const AMOSTRAS_PALPEBRA_X = 24;
const LINHAS_PALPEBRA = 6;
/** Palpebra um pouco maior que o olho (cobre a borda) e mais saliente (fica na frente do olho e do brilho). */
const PALPEBRA_FOLGA_XY = 1.05;
const PALPEBRA_SALIENCIA_Z = 1.6;

const criarPalpebra = (
  a: number,
  b: number,
  c: number,
  yBorda: number,
  inclinacaoLado: number, // dy/dx da borda (sinal ja ajustado ao lado)
) => {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= AMOSTRAS_PALPEBRA_X; i++) {
    const x = -a + (2 * a * i) / AMOSTRAS_PALPEBRA_X;
    const topo = b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
    const borda = Math.min(topo, Math.max(-topo, yBorda + inclinacaoLado * x));
    for (let j = 0; j <= LINHAS_PALPEBRA; j++) {
      const y = borda + ((topo - borda) * j) / LINHAS_PALPEBRA;
      const z = c * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2));
      pos.push(x, y, z);
    }
  }
  const n = LINHAS_PALPEBRA + 1;
  for (let i = 0; i < AMOSTRAS_PALPEBRA_X; i++) {
    for (let j = 0; j < LINHAS_PALPEBRA; j++) {
      const v = i * n + j;
      idx.push(v, v + n, v + 1, v + 1, v + n, v + n + 1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
};

const Palpebra: React.FC<{
  lado: 1 | -1;
  escala: Vec3;
  s: number;
  cor: string;
}> = ({ lado, escala, s, cor }) => {
  const a = OLHO_RAIO * escala[0] * PALPEBRA_FOLGA_XY;
  const b = OLHO_RAIO * escala[1] * PALPEBRA_FOLGA_XY;
  const c = OLHO_RAIO * escala[2] * PALPEBRA_SALIENCIA_Z;
  const cobertura = SOMBRIO_MAXIMO.palpebra.cobertura * s;
  // Borda no centro: desce `cobertura` da altura do olho a partir do topo.
  const yBorda = b * (1 - 2 * cobertura);
  // O canto de dentro (lado do nariz) desce: para o olho em +X, x local < 0.
  const inclinacao = lado * Math.tan(SOMBRIO_MAXIMO.palpebra.inclinacao * s);
  const geo = useGeometria(
    () => criarPalpebra(a, b, c, yBorda, inclinacao),
    [a, b, c, yBorda, inclinacao],
  );
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color={cor} side={DoubleSide} toneMapped={false} />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// Sobrancelha (sombrio): faixa preta fina na esfera, acima do olho, descendo
// em direcao ao centro do rosto. Cresce a partir do meio (comprimento 0 em s = 0).
// ---------------------------------------------------------------------------
const Sobrancelha: React.FC<{ lado: 1 | -1; e: Expressao; s: number }> = ({
  lado,
  e,
  s,
}) => {
  const S = SOMBRIO_MAXIMO.sobrancelha;
  const meio = lado * OLHO_LON;
  // s^0.7: em valores baixos (ex. 0.15) ja e um traco curto legivel, e nao
  // um pontinho; continua continua e vale 0 em s = 0.
  const meioComprimento = (S.comprimento * Math.pow(s, 0.7)) / 2;
  // Topo do olho em lat (aprox. altura do elipsoide / raio da cabeca).
  const topoOlho = OLHO_LAT + (OLHO_RAIO * e.olhoEscala[1]) / CABECA_RAIO;
  const latMeio = topoOlho + S.folga;
  const geo = useGeometria(
    () =>
      criarFaixaNaEsfera(
        meio - meioComprimento,
        meio + meioComprimento,
        8,
        // sobe para fora (|lon| maior), desce para o centro
        (lon) => latMeio + S.inclinacao * (Math.abs(lon) - OLHO_LON) - S.espessura / 2,
        (lon) => latMeio + S.inclinacao * (Math.abs(lon) - OLHO_LON) + S.espessura / 2,
        CABECA_RAIO + 0.008,
      ),
    [meio, meioComprimento, latMeio],
  );
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial
        color={PALETA.preto}
        side={DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// Olho: esfera preta achatada, brilho amarelo. Nunca pisca.
// Com sombrio: palpebra de cima estatica na cor do rosto.
// ---------------------------------------------------------------------------
const Olho: React.FC<{
  lon: number;
  e: Expressao;
  s: number;
  corRosto: string;
}> = ({ lon, e, s, corRosto }) => {
  const [ex, ey, ez] = e.olhoEscala;
  const r = OLHO_RAIO;
  const bx = e.brilhoOffset[0] * ex; // mesmo lado nos dois olhos (luz unica)
  const by = e.brilhoOffset[1] * ey;
  return (
    <NaEsfera r={CABECA_RAIO - 0.01} lon={lon} lat={OLHO_LAT}>
      <mesh scale={[r * ex, r * ey, r * ez]}>
        <sphereGeometry args={[1, 24, 16]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      {e.brilhoRaio > 1e-5 ? (
        <mesh position={[bx, by, r * ez * 0.92]} scale={[1, 1, 0.4]}>
          <sphereGeometry args={[e.brilhoRaio, 12, 8]} />
          <Mat cor={PALETA.amarelo} />
        </mesh>
      ) : null}
      {s > 0 ? (
        <Palpebra
          lado={lon > 0 ? 1 : -1}
          escala={e.olhoEscala}
          s={s}
          cor={corRosto}
        />
      ) : null}
    </NaEsfera>
  );
};

// ---------------------------------------------------------------------------
// Orelha: capsula amarela com interior azul-marinho. Pode ter a ponta dobrada.
// ---------------------------------------------------------------------------
const Orelha: React.FC<{ lado: 1 | -1; dobra: number; cor: string }> = ({
  lado,
  dobra,
  cor,
}) => {
  const base = ORELHA_COMPRIMENTO * 0.55;
  const ponta = ORELHA_COMPRIMENTO - base;
  const interior = (comprimento: number): React.ReactNode => (
    <Capsula
      raio={ORELHA_RAIO * 0.55}
      comprimento={comprimento * 0.85}
      cor={PALETA.azulMarinho}
      position={[0, 0, ORELHA_RAIO * 0.9]}
      scale={[1, 1, 0.45]}
      contorno={0}
    />
  );
  return (
    <group
      position={[lado * ORELHA_BASE[0], ORELHA_BASE[1], ORELHA_BASE[2]]}
      rotation={[0, 0, -lado * ORELHA_ABERTURA]}
    >
      <group>
        <group position={[0, base / 2, 0]}>
          <Capsula raio={ORELHA_RAIO} comprimento={base} cor={cor} />
          {interior(base)}
        </group>
        <group position={[0, base, 0]} rotation={[dobra, 0, 0]}>
          <group position={[0, ponta / 2 + ORELHA_RAIO * 0.3, 0]}>
            <Capsula raio={ORELHA_RAIO} comprimento={ponta} cor={cor} />
            {interior(ponta)}
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Braco: capsula do ombro ate a mao + mao (elipsoide alinhada a camera).
// A pose e dada pelas posicoes do ombro e da mao (ja calculadas).
// ---------------------------------------------------------------------------
type PoseBraco = { ombro: Vec3; mao: Vec3; maoSemiEixos: Vec3 };

const EIXO_Y = new Vector3(0, 1, 0);

const Braco: React.FC<{ pose: PoseBraco }> = ({ pose }) => {
  const { ombro, mao, maoSemiEixos } = pose;
  const d = new Vector3(mao[0] - ombro[0], mao[1] - ombro[1], mao[2] - ombro[2]);
  const distancia = Math.max(1e-6, d.length());
  d.divideScalar(distancia);
  // O braco termina onde terminava no modelo original (mao um pouco alem da ponta).
  const comprimento = Math.max(1e-3, distancia - BRACO_RAIO * 0.6);
  const q = new Quaternion().setFromUnitVectors(EIXO_Y, d);
  return (
    <group>
      <group
        position={[
          ombro[0] + (d.x * comprimento) / 2,
          ombro[1] + (d.y * comprimento) / 2,
          ombro[2] + (d.z * comprimento) / 2,
        ]}
        quaternion={[q.x, q.y, q.z, q.w]}
      >
        <Capsula
          raio={BRACO_RAIO}
          comprimento={comprimento}
          cor={PALETA.amarelo}
        />
      </group>
      <Elipsoide semiEixos={maoSemiEixos} cor={PALETA.amarelo} position={mao} />
    </group>
  );
};

// Capsula do centro `a` ao centro `b` (pontas esfericas centradas em a e b).
const Segmento: React.FC<{ a: Vec3; b: Vec3; raio: number }> = ({ a, b, raio }) => {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const comprimento = Math.max(1e-6, d.length());
  d.divideScalar(comprimento);
  const q = new Quaternion().setFromUnitVectors(EIXO_Y, d);
  return (
    <group
      position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]}
      quaternion={[q.x, q.y, q.z, q.w]}
    >
      <Capsula raio={raio} comprimento={comprimento} cor={PALETA.amarelo} />
    </group>
  );
};

// Pernas sentado (origem no assento): coxa -> canela -> pe.
const PernasSentado: React.FC = () => (
  <>
    {([1, -1] as const).map((lado) => {
      const m = (v: Vec3): Vec3 => [lado * v[0], v[1], v[2]];
      return (
        <group key={`pernaSentado${lado}`}>
          <Segmento a={m(SENTADO_QUADRIL)} b={m(SENTADO_JOELHO)} raio={PERNA_RAIO} />
          <Segmento a={m(SENTADO_JOELHO)} b={m(SENTADO_TORNOZELO)} raio={PERNA_RAIO} />
          <Elipsoide
            semiEixos={PE_TAMANHO}
            cor={PALETA.amarelo}
            position={[
              lado * SENTADO_TORNOZELO[0],
              SENTADO_TORNOZELO[1] + PE_OFFSET[0],
              SENTADO_TORNOZELO[2] + PE_OFFSET[1],
            ]}
          />
        </group>
      );
    })}
  </>
);

// ---------------------------------------------------------------------------
// Poses dos bracos (geometria pura, sem tempo)
// ---------------------------------------------------------------------------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// Avanco em z sai rapido no inicio do gesto, para o braco ir logo pra frente
// do corpo/cabeca antes de cruzar a silhueta deles.
const saidaRapida = (w: number) => 1 - (1 - w) * (1 - w);
const MAO_NORMAL: Vec3 = [MAO_RAIO, MAO_RAIO, MAO_RAIO];

/** Pose base: braco reto girado `angulo` no plano frontal (como no aceno). */
const poseBase = (lado: 1 | -1, angulo: number): PoseBraco => ({
  ombro: [lado * OMBRO_X, OMBRO_Y, 0],
  mao: [
    lado * (OMBRO_X + MAO_ALCANCE * Math.sin(angulo)),
    OMBRO_Y - MAO_ALCANCE * Math.cos(angulo),
    0,
  ],
  maoSemiEixos: MAO_NORMAL,
});

/** Leva uma pose ate as palmas (mao em linha reta; z avanca rapido). */
const aplicarPalmas = (
  pose: PoseBraco,
  lado: 1 | -1,
  peso: number,
  abertura: number,
): PoseBraco => {
  if (peso <= 0) return pose;
  const z = saidaRapida(peso);
  const alvoX = lado * lerp(PALMAS_X_FECHADA, PALMAS_X_ABERTA, abertura);
  return {
    ombro: [pose.ombro[0], pose.ombro[1], lerp(pose.ombro[2], OMBRO_Z_GESTO, z)],
    mao: [
      lerp(pose.mao[0], alvoX, peso),
      lerp(pose.mao[1], PALMAS_Y, peso),
      lerp(pose.mao[2], PALMAS_Z, z),
    ],
    maoSemiEixos: pose.maoSemiEixos,
  };
};

/** Centro do olho (lado +1 = esquerdo, +X) no espaco do corpo, com a cabeca inclinada. */
const centroOlho = (lado: 1 | -1, inclinacao: number): [number, number] => {
  const r = CABECA_RAIO - 0.01; // mesmo raio usado em <Olho>
  const lon = lado * OLHO_LON;
  const x = r * Math.cos(OLHO_LAT) * Math.sin(lon) * CABECA_ESCALA[0];
  const y = r * Math.sin(OLHO_LAT) * CABECA_ESCALA[1] + CABECA_ALTURA;
  const c = Math.cos(inclinacao);
  const s = Math.sin(inclinacao);
  return [x * c - y * s, PESCOCO_Y + x * s + y * c];
};

/**
 * Leva uma pose ate "maos nos olhos". A mao sobe pela lateral e entra no olho
 * (curva de Bezier com controle em (x inicial, y do olho)), cresce e achata;
 * ombro e mao avancam em z para ficar na frente do rosto.
 */
const aplicarMaosNosOlhos = (
  pose: PoseBraco,
  lado: 1 | -1,
  peso: number,
  inclinacao: number,
): PoseBraco => {
  if (peso <= 0) return pose;
  const [ox, oy] = centroOlho(lado, inclinacao);
  const [x0, y0, z0] = pose.mao;
  const u = peso;
  const a = (1 - u) * (1 - u);
  const b = 2 * u * (1 - u);
  const c = u * u;
  const z = saidaRapida(peso);
  const raioOlhos = MAO_RAIO * MAO_OLHOS_ESCALA;
  const zOlhos = MAO_OLHOS_Z + (lado === 1 ? MAO_OLHOS_Z_ESQUERDA : 0);
  return {
    ombro: [pose.ombro[0], pose.ombro[1], lerp(pose.ombro[2], OMBRO_Z_GESTO, z)],
    mao: [a * x0 + b * x0 + c * ox, a * y0 + b * oy + c * oy, lerp(z0, zOlhos, z)],
    maoSemiEixos: [
      lerp(pose.maoSemiEixos[0], raioOlhos, peso),
      lerp(pose.maoSemiEixos[1], raioOlhos, peso),
      lerp(pose.maoSemiEixos[2], MAO_RAIO * MAO_OLHOS_ACHATAMENTO, peso),
    ],
  };
};

// ---------------------------------------------------------------------------
// Mascote
// ---------------------------------------------------------------------------
export const MascoteCoelho: React.FC<MascoteCoelhoProps> = ({
  pose = "empe",
  expressao = "neutra",
  inclinacaoCabeca = 0,
  acao = "parado",
  progresso = 0,
  anguloBracoDireito,
  anguloBracoEsquerdo,
  pesoPalmas = 0,
  aberturaPalmas = 0,
  pesoMaosNosOlhos,
  deslocamentoY = 0,
  alturaPulo = 0,
  anguloBalanco = 0,
  sombrio = 0,
  position,
  rotation,
  scale,
}) => {
  const s = clamp01(sombrio);
  const e = expressaoSombria(EXPRESSOES[expressao], s);
  const corRosto = corRostoSombrio(s);
  const inclinacao = clamp01(inclinacaoCabeca) * INCLINACAO_MAX;
  const p = clamp01(progresso);

  // Braco direito do mascote (lado -X, ja que ele olha para +Z).
  // Sem logica de tempo aqui: ou vem o angulo pronto, ou a pose de `acao`.
  const anguloAceno =
    anguloBracoDireito ??
    (acao === "acenando"
      ? BRACO_ABERTURA + p * (BRACO_LEVANTADO - BRACO_ABERTURA)
      : BRACO_ABERTURA);
  const pesoOlhos = clamp01(
    pesoMaosNosOlhos ?? (acao === "maosNosOlhos" ? p : 0),
  );
  const palmas = clamp01(pesoPalmas);
  const abertura = clamp01(aberturaPalmas);

  // Pose de cada braco, em camadas: base (angulo) -> palmas -> maos nos olhos.
  // A camada de cima vence quando o peso dela chega a 1.
  const poseBraco = (lado: 1 | -1, angulo: number) =>
    aplicarMaosNosOlhos(
      aplicarPalmas(poseBase(lado, angulo), lado, palmas, abertura),
      lado,
      pesoOlhos,
      inclinacao,
    );

  const sentado = pose === "sentado";

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sentado: pernas fora do balanco (ficam apoiadas). */}
      {sentado ? <PernasSentado /> : null}
      {/* Pulo: o mascote inteiro sobe (pes saem do chao). Balanco: pivo na origem (pes ou assento). */}
      <group
        position={[0, sentado ? 0 : alturaPulo, 0]}
        rotation={[0, 0, anguloBalanco]}
      >
        {/* Pernas e pes (em pe) */}
        {sentado ? null : ([1, -1] as const).map((lado) => (
          <group key={`perna${lado}`}>
            <Capsula
              raio={PERNA_RAIO}
              comprimento={PERNA_COMPRIMENTO}
              cor={PALETA.amarelo}
              position={[lado * PERNA_X, PERNA_Y, 0]}
            />
            <Elipsoide
              semiEixos={PE_TAMANHO}
              cor={PALETA.amarelo}
              position={[lado * PERNA_X, PE_TAMANHO[1], 0.08]}
            />
          </group>
        ))}

        {/* Respiracao: corpo, bracos e cabeca sobem; pernas e pes ficam. */}
        {/* Sentado: o tronco desce ALTURA_ASSENTO_EM_PE (assento vai para y = 0). */}
        <group
          position={[
            0,
            deslocamentoY - (sentado ? ALTURA_ASSENTO_EM_PE : 0),
            0,
          ]}
        >
          {/* Corpo, barriga e rabo */}
          <Capsula
            raio={CORPO_RAIO}
            comprimento={CORPO_COMPRIMENTO}
            cor={PALETA.amarelo}
            position={[0, CORPO_Y, 0]}
          />
          <Elipsoide
            semiEixos={BARRIGA_TAMANHO}
            cor={PALETA.azulMarinho}
            position={[
              0,
              CORPO_Y - 0.05,
              CORPO_RAIO - BARRIGA_TAMANHO[2] * 0.4,
            ]}
          />
          <Elipsoide
            semiEixos={[RABO_RAIO, RABO_RAIO, RABO_RAIO]}
            cor={PALETA.amarelo}
            position={[0, CORPO_Y - 0.35, -CORPO_RAIO]}
          />

          {/* Bracos */}
          <Braco
            pose={poseBraco(1, anguloBracoEsquerdo ?? BRACO_ABERTURA)}
          />
          <Braco pose={poseBraco(-1, anguloAceno)} />

          {/* Cabeca (pivo no pescoco) */}
          <group position={[0, PESCOCO_Y, 0]} rotation={[0, 0, inclinacao]}>
            <group position={[0, CABECA_ALTURA, 0]} scale={CABECA_ESCALA}>
              <Elipsoide
                semiEixos={[CABECA_RAIO, CABECA_RAIO, CABECA_RAIO]}
                cor={corRosto}
              />
              <Orelha lado={1} dobra={0} cor={corRosto} />
              <Orelha lado={-1} dobra={ORELHA_DOBRA} cor={corRosto} />
              <Olho lon={OLHO_LON} e={e} s={s} corRosto={corRosto} />
              <Olho lon={-OLHO_LON} e={e} s={s} corRosto={corRosto} />
              {s > 0 ? (
                <>
                  <Sobrancelha lado={1} e={e} s={s} />
                  <Sobrancelha lado={-1} e={e} s={s} />
                </>
              ) : null}
              <NaEsfera r={CABECA_RAIO} lon={0} lat={NARIZ_LAT}>
                <Elipsoide
                  semiEixos={NARIZ_TAMANHO}
                  cor={PALETA.azulMarinho}
                  contorno={0.015}
                />
              </NaEsfera>
              <Boca e={e} s={s} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
