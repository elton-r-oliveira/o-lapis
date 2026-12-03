import React, { useMemo } from "react";
import { BackSide, DoubleSide, Shape } from "three";
import { PALETA } from "../paleta";
import { ProgramaInfantil } from "../tela/ProgramaInfantil";
import { TVTubo } from "./TVTubo";

// Sala onde a crianca assiste TV (sem a crianca).
// Elementos, e so estes: TV de tubo ligada sobre um movel baixo, videocassete e
// fitas VHS no nicho do movel, abajur de pe com luz amarela no canto esquerdo,
// sofa (encosto/braco em primeiro plano) e parede/chao minimos.
//
// IMPORTANTE: a TV fica na ORIGEM, sem transformacao, porque o recorte da tela
// do TVTubo usa planos em coordenadas de mundo. A sala e montada em volta dela;
// nao aplique position/rotation/scale no <Sala/>.
// Amarelo so como luz do abajur e brilho da tela (aro atras da TV; some com
// tvDesligada).

type Vec3 = [number, number, number];

const CONTORNO = 0.035;

// ---- Layout (coordenadas de mundo; TV com centro na origem, tela para +Z) ----
const Y_CHAO = -2.9;
const Z_PAREDE = -2.4;

// Movel baixo (rack) sob a TV
const MOVEL_X = 0;
const MOVEL_L = 3.0;
const MOVEL_P = 1.9;
const MOVEL_TOPO = -1.55; // pes da TV encostam aqui
const TAMPO_E = 0.12;
const BASE_TOPO = -2.35; // prateleira de baixo do nicho
const PE_ALTURA = 0.14;

// Sofa
const ASSENTO_Y = -2.05;
const CRIANCA_X = -1.1;
const SOFA_Z = 4.3;

// Abajur
const ABAJUR_X = -2.55;
const ABAJUR_Z = -1.3;
const ABAJUR_CUPULA_Y = 0; // base da cupula (mundo)

// ---- Medidas LOCAIS dos moveis reutilizaveis (origem no chao) ----
const MOVEL_TOPO_L = MOVEL_TOPO - Y_CHAO; // 1.35
const BASE_TOPO_L = BASE_TOPO - Y_CHAO; // 0.55
const ASSENTO_L = ASSENTO_Y - Y_CHAO; // 0.85
const CUPULA_BASE_L = ABAJUR_CUPULA_Y - Y_CHAO; // 2.9

/** Transformacao opcional dos moveis reutilizaveis (Sofa, Abajur, Movel). */
export type TransformMovel = {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
};

/**
 * Extensao (coordenadas LOCAIS, com contornos) de cada movel reutilizavel:
 * y = [chao, topo], z = [tras, frente]. Serve para quem achata o movel numa
 * fatia fina de Z (ex.: CenarioTela "sala"). Atualize se mudar a geometria.
 */
export const EXTENSAO_MOVEIS = {
  sofa: { y: [0, 1.31], z: [-0.81, 0.86] },
  abajur: { y: [0, 3.69], z: [-1.18, 1.18] }, // sem a mancha no chao: z [-0.69, 0.69]
  movel: { y: [0, 1.39], z: [-0.985, 1.02] },
  /** Sofa com `bracos="dois"` (inteiro, origem no centro): x = [-1.29, 1.29]. */
  sofaDois: { y: [0, 1.31], z: [-0.81, 0.86] },
} as const;

/** Base do tronco da crianca, sentada no sofa, de costas para a camera (olhando -Z). */
export const ASSENTO_CRIANCA: Vec3 = [CRIANCA_X, ASSENTO_Y, SOFA_Z];

/** Camera fixa que enquadra a sala em 9:16 (crianca embaixo a esquerda, TV em cima a direita). */
export const CAMERA_SALA = {
  posicao: [0.28, -1.13, 10.5] as Vec3,
  alvo: [-0.72, -0.96, 0] as Vec3,
  fov: 44,
};

// Caixa com contorno preto (casco invertido levemente maior).
const Caixa: React.FC<{
  tamanho: Vec3;
  position?: Vec3;
  cor: string;
  corLados?: string;
  contorno?: number;
}> = ({ tamanho, position, cor, corLados, contorno = CONTORNO }) => {
  const [w, h, d] = tamanho;
  const lados = corLados ?? cor;
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        {/* ordem das faces: +x, -x, +y, -y, +z, -z */}
        <meshBasicMaterial attach="material-0" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-1" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-2" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-3" color={lados} toneMapped={false} />
        <meshBasicMaterial attach="material-4" color={cor} toneMapped={false} />
        <meshBasicMaterial attach="material-5" color={lados} toneMapped={false} />
      </mesh>
      {contorno > 0 ? (
        <mesh>
          <boxGeometry args={[w + contorno * 2, h + contorno * 2, d + contorno * 2]} />
          <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---- Parede e chao ----
const ParedeEChao: React.FC = () => (
  <group>
    <mesh position={[0, 4, Z_PAREDE]}>
      <planeGeometry args={[40, 20]} />
      <meshBasicMaterial color={PALETA.azulMarinhoFundo} toneMapped={false} />
    </mesh>
    <mesh position={[0, Y_CHAO, 8]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 22]} />
      <meshBasicMaterial color={PALETA.azulMarinhoFundo} toneMapped={false} />
    </mesh>
    {/* rodape preto marcando o encontro parede/chao */}
    <mesh position={[0, Y_CHAO + 0.06, Z_PAREDE + 0.01]}>
      <planeGeometry args={[40, 0.12]} />
      <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
    </mesh>
  </group>
);

// ---- Brilho da tela: casco amarelo OPACO em volta do gabinete ----
// Casco invertido (BackSide) um pouco maior que o contorno preto do TVTubo:
// aparece so como uma borda amarela fina seguindo a silhueta da TV.
const LARGURA_TV = 2.6;
const ALTURA_TV = 2.64;
const PROFUNDIDADE_TV = 2;
const ARO_TV = 0.095; // o contorno preto do gabinete tem 0.05

const BrilhoTV: React.FC = () => (
  <mesh>
    <boxGeometry
      args={[LARGURA_TV + ARO_TV * 2, ALTURA_TV + ARO_TV * 2, PROFUNDIDADE_TV + ARO_TV * 2]}
    />
    <meshBasicMaterial color={PALETA.amarelo} side={BackSide} toneMapped={false} />
  </mesh>
);

// ---- Movel baixo com nicho aberto: videocassete a esquerda, fitas VHS a direita ----
// Origem LOCAL: centro da base do movel, no chao (pes em y = 0), frente para +Z.
// Largura 3.0, altura 1.35 (tampo), profundidade 1.9. Nao inclui a TV nem o
// brilho dela (esses ficam so na <Sala/>), entao serve tambem "dentro" da tela.
export const Movel: React.FC<TransformMovel> = ({ position, rotation, scale }) => {
  const esquerda = -MOVEL_L / 2;
  const direita = MOVEL_L / 2;
  const lateralE = 0.14;
  const alturaNicho = MOVEL_TOPO_L - TAMPO_E - BASE_TOPO_L;
  const yNicho = BASE_TOPO_L + alturaNicho / 2;
  const alturaBase = BASE_TOPO_L - PE_ALTURA;
  const frente = MOVEL_P / 2;
  const divisorX = 0.35;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* tampo */}
      <Caixa
        tamanho={[MOVEL_L, TAMPO_E, MOVEL_P]}
        position={[0, MOVEL_TOPO_L - TAMPO_E / 2, 0]}
        cor={PALETA.azulMarinhoClaro}
        corLados={PALETA.azulMarinhoClaro}
      />
      {/* base (gaveta inteirica) */}
      <Caixa
        tamanho={[MOVEL_L, alturaBase, MOVEL_P]}
        position={[0, PE_ALTURA + alturaBase / 2, 0]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinhoClaro}
      />
      {/* puxador da gaveta */}
      <mesh position={[0, PE_ALTURA + alturaBase / 2, frente + 0.04]}>
        <boxGeometry args={[0.6, 0.06, 0.06]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
      {/* laterais */}
      {[esquerda + lateralE / 2, direita - lateralE / 2].map((x) => (
        <Caixa
          key={x}
          tamanho={[lateralE, alturaNicho, MOVEL_P]}
          position={[x, yNicho, 0]}
          cor={PALETA.azulMarinho}
          corLados={PALETA.azulMarinhoClaro}
        />
      ))}
      {/* divisor do nicho */}
      <Caixa
        tamanho={[0.1, alturaNicho, MOVEL_P * 0.95]}
        position={[divisorX, yNicho, 0]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinhoClaro}
      />
      {/* fundo do nicho (sombra chapada) */}
      <mesh position={[0, yNicho, -MOVEL_P / 2 + 0.05]}>
        <planeGeometry args={[MOVEL_L - lateralE * 2, alturaNicho]} />
        <meshBasicMaterial color={PALETA.preto} side={DoubleSide} toneMapped={false} />
      </mesh>
      {/* pes */}
      {[esquerda + 0.25, direita - 0.25].map((x) => (
        <Caixa
          key={x}
          tamanho={[0.22, PE_ALTURA, 0.22]}
          position={[x, PE_ALTURA / 2, frente - 0.3]}
          cor={PALETA.preto}
          contorno={0}
        />
      ))}

      <Videocassete x={(esquerda + lateralE + divisorX) / 2} z={frente - 0.6} />
      <FitasVHS
        xInicio={divisorX + 0.12}
        xFim={direita - lateralE - 0.12}
        z={frente - 0.55}
      />
    </group>
  );
};

// Fitas VHS em pe, lombada voltada para a camera.
const FitasVHS: React.FC<{ xInicio: number; xFim: number; z: number }> = ({
  xInicio,
  xFim,
  z,
}) => {
  const quantidade = 6;
  const largura = 0.13;
  const altura = 0.6;
  const profundidade = 0.9;
  const passo = (xFim - xInicio - largura) / (quantidade - 1);
  return (
    <group>
      {Array.from({ length: quantidade }, (_, i) => {
        const x = xInicio + largura / 2 + i * passo;
        // ultima fita levemente inclinada para quebrar a repeticao
        const inclinada = i === quantidade - 1;
        return (
          <group
            key={i}
            position={[x, BASE_TOPO_L + altura / 2, z]}
            rotation={[0, 0, inclinada ? -0.18 : 0]}
          >
            <Caixa
              tamanho={[largura, altura, profundidade]}
              position={[0, 0, 0]}
              cor={PALETA.azulMarinhoFundo}
              corLados={PALETA.azulMarinhoFundo}
              contorno={0.02}
            />
            {/* etiqueta da lombada */}
            <mesh position={[0, 0.04, profundidade / 2 + 0.003]}>
              <planeGeometry args={[largura * 0.6, altura * 0.55]} />
              <meshBasicMaterial
                color={PALETA.azulMarinhoClaro}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// Videocassete: caixa baixa com boca da fita, display e botoes.
const Videocassete: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const largura = 1.55;
  const altura = 0.3;
  const profundidade = 1.1;
  const y = BASE_TOPO_L + altura / 2;
  const frente = profundidade / 2 + 0.003;
  return (
    <group position={[x, y, z]}>
      <Caixa
        tamanho={[largura, altura, profundidade]}
        cor={PALETA.azulMarinhoClaro}
        corLados={PALETA.azulMarinho}
      />
      {/* boca da fita */}
      <mesh position={[-0.25, 0.04, frente]}>
        <planeGeometry args={[0.75, 0.09]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
      {/* display */}
      <mesh position={[0.45, 0.04, frente]}>
        <planeGeometry args={[0.36, 0.1]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
      {/* botoes */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.5 + i * 0.17, -0.08, frente]}>
          <planeGeometry args={[0.1, 0.045]} />
          <meshBasicMaterial color={PALETA.azulMarinhoFundo} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// ---- Abajur de pe no canto esquerdo ----
// Luz em formas chapadas OPACAS: feixe azul-marinho com borda amarela (a camiseta
// da crianca e azulMarinhoClaro, entao a luz fica um tom abaixo),
// e mancha no chao no mesmo esquema. Cupula amarela opaca. Sem halo na parede
// (parecia um objeto extra).
const BORDA_LUZ = 0.04;

const formaTrapezio = (topo: number, base: number, altura: number): Shape => {
  const s = new Shape();
  s.moveTo(-base / 2, 0);
  s.lineTo(base / 2, 0);
  s.lineTo(topo / 2, altura);
  s.lineTo(-topo / 2, altura);
  s.closePath();
  return s;
};

// Origem LOCAL: centro do pe, no chao (y = 0). Base da cupula em y = 2.9,
// topo da cupula em 3.65; feixe com 2.2 de base no chao.
export const Abajur: React.FC<
  TransformMovel & {
    /** Mancha de luz no chao (padrao: sim). Desligue quando o abajur for achatado em Z. */
    manchaChao?: boolean;
  }
> = ({ position, rotation, scale, manchaChao = true }) => {
  const yCupulaBase = CUPULA_BASE_L;
  const alturaCupula = 0.75;
  const raioTopo = 0.36;
  const raioBase = 0.62;
  const yCentroCupula = yCupulaBase + alturaCupula / 2;
  const alturaFeixe = yCupulaBase;
  const baseFeixe = 2.2;
  const feixeBorda = useMemo(
    () => formaTrapezio(raioBase * 2, baseFeixe + BORDA_LUZ * 4, alturaFeixe),
    [alturaFeixe],
  );
  const feixe = useMemo(
    () => formaTrapezio(raioBase * 2 - BORDA_LUZ * 2, baseFeixe, alturaFeixe - BORDA_LUZ),
    [alturaFeixe],
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* mancha de luz no chao */}
      {manchaChao ? (
        <group position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <circleGeometry args={[baseFeixe / 2 + BORDA_LUZ * 2, 48]} />
            <meshBasicMaterial color={PALETA.amarelo} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[baseFeixe / 2, 48]} />
            <meshBasicMaterial color={PALETA.azulMarinho} toneMapped={false} />
          </mesh>
        </group>
      ) : null}
      {/* feixe de luz: trapezio chapado voltado para a camera, atras do pe */}
      <group position={[0, 0, -0.08]}>
        <mesh>
          <shapeGeometry args={[feixeBorda]} />
          <meshBasicMaterial color={PALETA.amarelo} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.002]}>
          <shapeGeometry args={[feixe]} />
          <meshBasicMaterial color={PALETA.azulMarinho} toneMapped={false} />
        </mesh>
      </group>
      {/* pe */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.35, 0.4, 0.08, 32]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
      <mesh position={[0, yCupulaBase / 2, 0]}>
        <cylinderGeometry args={[0.04, 0.04, yCupulaBase, 12]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
      {/* cupula amarela com contorno preto */}
      <mesh position={[0, yCentroCupula, 0]}>
        <cylinderGeometry args={[raioTopo, raioBase, alturaCupula, 48]} />
        <meshBasicMaterial color={PALETA.amarelo} toneMapped={false} />
      </mesh>
      <mesh position={[0, yCentroCupula, 0]}>
        <cylinderGeometry
          args={[raioTopo + CONTORNO, raioBase + CONTORNO, alturaCupula + CONTORNO * 2, 48]}
        />
        <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Rolo (cilindro) com contorno preto, para dar volume ao encosto e ao braco.
const Rolo: React.FC<{
  raio: number;
  comprimento: number;
  position: Vec3;
  rotation: Vec3;
  cor: string;
}> = ({ raio, comprimento, position, rotation, cor }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <cylinderGeometry args={[raio, raio, comprimento, 40]} />
      <meshBasicMaterial color={cor} toneMapped={false} />
    </mesh>
    <mesh>
      <cylinderGeometry
        args={[raio + CONTORNO, raio + CONTORNO, comprimento + CONTORNO * 2, 40]}
      />
      <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
    </mesh>
  </group>
);

// Linha preta chapada (costura) num plano voltado para +Z.
const Costura: React.FC<{ position: Vec3; largura: number; altura: number }> = ({
  position,
  largura,
  altura,
}) => (
  <mesh position={position}>
    <planeGeometry args={[largura, altura]} />
    <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
  </mesh>
);

// ---- Sofa: crianca senta em ASSENTO_CRIANCA, de costas para a camera ----
// So o lado direito do sofa aparece: encosto em primeiro plano (atras da
// crianca), com rolo no topo e costuras pretas, e um braco direito estreito.
// Cores escuras (azulMarinho / azulMarinhoFundo) para a camiseta clara da
// crianca se destacar.
// Origem LOCAL: no chao, sob o lugar da crianca (x do assento, z = SOFA_Z).
// O sofa vai de x = -1.6 (ponta cortada) a x = +0.92 (fora do braco direito);
// encosto voltado para +Z, assento em y = 0.85, topo do encosto em y = 1.27.
export const Sofa: React.FC<
  TransformMovel & {
    /**
     * "um" (padrao): sofa cortado, so com o braco direito (abertura, visto de
     * tras e de lado). "dois": sofa inteiro, fechado com dois bracos, para ser
     * visto de FRENTE (ver SofaDoisBracos).
     */
    bracos?: "um" | "dois";
    /**
     * So com `bracos="dois"`: cor da frente do encosto e do rolo do topo
     * (padrao azulMarinho). Ex.: reflexo da TV, encosto mais claro atras da
     * silhueta da crianca.
     */
    corEncosto?: string;
  }
> = ({ position, rotation, scale, bracos = "um", corEncosto }) => {
  if (bracos === "dois") {
    return (
      <SofaDoisBracos
        position={position}
        rotation={rotation}
        scale={scale}
        corEncosto={corEncosto}
      />
    );
  }
  const xEsquerda = -1.6; // sai do quadro pela esquerda
  const xBracoInterno = 0.52;
  const larguraBraco = 0.4;
  const xDireita = xBracoInterno + larguraBraco;
  const xBraco = xBracoInterno + larguraBraco / 2;
  const largura = xDireita - xEsquerda;
  const xCentro = (xEsquerda + xDireita) / 2;
  const alturaBase = ASSENTO_L;
  const alturaBraco = 0.26; // topo do braco acima do assento
  const alturaEncosto = 0.42; // topo do encosto acima do assento
  const espEncosto = 0.4;
  const raioEncosto = espEncosto / 2;
  const raioBraco = larguraBraco / 2;
  const zFrente = -0.75; // lado voltado para a TV
  const zEncosto = 0.4 + espEncosto / 2;
  const zTras = zEncosto + espEncosto / 2;
  const profundidade = zTras - zFrente;
  const zCentro = (zFrente + zTras) / 2;

  // Corpo do encosto vai ate o centro do rolo; o rolo fecha o topo.
  const yRoloEncosto = ASSENTO_L + alturaEncosto - raioEncosto;
  const alturaCorpoEncosto = yRoloEncosto;
  const yRoloBraco = ASSENTO_L + alturaBraco - raioBraco;
  const alturaCorpoBraco = yRoloBraco;
  // encosto termina um pouco antes do braco: sem faces coplanares (z-fighting)
  const larguraEncosto = xBracoInterno - 0.005 - xEsquerda;
  const xEncosto = xEsquerda + larguraEncosto / 2;

  const zCostura = zTras + 0.004;
  const ySaia = 0.28; // costura da saia, perto do chao
  const yAlmofada = ASSENTO_L - 0.1; // costura entre base e almofada do encosto

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* base + assento (termina 0.02 antes da face externa do braco: sem z-fighting) */}
      <Caixa
        tamanho={[largura - 0.02, alturaBase, profundidade - 0.02]}
        position={[xCentro - 0.01, alturaBase / 2, zCentro]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinhoFundo}
      />
      {/* encosto (em primeiro plano, atras da crianca) */}
      <Caixa
        tamanho={[larguraEncosto, alturaCorpoEncosto, espEncosto]}
        position={[xEncosto, alturaCorpoEncosto / 2, zEncosto]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinhoFundo}
      />
      <Rolo
        raio={raioEncosto}
        comprimento={larguraEncosto - 0.02}
        position={[xEncosto, yRoloEncosto, zEncosto]}
        rotation={[0, 0, Math.PI / 2]}
        cor={PALETA.azulMarinho}
      />
      {/* braco direito: corpo + rolo ao longo de Z */}
      <Caixa
        tamanho={[larguraBraco, alturaCorpoBraco, profundidade]}
        position={[xBraco, alturaCorpoBraco / 2, zCentro]}
        cor={PALETA.azulMarinho}
        corLados={PALETA.azulMarinho}
      />
      <Rolo
        raio={raioBraco}
        comprimento={profundidade + 0.04}
        position={[xBraco, yRoloBraco, zCentro]}
        rotation={[Math.PI / 2, 0, 0]}
        cor={PALETA.azulMarinho}
      />

      {/* costuras pretas na traseira (face voltada para a camera) */}
      <Costura
        position={[xEncosto, yAlmofada, zCostura]}
        largura={larguraEncosto}
        altura={0.035}
      />
      <Costura
        position={[xCentro, ySaia, zCostura]}
        largura={largura}
        altura={0.035}
      />
      {/* divisao entre as duas almofadas do encosto */}
      <Costura
        position={[-0.4, (yAlmofada + yRoloEncosto) / 2, zCostura]}
        largura={0.035}
        altura={yRoloEncosto - yAlmofada}
      />
    </group>
  );
};

// ---- Sofa inteiro, com dois bracos (para a vista de FRENTE) ----
/**
 * Medidas LOCAIS do sofa com `bracos="dois"`. Mesma altura, encosto, bracos e
 * profundidade do sofa da abertura (e quase a mesma largura total: 2.5), mas
 * simetrico e fechado. Origem: chao, no CENTRO do sofa (x = 0, z = 0).
 * Mesma orientacao do sofa da abertura: encosto para +Z, assento voltado para -Z;
 * para ver de frente, gire PI em Y.
 */
export const SOFA_DOIS_BRACOS = {
  /** Face interna de cada braco (|x|). */
  xBracoInterno: 0.85,
  larguraBraco: 0.4,
  /** Topo da almofada do assento (y). */
  assento: ASSENTO_L,
  /** Espessura da almofada do assento (costura entre almofada e base). */
  alturaAlmofada: 0.18,
  /** Frisos pretos da face da frente do assento. */
  frisoTopo: 0.05,
  costura: 0.035,
  /** Face da frente do assento (z), e o z dos frisos (um pouco a frente dela). */
  zFrente: -0.75,
  zFrisos: -0.754,
  /** Meia largura da almofada/base do assento (entre os bracos, com folga). */
  meiaLarguraAssento: 0.845,
} as const;

// Caixa com uma cor por face (+x, -x, +y, -y, +z, -z) e contorno preto.
const CaixaFaces: React.FC<{
  tamanho: Vec3;
  position?: Vec3;
  cores: readonly [string, string, string, string, string, string];
}> = ({ tamanho, position, cores }) => {
  const [w, h, d] = tamanho;
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        {cores.map((cor, i) => (
          <meshBasicMaterial key={i} attach={`material-${i}`} color={cor} toneMapped={false} />
        ))}
      </mesh>
      <mesh>
        <boxGeometry args={[w + CONTORNO * 2, h + CONTORNO * 2, d + CONTORNO * 2]} />
        <meshBasicMaterial color={PALETA.preto} side={BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Plano preto voltado para -Z (lado do assento).
const FrisoFrente: React.FC<{ y: number; z: number; largura: number; altura: number }> = ({
  y,
  z,
  largura,
  altura,
}) => (
  <mesh position={[0, y, z]} rotation={[0, Math.PI, 0]}>
    <planeGeometry args={[largura, altura]} />
    <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
  </mesh>
);

// Assento claro (azulMarinhoClaro no tampo da almofada) para a linha do assento
// ler bem atras do mascote amarelo; o resto em azulMarinho, como na abertura.
// Sem faces coplanares: assento so na frente do encosto e entre os bracos.
const SofaDoisBracos: React.FC<TransformMovel & { corEncosto?: string }> = ({
  position,
  rotation,
  scale,
  corEncosto,
}) => {
  const m = SOFA_DOIS_BRACOS;
  const xBraco = m.xBracoInterno + m.larguraBraco / 2;
  const alturaBraco = 0.26;
  const alturaEncosto = 0.42;
  const espEncosto = 0.4;
  const raioEncosto = espEncosto / 2;
  const raioBraco = m.larguraBraco / 2;
  const zEncosto = 0.4 + espEncosto / 2;
  const zTras = zEncosto + espEncosto / 2;
  const profundidade = zTras - m.zFrente;
  const zCentro = (m.zFrente + zTras) / 2;
  const zFrenteEncosto = zEncosto - espEncosto / 2;

  const yRoloEncosto = m.assento + alturaEncosto - raioEncosto;
  const yRoloBraco = m.assento + alturaBraco - raioBraco;
  const larguraEncosto = m.xBracoInterno * 2 - 0.01;
  const larguraAssento = m.meiaLarguraAssento * 2;
  const profAssento = zFrenteEncosto - 0.005 - m.zFrente;
  const zAssento = m.zFrente + profAssento / 2;

  const az = PALETA.azulMarinho;
  const fundo = PALETA.azulMarinhoFundo;
  const claro = PALETA.azulMarinhoClaro;
  const enc = corEncosto ?? az;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* base + almofada do assento: tampo claro, frente azulMarinho */}
      <CaixaFaces
        tamanho={[larguraAssento, m.assento, profAssento]}
        position={[0, m.assento / 2, zAssento]}
        cores={[fundo, fundo, claro, fundo, az, az]}
      />
      {/* encosto: do chao ate o rolo, entre os bracos */}
      <CaixaFaces
        tamanho={[larguraEncosto, yRoloEncosto, espEncosto]}
        position={[0, yRoloEncosto / 2, zEncosto]}
        cores={[fundo, fundo, enc, fundo, az, enc]}
      />
      <Rolo
        raio={raioEncosto}
        comprimento={larguraEncosto - 0.02}
        position={[0, yRoloEncosto, zEncosto]}
        rotation={[0, 0, Math.PI / 2]}
        cor={enc}
      />
      {/* dois bracos: corpo + rolo ao longo de Z */}
      {[-xBraco, xBraco].map((x) => (
        <group key={x}>
          <Caixa
            tamanho={[m.larguraBraco, yRoloBraco, profundidade]}
            position={[x, yRoloBraco / 2, zCentro]}
            cor={az}
            corLados={az}
          />
          <Rolo
            raio={raioBraco}
            comprimento={profundidade + 0.04}
            position={[x, yRoloBraco, zCentro]}
            rotation={[Math.PI / 2, 0, 0]}
            cor={az}
          />
        </group>
      ))}
      {/* frente do assento: friso na quina da almofada e costura almofada/base */}
      <FrisoFrente
        y={m.assento - m.frisoTopo / 2}
        z={m.zFrisos}
        largura={larguraAssento}
        altura={m.frisoTopo}
      />
      <FrisoFrente
        y={m.assento - m.alturaAlmofada}
        z={m.zFrisos}
        largura={larguraAssento}
        altura={m.costura}
      />
    </group>
  );
};

export const Sala: React.FC<{
  /**
   * Conteudo da tela da TV. Padrao: <ProgramaInfantil/> (TV ligada) ou nada
   * (TV desligada).
   */
  conteudoTela?: React.ReactNode;
  /**
   * TV desligada (padrao false): sem o brilho amarelo em volta do gabinete e
   * com a superficie do tubo preta. O abajur continua aceso. O conteudoTela,
   * se houver, continua sendo desenhado (ex.: CenarioTela "reflexo",
   * DesligarTubo).
   */
  tvDesligada?: boolean;
}> = ({ conteudoTela, tvDesligada = false }) => {
  const conteudoPadrao = tvDesligada ? null : <ProgramaInfantil />;
  return (
    <group>
      <ParedeEChao />
      {tvDesligada ? null : <BrilhoTV />}
      <Movel position={[MOVEL_X, Y_CHAO, 0]} />
      <TVTubo
        corTela={tvDesligada ? PALETA.preto : PALETA.azulMarinhoFundo}
        corBotoes={PALETA.azulMarinhoClaro}
      >
        {conteudoTela ?? conteudoPadrao}
      </TVTubo>
      <Abajur position={[ABAJUR_X, Y_CHAO, ABAJUR_Z]} />
      <Sofa position={[CRIANCA_X, Y_CHAO, SOFA_Z]} />
    </group>
  );
};
