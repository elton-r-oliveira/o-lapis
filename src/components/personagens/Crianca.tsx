import React from "react";
import { BackSide, Euler, Quaternion, Vector3 } from "three";
import { PALETA } from "../paleta";

// Crianca sentada no sofa, vista DE COSTAS, assistindo TV com a mao no rosto.
// Origem na BASE do tronco (contato com o assento). Olha para -Z; a camera fica
// em +Z e ve as costas. +X = direita da tela, -X = esquerda (lado do abajur).
// Materiais flat (MeshBasicMaterial) com contorno preto por casco invertido
// (mesmo estilo do MascoteCoelho). O unico amarelo e um aro de luz fino no
// lado esquerdo (casco deslocado para -X, sem gradiente).
// Expressoes sao lidas pela POSTURA (cabeca/ombros/mao), ja que o rosto nao aparece.

type Vec3 = [number, number, number];

export type ExpressaoCrianca = "atenta" | "sonolenta" | "assustada" | "hipnotizada";
export type AcaoCrianca = "parada" | "respirando" | "tirandoMao";

export type CriancaProps = {
  /** Postura legivel de costas. Padrao 'atenta' = referencia (mao no rosto, assistindo). */
  expressao?: ExpressaoCrianca;
  acao?: AcaoCrianca;
  /** Progresso da acao, 0 a 1. Clamp aplicado. */
  progresso?: number;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
};

// ---------------------------------------------------------------------------
// Proporcoes fixas (iguais em todas as cenas)
// ---------------------------------------------------------------------------
const CONTORNO = 0.022;
/**
 * Aro de luz: copia da forma (mesmo tamanho do corpo, por tras dele) deslocada
 * para o lado do abajur (-X, um pouco acima). So aparece onde sai da silhueta:
 * um crescente amarelo fino colado no corpo, dentro/por cima do contorno preto.
 */
const ARO: Vec3 = [-0.032, 0.01, 0];

const QUADRIL_SEMI: Vec3 = [0.33, 0.13, 0.25];
const QUADRIL_Y = 0.06;

const TRONCO_SEMI: Vec3 = [0.35, 0.44, 0.23];
const TRONCO_Y = 0.38;

// Linha dos ombros: capsula horizontal. Largura total = 2*(OMBRO_MEIO + OMBRO_RAIO) ~ 0.9
const OMBRO_RAIO = 0.13;
const OMBRO_MEIO = 0.31; // meio comprimento da parte reta
const OMBRO_Y = 0.66;
const ARTICULACAO_OMBRO_X = 0.33;
const ARTICULACAO_OMBRO_Y = 0.63;

const PESCOCO_Y = 0.78; // pivo da cabeca
const PESCOCO_RAIO = 0.085;
const GOLA_RAIO = 0.105;
const GOLA_TUBO = 0.024;

const CABECA_RAIO = 0.28;
const CABECA_ALTURA = 0.22; // centro da cabeca acima do pivo
// Cabelo: esfera um pouco maior, deslocada para cima e para tras (+Z):
// cobre nuca, topo e franja; o rosto (frente, -Z) e o queixo ficam de fora.
const CABELO_RAIO = 0.295;
const CABELO_OFFSET: Vec3 = [0, 0.022, 0.03];
const TOPETE_SEMI: Vec3 = [0.05, 0.085, 0.04];

const ORELHA_SEMI: Vec3 = [0.045, 0.07, 0.035];
const ORELHA_POS: Vec3 = [0.285, -0.03, -0.02]; // relativo ao centro da cabeca

const BRACO_RAIO = 0.072;
const MANGA_RAIO = 0.098;
const ANTEBRACO_RAIO = 0.064;
const MAO_SEMI: Vec3 = [0.072, 0.095, 0.06];

// Braco da mao no rosto (+X): cotovelo apoiado mais baixo, pra fora e a frente.
const COTOVELO_DIR: Vec3 = [0.6, 0.33, -0.1];
// Ponto da bochecha, relativo ao centro da cabeca (no referencial da cabeca).
const BOCHECHA: Vec3 = [0.35, -0.12, -0.04];
// Braco abaixado (-X), quase todo escondido pelo sofa.
const COTOVELO_ESQ: Vec3 = [-0.42, 0.33, -0.08];
const MAO_ESQ: Vec3 = [-0.3, 0.2, -0.36];

/** Altura da base do tronco ao topo do cabelo, calculada das proporcoes. */
export const ALTURA_CRIANCA = PESCOCO_Y + CABECA_ALTURA + CABELO_OFFSET[1] + CABELO_RAIO;

/**
 * Proporcoes da crianca (origem na base do tronco, no assento), para outros
 * desenhos da MESMA crianca (ex.: SilhuetaCrianca) usarem os mesmos numeros.
 * Coordenadas do ponto de vista de costas (+X = direita da tela vista de costas).
 */
export const PROPORCOES_CRIANCA = {
  quadrilSemi: QUADRIL_SEMI,
  quadrilY: QUADRIL_Y,
  troncoSemi: TRONCO_SEMI,
  troncoY: TRONCO_Y,
  ombroRaio: OMBRO_RAIO,
  ombroMeio: OMBRO_MEIO,
  ombroY: OMBRO_Y,
  articulacaoOmbro: [ARTICULACAO_OMBRO_X, ARTICULACAO_OMBRO_Y] as const,
  pescocoY: PESCOCO_Y,
  pescocoRaio: PESCOCO_RAIO,
  cabecaRaio: CABECA_RAIO,
  cabecaAltura: CABECA_ALTURA,
  cabeloRaio: CABELO_RAIO,
  cabeloOffset: CABELO_OFFSET,
  topeteSemi: TOPETE_SEMI,
  orelhaSemi: ORELHA_SEMI,
  orelhaPos: ORELHA_POS,
  bracoRaio: BRACO_RAIO,
  mangaRaio: MANGA_RAIO,
  antebracoRaio: ANTEBRACO_RAIO,
  maoSemi: MAO_SEMI,
} as const;

// ---------------------------------------------------------------------------
// Posturas (expressoes de costas)
// ---------------------------------------------------------------------------
type Postura = {
  tronco: number; // rad; + inclina para frente (para a TV, -Z)
  ombros: number; // deslocamento vertical dos ombros
  cabecaY: number; // deslocamento vertical do pivo da cabeca
  cabecaAvanco: number; // deslocamento do pivo em Z (- = para frente)
  cabecaPitch: number; // rad; + cabeca cai para frente
  cabecaRoll: number; // rad; + cabeca tomba para +X (para a mao)
  maoNoRosto: number; // 0..1
  maoFora: Vec3; // onde a mao direita fica quando sai do rosto
};

const POSTURAS: Record<ExpressaoCrianca, Postura> = {
  // Referencia: cabeca apoiada de leve na mao, ombros relaxados.
  atenta: {
    tronco: 0.04,
    ombros: 0,
    cabecaY: 0,
    cabecaAvanco: 0,
    cabecaPitch: 0.06,
    cabecaRoll: 0.13,
    maoNoRosto: 1,
    maoFora: [0.46, 0.36, -0.5],
  },
  // Cabeca pesa na mao: tomba bem mais e cai para frente; ombros murcham.
  sonolenta: {
    tronco: 0.02,
    ombros: -0.045,
    cabecaY: -0.04,
    cabecaAvanco: -0.02,
    cabecaPitch: 0.36,
    cabecaRoll: 0.42,
    maoNoRosto: 1,
    maoFora: [0.46, 0.36, -0.5],
  },
  // Recua para tras (para a camera), ombros sobem ate as orelhas, cabeca reta;
  // a mao sai do rosto e vai para o peito (some da silhueta da cabeca).
  assustada: {
    tronco: -0.14,
    ombros: 0.075,
    cabecaY: -0.015,
    cabecaAvanco: 0.02,
    cabecaPitch: -0.12,
    cabecaRoll: 0,
    maoNoRosto: 0,
    maoFora: [0.16, 0.62, -0.3],
  },
  // Inclina para a TV, cabeca perfeitamente reta e erguida, mao largada no braco do sofa.
  hipnotizada: {
    tronco: 0.24,
    ombros: 0,
    cabecaY: 0.01,
    cabecaAvanco: -0.04,
    cabecaPitch: -0.22,
    cabecaRoll: 0,
    maoNoRosto: 0,
    maoFora: [0.46, 0.36, -0.5],
  },
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// ---------------------------------------------------------------------------
// Primitivas flat com contorno e aro de luz
// ---------------------------------------------------------------------------
const Mat: React.FC<{ cor: string }> = ({ cor }) => (
  <meshBasicMaterial color={cor} toneMapped={false} />
);
const MatContorno: React.FC = () => (
  <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
);
// Casco amarelo (faces de tras) do tamanho do corpo: o corpo sempre o cobre,
// exceto no crescente que sai para -X.
const MatAro: React.FC = () => (
  <meshBasicMaterial color={PALETA.amarelo} side={BackSide} toneMapped={false} />
);

const Elipsoide: React.FC<{
  semiEixos: Vec3;
  cor: string;
  position?: Vec3;
  quaternion?: Quaternion;
  contorno?: number;
  aro?: boolean;
}> = ({ semiEixos, cor, position, quaternion, contorno = CONTORNO, aro = false }) => {
  const casco: Vec3 = [
    semiEixos[0] + contorno,
    semiEixos[1] + contorno,
    semiEixos[2] + contorno,
  ];
  return (
    <group position={position}>
      <group quaternion={quaternion}>
        <mesh scale={semiEixos}>
          <sphereGeometry args={[1, 32, 20]} />
          <Mat cor={cor} />
        </mesh>
        {contorno > 0 ? (
          <mesh scale={casco}>
            <sphereGeometry args={[1, 32, 20]} />
            <MatContorno />
          </mesh>
        ) : null}
      </group>
      {aro ? (
        <group position={ARO} quaternion={quaternion}>
          <mesh scale={semiEixos}>
            <sphereGeometry args={[1, 32, 20]} />
            <MatAro />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// Capsula entre dois pontos (membros, linha dos ombros).
const EIXO_Y = new Vector3(0, 1, 0);
const Segmento: React.FC<{
  de: Vec3;
  ate: Vec3;
  raio: number;
  cor: string;
  aro?: boolean;
}> = ({ de, ate, raio, cor, aro = false }) => {
  const a = new Vector3(...de);
  const b = new Vector3(...ate);
  const dir = b.clone().sub(a);
  const comprimento = Math.max(0.0001, dir.length());
  const q = new Quaternion().setFromUnitVectors(EIXO_Y, dir.normalize());
  const meio = a.add(b).multiplyScalar(0.5);
  const pos: Vec3 = [meio.x, meio.y, meio.z];
  return (
    <group position={pos}>
      <group quaternion={q}>
        <mesh>
          <capsuleGeometry args={[raio, comprimento, 8, 20]} />
          <Mat cor={cor} />
        </mesh>
        <mesh>
          <capsuleGeometry args={[raio + CONTORNO, comprimento, 8, 20]} />
          <MatContorno />
        </mesh>
      </group>
      {aro ? (
        <group position={ARO} quaternion={q}>
          <mesh>
            <capsuleGeometry args={[raio, comprimento, 8, 20]} />
            <MatAro />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// Braco: ombro -> cotovelo (manga curta na metade de cima) -> mao.
const Braco: React.FC<{
  ombro: Vec3;
  cotovelo: Vec3;
  mao: Vec3;
  aro?: boolean;
}> = ({ ombro, cotovelo, mao, aro = false }) => {
  const dirAnte = new Vector3(...mao).sub(new Vector3(...cotovelo));
  const dist = dirAnte.length();
  dirAnte.normalize();
  const pulso = new Vector3(...cotovelo).addScaledVector(dirAnte, Math.max(0, dist - MAO_SEMI[1] * 0.8));
  const qMao = new Quaternion().setFromUnitVectors(EIXO_Y, dirAnte);
  const fimManga = lerp3(ombro, cotovelo, 0.5);
  return (
    <group>
      <Segmento de={ombro} ate={cotovelo} raio={BRACO_RAIO} cor={PALETA.azulMarinho} aro={aro} />
      <Segmento de={ombro} ate={fimManga} raio={MANGA_RAIO} cor={PALETA.azulMarinhoClaro} aro={aro} />
      <Segmento
        de={cotovelo}
        ate={[pulso.x, pulso.y, pulso.z]}
        raio={ANTEBRACO_RAIO}
        cor={PALETA.azulMarinho}
        aro={aro}
      />
      <Elipsoide semiEixos={MAO_SEMI} cor={PALETA.azulMarinho} position={mao} quaternion={qMao} aro={aro} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// Crianca
// ---------------------------------------------------------------------------
export const Crianca: React.FC<CriancaProps> = ({
  expressao = "atenta",
  acao = "parada",
  progresso = 0,
  position,
  rotation,
  scale,
}) => {
  const base = POSTURAS[expressao];
  const p = clamp01(progresso);

  let ombros = base.ombros;
  let cabecaY = base.cabecaY;
  let maoNoRosto = base.maoNoRosto;
  let roll = base.cabecaRoll;
  let pitch = base.cabecaPitch;
  if (acao === "respirando") {
    // dois ciclos de respiracao lentos ao longo do progresso
    const r = Math.sin(p * Math.PI * 2 * 2) * 0.012;
    ombros += r;
    cabecaY += r * 0.8;
  } else if (acao === "tirandoMao") {
    // a mao sai do rosto e a cabeca, sem apoio, se endireita
    const t = suave(p);
    maoNoRosto *= 1 - t;
    roll *= 1 - t;
    pitch *= 1 - t * 0.6;
  }

  // Pivo e orientacao da cabeca (no referencial do tronco).
  const pivo: Vec3 = [0, PESCOCO_Y + cabecaY, base.cabecaAvanco];
  const rotCabeca: Vec3 = [-pitch, 0, -roll];
  const bochecha = new Vector3(
    BOCHECHA[0],
    CABECA_ALTURA + BOCHECHA[1],
    BOCHECHA[2],
  )
    .applyEuler(new Euler(...rotCabeca))
    .add(new Vector3(...pivo));
  const maoDir = lerp3(base.maoFora, [bochecha.x, bochecha.y, bochecha.z], maoNoRosto);

  const ombroDir: Vec3 = [ARTICULACAO_OMBRO_X, ARTICULACAO_OMBRO_Y + ombros, 0];
  const ombroEsq: Vec3 = [-ARTICULACAO_OMBRO_X, ARTICULACAO_OMBRO_Y + ombros, 0];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Comeco do quadril (fica no assento) */}
      <Elipsoide semiEixos={QUADRIL_SEMI} cor={PALETA.azulMarinho} position={[0, QUADRIL_Y, 0]} />

      {/* Tudo acima do quadril inclina a partir da base */}
      <group rotation={[-base.tronco, 0, 0]}>
        <Elipsoide
          semiEixos={TRONCO_SEMI}
          cor={PALETA.azulMarinhoClaro}
          position={[0, TRONCO_Y, 0]}
          aro
        />
        <Segmento
          de={[-OMBRO_MEIO, OMBRO_Y + ombros, 0]}
          ate={[OMBRO_MEIO, OMBRO_Y + ombros, 0]}
          raio={OMBRO_RAIO}
          cor={PALETA.azulMarinhoClaro}
          aro
        />

        {/* Pescoco e gola */}
        <group position={[0, PESCOCO_Y - 0.02, 0]}>
          <mesh>
            <cylinderGeometry args={[PESCOCO_RAIO, PESCOCO_RAIO, 0.16, 20]} />
            <Mat cor={PALETA.azulMarinho} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[PESCOCO_RAIO + CONTORNO, PESCOCO_RAIO + CONTORNO, 0.16, 20]} />
            <MatContorno />
          </mesh>
          <mesh position={[0, -0.03 + ombros * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[GOLA_RAIO, GOLA_TUBO, 10, 32]} />
            <Mat cor={PALETA.azulMarinho} />
          </mesh>
        </group>

        {/* Bracos: direito (+X) com a mao no rosto; esquerdo (-X) abaixado */}
        <Braco ombro={ombroDir} cotovelo={COTOVELO_DIR} mao={maoDir} />
        <Braco ombro={ombroEsq} cotovelo={COTOVELO_ESQ} mao={MAO_ESQ} />

        {/* Cabeca */}
        <group position={pivo} rotation={rotCabeca}>
          <group position={[0, CABECA_ALTURA, 0]}>
            <Elipsoide
              semiEixos={[CABECA_RAIO, CABECA_RAIO, CABECA_RAIO]}
              cor={PALETA.azulMarinho}
            />
            {([1, -1] as const).map((lado) => (
              <Elipsoide
                key={lado}
                semiEixos={ORELHA_SEMI}
                cor={PALETA.azulMarinho}
                position={[lado * ORELHA_POS[0], ORELHA_POS[1], ORELHA_POS[2]]}
                aro={lado === -1}
              />
            ))}
            <Elipsoide
              semiEixos={[CABELO_RAIO, CABELO_RAIO, CABELO_RAIO]}
              cor={PALETA.preto}
              position={CABELO_OFFSET}
              aro
            />
            {/* Topete no cocuruto */}
            <Elipsoide
              semiEixos={TOPETE_SEMI}
              cor={PALETA.preto}
              position={[0.06, CABELO_OFFSET[1] + CABELO_RAIO * 0.93, CABELO_OFFSET[2] + 0.07]}
              quaternion={new Quaternion().setFromEuler(new Euler(0.5, 0, -0.5))}
              aro
            />
          </group>
        </group>
      </group>
    </group>
  );
};
