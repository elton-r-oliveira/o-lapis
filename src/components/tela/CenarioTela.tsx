import React, { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AlwaysDepth, BackSide, Box3, Group, Material, Mesh, Vector3 } from "three";
import { Abajur, EXTENSAO_MOVEIS, Movel, Sofa, SOFA_DOIS_BRACOS } from "../cenarios/Sala";
import { TELA_TV } from "../cenarios/TVTubo";
import { PALETA, PALETA_PROGRAMA } from "../paleta";
import { ArcoIrisPrograma, EstrelaPrograma, MatChapado } from "./formasPrograma";
import { ALTURA_SILHUETA, SilhuetaCrianca } from "../personagens/SilhuetaCrianca";

// Fundo DENTRO da tela da TV, atras do mascote (children do TVTubo).
// Espaco da tela: origem no centro, cobre TELA_TV.largura x TELA_TV.altura.
// Faixa de baixo (margemLegenda * altura) reservada a legenda: so cor lisa
// azulMarinhoFundo, nenhum elemento do cenario entra nela.
// Camadas: tudo entre z = 0.0005 e z = 0.004 (o mascote comeca em ~0.005).
// Excecao: CenarioTelaPrimeiroPlano (sofa visto de frente) desenha a frente do
// assento em z = 0.034, NA FRENTE do mascote (que vai ate ~0.030 sentado) e atras do
// BaloFala (0.03) e da estatica (0.05).
// "arcoIris" usa cores pasteis (PALETA_PROGRAMA, excecao valida so na tela);
// "sala" usa so PALETA: a MESMA sala da abertura (Sofa, Abajur e Movel de
// Sala.tsx, reaproveitados), simplificada, a noite, sem a TV grande e sem a crianca.
// "reflexo": a sala refletida no vidro da TV DESLIGADA (Sofa de frente, Abajur e
// SilhuetaCrianca; sem faixa da legenda). CenarioTelaPrimeiroPlano desenha a
// frente do assento, uma camada translucida escura (por cima do mascote tambem)
// e uma faixa de brilho do vidro.

/**
 * Layout da "sala" dentro da tela. Coordenadas no espaco da tela: origem no
 * centro, x em [-1, 1], y em [-0.8, 0.8] (TELA_TV 2.0 x 1.6).
 * Tamanho final de cada movel = `escala` * `<movel>.escala` (unidades da Sala).
 * x/y de cada movel = ORIGEM LOCAL dele (sempre no chao):
 *  - sofa, vista "lado" (padrao): chao sob o assento (lugar da crianca). Lado
 *    do encosto voltado para a camera, como na abertura. Em unidades da Sala o
 *    sofa vai de -1.6 (ponta cortada) a +0.92 (fora do braco) e tem 1.27 de altura.
 *  - sofa, vista "frente": chao sob o CENTRO do sofa inteiro (dois bracos), assento
 *    voltado para a camera, encosto atras. Vai de -1.25 a +1.25 (bracos por
 *    fora), assento em 0.85 entre x = -0.85 e +0.85, encosto ate 1.27. O sofa
 *    de frente PODE ter o chao abaixo da faixa da legenda (fica "cortado" pela
 *    faixa, como pela borda do quadro); so o assento precisa ficar acima dela.
 *    Use assentoSofaTela(layout) para posicionar o mascote sentado.
 *  - abajur: centro do pe. Altura ate o topo da cupula: 3.65; feixe com 2.2 de base.
 *  - movel: centro da base. 3.0 de largura, 1.35 de altura (com fitas e videocassete).
 * Nenhum movel entra na faixa da legenda: y abaixo do limite e puxado para o
 * limite (exceto o sofa de frente, que e cortado pela faixa).
 */
export type LayoutSalaTela = {
  /** Escala geral da sala dentro da tela. */
  escala: number;
  /** Linha do rodape (encontro parede/chao), em y da tela. */
  yRodape: number;
  /**
   * "Vista de cima" dos tres moveis, como a camera da abertura: cisalhamento
   * y += inclinacao * (profundidade para tras), em unidades locais, antes do
   * achatamento. Mostra o tampo do movel, o rolo do braco do sofa e o topo da
   * cupula. 0 = vista de frente pura. Valores uteis: 0.15 a 0.4.
   */
  inclinacao: number;
  sofa: SofaTela;
  abajur: { x: number; y: number; escala: number };
  movel: { x: number; y: number; escala: number };
  /**
   * Opcional, so com o sofa de frente: silhueta da crianca (a MESMA do
   * "reflexo") sentada na almofada, origem na linha do assento em x.
   * altura = assento ao topo da cabeca, no espaco da tela. ladoFio = lado do
   * abajur (fio de luz amarela apagada). Totalmente estatica.
   */
  crianca?: { x: number; altura: number; ladoFio: "esquerda" | "direita" };
};

/**
 * `vista: "lado"` (padrao): encosto embaixo, de lado, um braco so. `lado`: lado
 * da tela em que o sofa fica; a ponta cortada aponta para essa borda e o braco
 * fica virado para o centro ("direita" espelha o sofa da abertura).
 * `vista: "frente"`: sofa inteiro (dois bracos) girado para o assento ficar de
 * frente para a camera; a frente do assento vai em CenarioTelaPrimeiroPlano.
 */
export type SofaTela =
  | { x: number; y: number; escala: number; vista?: "lado"; lado: "esquerda" | "direita" }
  | {
      x: number;
      y: number;
      escala: number;
      vista: "frente";
      /** Cor da frente/topo do encosto e do rolo (padrao: a da Sala). */
      corEncosto?: CorReflexo;
    };

/** Cores (chaves da PALETA) permitidas no reflexo: so azul-marinho e preto. */
export type CorReflexo = "azulMarinhoFundo" | "azulMarinho" | "azulMarinhoClaro" | "preto";

/**
 * Layout do "reflexo": a sala refletida no vidro escuro da TV DESLIGADA.
 * Espaco da tela (origem no centro, x em [-1, 1], y em [-0.8, 0.8]).
 * Sofa inteiro (dois bracos) visto de FRENTE, crianca DE FRENTE sentada nele
 * (silhueta preta), abajur atras do sofa. O mascote sentado e desenhado pela
 * cena (z >= 0.005) em assentosReflexoTela(layout).mascote; a frente do assento,
 * a camada translucida escura e o brilho do vidro vao em CenarioTelaPrimeiroPlano.
 * Sem faixa de legenda (margemLegenda e ignorado).
 */
export type LayoutReflexoTela = {
  /** Vista de cima (cisalhamento), como LayoutSalaTela.inclinacao. */
  inclinacao: number;
  /** Cor da parede/chao refletidos. */
  corParede: CorReflexo;
  /** Linha do rodape (y da tela); null = sem rodape. */
  yRodape: number | null;
  /**
   * Sofa de frente. x/y = chao sob o CENTRO do sofa (pode ficar abaixo da tela);
   * escala = unidades da tela por unidade da Sala (assento entre os bracos tem
   * 1.7 * escala de largura). corEncosto: frente/topo do encosto e rolo (o resto
   * do sofa fica nas cores da Sala).
   */
  sofa: { x: number; y: number; escala: number; corEncosto: CorReflexo };
  /** Abajur (atras do sofa): x/y = centro do pe; escala como a do sofa. Altura 3.65 * escala. */
  abajur: { x: number; y: number; escala: number };
  /** Opcional: movel com fitas e videocassete (atras do sofa), como na "sala". */
  movel?: { x: number; y: number; escala: number };
  /**
   * Crianca de frente (silhueta), com a base do tronco no assento em x.
   * altura = altura da silhueta (assento ao topo da cabeca) no espaco da tela.
   * ladoFio = lado do fio de luz amarela apagada (o lado do abajur).
   */
  crianca: { x: number; altura: number; ladoFio: "esquerda" | "direita" };
  /** x do assento do mascote (o y e o do assento do sofa). */
  mascote: { x: number };
  /** Camada translucida escura por cima de tudo (inclusive do mascote). */
  camada: { cor: CorReflexo; opacidade: number };
  /**
   * Faixa diagonal de brilho do vidro, por cima da camada. angulo em graus
   * (0 = horizontal, positivo = anti-horario); largura no espaco da tela;
   * x/y = um ponto do eixo da faixa.
   */
  brilho: { cor: CorReflexo; opacidade: number; angulo: number; largura: number; x: number; y: number };
};

export type CenarioTelaProps =
  | { tipo: "arcoIris"; margemLegenda: number }
  | { tipo: "sala"; margemLegenda: number; layout: LayoutSalaTela }
  | { tipo: "reflexo"; margemLegenda: number; layout: LayoutReflexoTela };

export type TipoCenarioTela = CenarioTelaProps["tipo"];

const L = TELA_TV.largura;
const A = TELA_TV.altura;

// Camadas (Z)
const Z_FUNDO = 0.0005;
const Z_FAIXA = 0.004; // faixa da legenda por cima de tudo do cenario
const PASSO = 0.0003;

const Mat = MatChapado;

const Retangulo: React.FC<{
  x: number;
  y: number;
  largura: number;
  altura: number;
  z: number;
  cor: string;
}> = ({ x, y, largura, altura, z, cor }) => (
  <mesh position={[x, y, z]}>
    <planeGeometry args={[largura, altura]} />
    <Mat cor={cor} />
  </mesh>
);

// ---- "arcoIris": ceu lilas, arco-iris grande atras do mascote, estrelas ----
const FundoArcoIris: React.FC<{ yLimite: number }> = ({ yLimite }) => {
  // Arco apoiado na linha da faixa: as pontas aparecem dos dois lados do mascote.
  const raioExterno = 0.92;
  const faixa = 0.085;
  return (
    <group>
      <Retangulo x={0} y={0} largura={L} altura={A} z={Z_FUNDO} cor={PALETA_PROGRAMA.fundo} />
      <ArcoIrisPrograma
        x={0}
        y={yLimite}
        raioExterno={raioExterno}
        faixa={faixa}
        z={0.001}
        passoZ={PASSO}
      />
      {/* estrelas longe da cabeca, das orelhas e da area do balao de fala
          (direita, acima da cabeca: x 0.33..0.87, y 0.30..0.64) */}
      <EstrelaPrograma x={-0.7} y={0.52} raio={0.13} giro={0.15} z={0.002} passoZ={PASSO} />
      <EstrelaPrograma x={-0.38} y={0.66} raio={0.06} z={0.002} passoZ={PASSO} />
      <EstrelaPrograma x={0.36} y={0.69} raio={0.05} giro={-0.2} z={0.002} passoZ={PASSO} />
      <EstrelaPrograma x={0.82} y={0.16} raio={0.07} giro={0.3} z={0.002} passoZ={PASSO} />
    </group>
  );
};

// ---- "sala": a sala da abertura, em miniatura, dentro da tela ----
// Cada movel 3D e escalado e ACHATADO em Z numa fatia propria (fatias abaixo),
// como o MascoteNaTela faz; como os materiais sao flat, de frente fica igual.
// O achatamento e bem maior que o do mascote (0.05) para caber entre 0.0005 e
// 0.004; os detalhes quase coplanares (costuras, etiquetas, feixe) ficam
// corretos gracas a OrdemPintor.
type Fatia = readonly [number, number];
const Z_PAREDE = Z_FUNDO;
const Z_CHAO = 0.0006;
const Z_RODAPE = 0.0007;
const FATIA_ABAJUR: Fatia = [0.0009, 0.0017];
const FATIA_MOVEL: Fatia = [0.0018, 0.0026];
const FATIA_SOFA: Fatia = [0.0027, 0.0038];
const ALTURA_RODAPE = 0.012;
// Camada da frente (CenarioTelaPrimeiroPlano): acima do mascote (<= 0.025),
// abaixo do BaloFala (0.03).
const Z_PRIMEIRO_PLANO = 0.034; // mascote sentado vai ate ~0.030 (ponta dos pes)
const PASSO_PRIMEIRO_PLANO = 0.0004;
const RECUO_FAIXA_FRENTE = 0.04; // > recuo do recorte da tela (0.03)
// Abajur sem a mancha no chao (que, achatada, vira uma linha e briga em Z).
const EXTENSAO_ABAJUR_SEM_MANCHA: Extensao = { y: EXTENSAO_MOVEIS.abajur.y, z: [-0.69, 0.69] };

// Sala miniatura SEM teste de profundidade (depthFunc = Always): tudo e chapado e de frente, entao a ordem de
// pintura decide quem cobre quem (as fatias de Z sao finas demais para o depth
// buffer; com depth test as costuras/feixe/VHS "brigavam" e piscavam).
// Ordem, de tras para a frente, pela profundidade de cada mesh (Z do mundo; o
// achatamento e positivo e o cisalhamento nao muda Z, entao e a mesma ordem da
// profundidade original; as fatias dos moveis nao se sobrepoem):
//  - contornos (BackSide): pela face de tras (min z) -> ficam atras de tudo;
//  - demais: pelo centro em Z; empate -> face da frente (max z); depois a ordem
//    da arvore (ex.: rolo do encosto depois do corpo).
// renderOrder NEGATIVO: a sala sai antes do resto da cena. depthWrite continua
// LIGADO (por isso Always e nao depthTest=false, que no WebGL tambem desliga a
// escrita) para o vidro/tela da TV (logo atras, desenhado depois) nao cobrir a sala;
// mascote, balao, estatica e faixa da legenda (renderOrder 0, depth test normal,
// z >= 0.004) passam por cima. Roda a cada render, como o RecorteTela.
const RENDER_ORDER_BASE = -100000;

const OrdemPintor: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const ref = useRef<Group>(null);
  useLayoutEffect(() => {
    const grupo = ref.current;
    if (!grupo) return;
    grupo.updateWorldMatrix(true, true);
    const caixa = new Box3();
    const itens: { mesh: Mesh; chave: number; desempate: number; i: number }[] = [];
    grupo.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh) return;
      caixa.setFromObject(mesh);
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
      for (const m of mats) {
        if (m.depthFunc !== AlwaysDepth || !m.depthWrite) {
          m.depthTest = true; // no WebGL, sem DEPTH_TEST nao ha escrita de profundidade
          m.depthFunc = AlwaysDepth;
          m.depthWrite = true;
          m.needsUpdate = true;
        }
      }
      const contorno = mats.every((m) => m.side === BackSide);
      itens.push({
        mesh,
        chave: contorno ? caixa.min.z : (caixa.min.z + caixa.max.z) / 2,
        desempate: contorno ? caixa.min.z : caixa.max.z,
        i: itens.length,
      });
    });
    itens.sort((a, b) => a.chave - b.chave || a.desempate - b.desempate || a.i - b.i);
    itens.forEach((it, i) => {
      it.mesh.renderOrder = RENDER_ORDER_BASE + i;
    });
  });
  return <group ref={ref}>{children}</group>;
};

// Posiciona um movel da Sala (origem local no chao) no espaco da tela:
// cisalha (vista de cima, ancorado na frente), escala e achata para caber
// inteiro na fatia de Z.
// Cisalhamento e nao giro: o Z de cada ponto nao muda, entao a OrdemPintor
// continua valendo (com giro, as chaves de profundidade se embaralham).
type Extensao = { readonly y: readonly [number, number]; readonly z: readonly [number, number] };

const Cisalhamento: React.FC<{ fator: number; zFrente: number; children: React.ReactNode }> = ({
  fator,
  zFrente,
  children,
}) => {
  const ref = useRef<Group>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    // y' = y + fator * (zFrente - z): o que esta mais para tras sobe; a frente
    // fica no lugar, entao nada desce abaixo do chao (nem entra na faixa).
    g.matrix.set(1, 0, 0, 0, 0, 1, -fator, fator * zFrente, 0, 0, 1, 0, 0, 0, 0, 1);
    g.matrixWorldNeedsUpdate = true;
  }, [fator, zFrente]);
  return (
    <group ref={ref} matrixAutoUpdate={false}>
      {children}
    </group>
  );
};

// Extensao em Z depois de girar PI em Y (z -> -z).
const extensaoGirada = (e: Extensao): Extensao => ({ y: e.y, z: [-e.z[1], -e.z[0]] });

const MovelNaTela: React.FC<{
  x: number;
  y: number;
  escala: number;
  inclinacao: number;
  extensao: Extensao;
  fatia: Fatia;
  espelhar?: boolean;
  /** Gira o movel PI em Y (antes do cisalhamento): a frente dele vira para a camera. */
  girar?: boolean;
  children: React.ReactNode;
}> = ({ x, y, escala, inclinacao, extensao, fatia, espelhar = false, girar = false, children }) => {
  const ext = girar ? extensaoGirada(extensao) : extensao;
  const [zMin, zMax] = ext.z;
  const sz = (fatia[1] - fatia[0]) / (zMax - zMin);
  const z = fatia[0] - zMin * sz;
  return (
    <group position={[x, y, z]} scale={[espelhar ? -escala : escala, escala, sz]}>
      <Cisalhamento fator={inclinacao} zFrente={zMax}>
        {girar ? <group rotation={[0, Math.PI, 0]}>{children}</group> : children}
      </Cisalhamento>
    </group>
  );
};

const yLimiteDaMargem = (margemLegenda: number) =>
  -A / 2 + Math.max(0, Math.min(1, margemLegenda)) * A;

// y na tela de um ponto do sofa (origem local no chao) com altura `yLocal` e
// profundidade `zTela` (z depois do giro, se houver), como o MovelNaTela desenha.
const ySofaNaTela = (
  layout: LayoutSalaTela,
  yChao: number,
  yLocal: number,
  zTela: number,
  zFrenteExtensao: number,
) =>
  yNaTela(layout.escala * layout.sofa.escala, layout.inclinacao, yChao, yLocal, zTela, zFrenteExtensao);

const yNaTela = (
  escala: number,
  inclinacao: number,
  yChao: number,
  yLocal: number,
  zTela: number,
  zFrenteExtensao: number,
) => yChao + escala * (yLocal + inclinacao * (zFrenteExtensao - zTela));

// Chao do sofa na tela: o de lado e puxado para fora da faixa; o de frente nao.
const yChaoSofa = (layout: LayoutSalaTela, yLimite: number) =>
  layout.sofa.vista === "frente" ? layout.sofa.y : Math.max(yLimite, layout.sofa.y);

/**
 * Ponto do assento no espaco da tela, ja com escala e cisalhamento da vista:
 * x = centro do sofa; y = topo da almofada.
 *  - "frente": quina da frente da almofada (linha do assento). E ate aqui que
 *    CenarioTelaPrimeiroPlano cobre: ponha a origem do mascote sentado (quadril)
 *    neste ponto; o que ficar abaixo de y some atras da frente do assento.
 *  - "lado": topo do assento no lugar da crianca (escondido atras do encosto).
 * `margemLegenda` so importa na vista "lado" (o sofa e puxado para fora da faixa).
 */
export const assentoSofaTela = (
  layout: LayoutSalaTela,
  margemLegenda = 0,
): { x: number; y: number } => {
  const yChao = yChaoSofa(layout, yLimiteDaMargem(margemLegenda));
  if (layout.sofa.vista === "frente") {
    const zFrenteExt = extensaoGirada(EXTENSAO_MOVEIS.sofaDois).z[1];
    return {
      x: layout.sofa.x,
      y: ySofaNaTela(layout, yChao, SOFA_DOIS_BRACOS.assento, -SOFA_DOIS_BRACOS.zFrente, zFrenteExt),
    };
  }
  return {
    x: layout.sofa.x,
    y: ySofaNaTela(layout, yChao, SOFA_DOIS_BRACOS.assento, 0, EXTENSAO_MOVEIS.sofa.z[1]),
  };
};

const FundoSala: React.FC<{ yLimite: number; layout: LayoutSalaTela }> = ({
  yLimite,
  layout,
}) => {
  const { escala, inclinacao, sofa, abajur, movel } = layout;
  const yRodape = Math.max(yLimite, Math.min(A / 2, layout.yRodape));
  const noChao = (y: number) => Math.max(yLimite, y); // nada entra na faixa
  const frente = sofa.vista === "frente";
  const alturaChao = yRodape - yLimite;
  return (
    <OrdemPintor>
      {/* parede (azul-marinho escuro: e noite) */}
      <Retangulo x={0} y={0} largura={L} altura={A} z={Z_PAREDE} cor={PALETA.azulMarinhoFundo} />
      {/* chao, mesma cor da parede (como na abertura), ate a faixa */}
      {alturaChao > 0 ? (
        <Retangulo
          x={0}
          y={yLimite + alturaChao / 2}
          largura={L}
          altura={alturaChao}
          z={Z_CHAO}
          cor={PALETA.azulMarinhoFundo}
        />
      ) : null}
      {/* rodape preto marcando parede/chao */}
      <Retangulo
        x={0}
        y={Math.max(yLimite + ALTURA_RODAPE / 2, yRodape)}
        largura={L}
        altura={ALTURA_RODAPE}
        z={Z_RODAPE}
        cor={PALETA.preto}
      />
      <MovelNaTela
        x={abajur.x}
        y={noChao(abajur.y)}
        escala={escala * abajur.escala}
        inclinacao={inclinacao}
        extensao={EXTENSAO_ABAJUR_SEM_MANCHA}
        fatia={FATIA_ABAJUR}
      >
        <Abajur manchaChao={false} />
      </MovelNaTela>
      <MovelNaTela
        x={movel.x}
        y={noChao(movel.y)}
        escala={escala * movel.escala}
        inclinacao={inclinacao}
        extensao={EXTENSAO_MOVEIS.movel}
        fatia={FATIA_MOVEL}
      >
        <Movel />
      </MovelNaTela>
      {frente ? (
        // chao pode ficar abaixo da faixa: a faixa (Z_FAIXA) cobre essa parte
        <MovelNaTela
          x={sofa.x}
          y={yChaoSofa(layout, yLimite)}
          escala={escala * sofa.escala}
          inclinacao={inclinacao}
          extensao={EXTENSAO_MOVEIS.sofaDois}
          fatia={FATIA_SOFA}
          girar
        >
          <Sofa
            bracos="dois"
            corEncosto={sofa.corEncosto ? PALETA[sofa.corEncosto] : undefined}
          />
        </MovelNaTela>
      ) : (
        <MovelNaTela
          x={sofa.x}
          y={noChao(sofa.y)}
          escala={escala * sofa.escala}
          inclinacao={inclinacao}
          extensao={EXTENSAO_MOVEIS.sofa}
          fatia={FATIA_SOFA}
          espelhar={sofa.lado === "direita"}
        >
          <Sofa />
        </MovelNaTela>
      )}
      {frente && layout.crianca ? (
        // na frente do sofa; mãos/colo abaixo da linha do assento ficam atras
        // da frente da almofada (CenarioTelaPrimeiroPlano)
        <FatiaAuto fatia={FATIA_CRIANCA}>
          <SilhuetaCrianca
            position={[layout.crianca.x, assentoSofaTela(layout).y, 0]}
            escala={layout.crianca.altura / ALTURA_SILHUETA}
            ladoFio={layout.crianca.ladoFio}
          />
        </FatiaAuto>
      ) : null}
    </OrdemPintor>
  );
};

// ---- "reflexo": a sala refletida no vidro da TV desligada ----
// Mesma tecnica da "sala": moveis da Sala achatados em fatias de Z, sem depth
// test (OrdemPintor). Fatias: abajur (atras), sofa, crianca (na frente do sofa).
const FATIA_CRIANCA: Fatia = [0.004, 0.0046];

// Achata os filhos numa fatia de Z medindo a extensao deles a cada render
// (para nao depender das medidas em Z de um componente de outro arquivo).
const FatiaAuto: React.FC<{ fatia: Fatia; children: React.ReactNode }> = ({ fatia, children }) => {
  const fora = useRef<Group>(null);
  const dentro = useRef<Group>(null);
  useLayoutEffect(() => {
    const g = fora.current;
    const d = dentro.current;
    if (!g || !d) return;
    g.position.z = 0;
    g.scale.z = 1;
    g.updateWorldMatrix(true, true);
    const caixa = new Box3().setFromObject(d);
    if (caixa.isEmpty()) return;
    // o pai so tem translacao/escala em x,y ao longo da cadeia: diferenca de z vale
    const zPai = new Vector3().setFromMatrixPosition(g.matrixWorld).z;
    const zMin = caixa.min.z - zPai;
    const zMax = caixa.max.z - zPai;
    const sz = zMax > zMin ? (fatia[1] - fatia[0]) / (zMax - zMin) : 1;
    g.scale.z = sz;
    g.position.z = fatia[0] - zMin * sz;
    g.updateWorldMatrix(false, true);
  });
  return (
    <group ref={fora}>
      <group ref={dentro}>{children}</group>
    </group>
  );
};

const ZFRENTE_SOFA_DOIS_GIRADO = (): number => extensaoGirada(EXTENSAO_MOVEIS.sofaDois).z[1];

/** y (tela) da linha do assento do sofa do reflexo (quina da frente da almofada). */
const yAssentoReflexo = (layout: LayoutReflexoTela): number =>
  yNaTela(
    layout.sofa.escala,
    layout.inclinacao,
    layout.sofa.y,
    SOFA_DOIS_BRACOS.assento,
    -SOFA_DOIS_BRACOS.zFrente,
    ZFRENTE_SOFA_DOIS_GIRADO(),
  );

/**
 * Pontos de assento no espaco da tela, para o "reflexo": y = linha do assento
 * (quina da frente da almofada, ate onde CenarioTelaPrimeiroPlano cobre).
 * `crianca` e onde a silhueta e desenhada; `mascote` e onde a cena poe a
 * ORIGEM do mascote sentado (z >= 0.005).
 */
export const assentosReflexoTela = (
  layout: LayoutReflexoTela,
): { crianca: { x: number; y: number }; mascote: { x: number; y: number } } => {
  const y = yAssentoReflexo(layout);
  return { crianca: { x: layout.crianca.x, y }, mascote: { x: layout.mascote.x, y } };
};

const FundoReflexo: React.FC<{ layout: LayoutReflexoTela }> = ({ layout }) => {
  const { inclinacao, sofa, abajur, crianca } = layout;
  const assento = assentosReflexoTela(layout).crianca;
  return (
    <OrdemPintor>
      <Retangulo x={0} y={0} largura={L} altura={A} z={Z_PAREDE} cor={PALETA[layout.corParede]} />
      {layout.yRodape !== null ? (
        <Retangulo
          x={0}
          y={layout.yRodape}
          largura={L}
          altura={ALTURA_RODAPE}
          z={Z_RODAPE}
          cor={PALETA.preto}
        />
      ) : null}
      <MovelNaTela
        x={abajur.x}
        y={abajur.y}
        escala={abajur.escala}
        inclinacao={inclinacao}
        extensao={EXTENSAO_ABAJUR_SEM_MANCHA}
        fatia={FATIA_ABAJUR}
      >
        <Abajur manchaChao={false} />
      </MovelNaTela>
      {layout.movel ? (
        <MovelNaTela
          x={layout.movel.x}
          y={layout.movel.y}
          escala={layout.movel.escala}
          inclinacao={inclinacao}
          extensao={EXTENSAO_MOVEIS.movel}
          fatia={FATIA_MOVEL}
        >
          <Movel />
        </MovelNaTela>
      ) : null}
      <MovelNaTela
        x={sofa.x}
        y={sofa.y}
        escala={sofa.escala}
        inclinacao={inclinacao}
        extensao={EXTENSAO_MOVEIS.sofaDois}
        fatia={FATIA_SOFA}
        girar
      >
        <Sofa bracos="dois" corEncosto={PALETA[sofa.corEncosto]} />
      </MovelNaTela>
      <FatiaAuto fatia={FATIA_CRIANCA}>
        <SilhuetaCrianca
          position={[assento.x, assento.y, 0]}
          escala={crianca.altura / ALTURA_SILHUETA}
          ladoFio={crianca.ladoFio}
        />
      </FatiaAuto>
    </OrdemPintor>
  );
};

// Faixas da frente do assento do sofa de frente (almofada + base, friso, costura),
// para CenarioTelaPrimeiroPlano. Mesmas contas do MovelNaTela.
type FaixaFrente = { y0: number; y1: number; cor: string; z: number };
const faixasFrenteAssento = (
  escala: number,
  inclinacao: number,
  yChao: number,
  yMin: number,
): FaixaFrente[] => {
  const m = SOFA_DOIS_BRACOS;
  const zFrenteExt = ZFRENTE_SOFA_DOIS_GIRADO();
  const yFace = (yLocal: number) => yNaTela(escala, inclinacao, yChao, yLocal, -m.zFrente, zFrenteExt);
  const yFriso = (yLocal: number) =>
    yNaTela(escala, inclinacao, yChao, yLocal, -m.zFrisos, zFrenteExt);
  return [
    // frente da almofada + base
    { y0: Math.max(yMin, yFace(0)), y1: yFace(m.assento), cor: PALETA.azulMarinho, z: 1 },
    // friso preto na quina da almofada
    { y0: yFriso(m.assento - m.frisoTopo), y1: yFriso(m.assento), cor: PALETA.preto, z: 2 },
    // costura almofada/base
    {
      y0: yFriso(m.assento - m.alturaAlmofada - m.costura / 2),
      y1: yFriso(m.assento - m.alturaAlmofada + m.costura / 2),
      cor: PALETA.preto,
      z: 2,
    },
  ];
};

const FaixasFrente: React.FC<{ faixas: FaixaFrente[]; x: number; largura: number; yMin: number }> = ({
  faixas,
  x,
  largura,
  yMin,
}) => (
  <>
    {faixas.map((f, i) => {
      const y0 = Math.max(yMin, f.y0);
      const y1 = Math.min(A / 2, f.y1);
      if (y1 <= y0) return null;
      return (
        <Retangulo
          key={i}
          x={x}
          y={(y0 + y1) / 2}
          largura={largura}
          altura={y1 - y0}
          z={Z_PRIMEIRO_PLANO + f.z * PASSO_PRIMEIRO_PLANO}
          cor={f.cor}
        />
      );
    })}
  </>
);

// Plano chapado translucido (camada escura / brilho do vidro). Sem escrita de
// profundidade: nao esconde nada que venha depois (BaloFala, estatica).
const PlanoTranslucido: React.FC<{
  x: number;
  y: number;
  largura: number;
  altura: number;
  z: number;
  giro?: number;
  cor: string;
  opacidade: number;
}> = ({ x, y, largura, altura, z, giro = 0, cor, opacidade }) => (
  <mesh position={[x, y, z]} rotation={[0, 0, giro]}>
    <planeGeometry args={[largura, altura]} />
    <meshBasicMaterial
      color={cor}
      transparent
      opacity={Math.max(0, Math.min(1, opacidade))}
      depthWrite={false}
      toneMapped={false}
    />
  </mesh>
);

// Folga das camadas que cobrem a tela inteira: o RecorteTela corta o excesso
// (planos de mundo), entao a paralaxe nunca deixa borda descoberta.
const FOLGA_CAMADA = 0.3;

const PrimeiroPlanoReflexo: React.FC<{ layout: LayoutReflexoTela }> = ({ layout }) => {
  const { sofa, camada, brilho } = layout;
  const yMin = -A / 2;
  const faixas = faixasFrenteAssento(sofa.escala, layout.inclinacao, sofa.y, yMin);
  // comprimento da faixa de brilho: cobre a diagonal da tela de ponta a ponta
  const comprimento = Math.hypot(L, A) * 2;
  return (
    <>
      <CompensaParalaxe zReferencia={zFrenteAssentoFundo()} zCamada={Z_PRIMEIRO_PLANO}>
        <FaixasFrente
          faixas={faixas}
          x={sofa.x}
          largura={SOFA_DOIS_BRACOS.meiaLarguraAssento * 2 * sofa.escala}
          yMin={yMin}
        />
      </CompensaParalaxe>
      {/* camada escura por cima de tudo (o mascote tambem e reflexo) */}
      <PlanoTranslucido
        x={0}
        y={0}
        largura={L + FOLGA_CAMADA * 2}
        altura={A + FOLGA_CAMADA * 2}
        z={Z_PRIMEIRO_PLANO + 4 * PASSO_PRIMEIRO_PLANO}
        cor={PALETA[camada.cor]}
        opacidade={camada.opacidade}
      />
      {/* brilho do vidro: faixa diagonal clara, bem sutil */}
      <PlanoTranslucido
        x={brilho.x}
        y={brilho.y}
        largura={comprimento}
        altura={brilho.largura}
        z={Z_PRIMEIRO_PLANO + 5 * PASSO_PRIMEIRO_PLANO}
        giro={(brilho.angulo * Math.PI) / 180}
        cor={PALETA[brilho.cor]}
        opacidade={brilho.opacidade}
      />
    </>
  );
};

/** `margemLegenda`: fracao da altura da tela reservada embaixo para a legenda (ex.: 0.15). */
export const CenarioTela: React.FC<CenarioTelaProps> = (props) => {
  const yLimite = yLimiteDaMargem(props.margemLegenda); // nada do cenario abaixo desta linha
  const alturaFaixa = yLimite + A / 2;
  let fundo: React.ReactNode;
  if (props.tipo === "arcoIris") {
    fundo = <FundoArcoIris yLimite={yLimite} />;
  } else if (props.tipo === "sala" && props.layout) {
    fundo = <FundoSala yLimite={yLimite} layout={props.layout} />;
  } else if (props.tipo === "reflexo" && props.layout) {
    // sem faixa da legenda: a cena e vista de longe
    return <FundoReflexo layout={props.layout} />;
  } else {
    // tipo desconhecido (ex.: storyboard antigo): so a parede escura
    fundo = (
      <Retangulo x={0} y={0} largura={L} altura={A} z={Z_FUNDO} cor={PALETA.azulMarinhoFundo} />
    );
  }
  return (
    <group>
      {fundo}
      {alturaFaixa > 0 ? (
        <Retangulo
          x={0}
          y={-A / 2 + alturaFaixa / 2}
          largura={L}
          altura={alturaFaixa}
          z={Z_FAIXA}
          cor={PALETA.azulMarinhoFundo}
        />
      ) : null}
    </group>
  );
};

// Paralaxe: a camada da frente fica em z = Z_PRIMEIRO_PLANO, mas tem de cair EXATAMENTE
// sobre a frente do sofa do fundo (z ~ 0.0038). A cada frame, escala o grupo em
// torno da projecao da camera (homotetia do plano zReferencia para o plano da
// camada, ao longo dos raios da camera): com qualquer camera, inclusive em
// movimento, a camada casa pixel a pixel com o fundo.
const CompensaParalaxe: React.FC<{ zReferencia: number; zCamada: number; children: React.ReactNode }> = ({
  zReferencia,
  zCamada,
  children,
}) => {
  const ref = useRef<Group>(null);
  const cam = useRef(new Vector3());
  useFrame(({ camera }) => {
    const g = ref.current;
    const pai = g?.parent;
    if (!g || !pai) return;
    pai.updateWorldMatrix(true, false);
    const c = pai.worldToLocal(cam.current.copy(camera.position));
    const k = (c.z - zCamada) / (c.z - zReferencia);
    if (!Number.isFinite(k) || k <= 0) return;
    g.position.set(c.x * (1 - k), c.y * (1 - k), 0);
    g.scale.set(k, k, 1);
  });
  return <group ref={ref}>{children}</group>;
};

// z (espaco da tela) da face da frente do assento do sofa de frente, no fundo.
const zFrenteAssentoFundo = (): number => {
  const ext = extensaoGirada(EXTENSAO_MOVEIS.sofaDois);
  const sz = (FATIA_SOFA[1] - FATIA_SOFA[0]) / (ext.z[1] - ext.z[0]);
  return FATIA_SOFA[0] + (-SOFA_DOIS_BRACOS.zFrente - ext.z[0]) * sz;
};

/**
 * Camada da FRENTE do cenario: o que fica na frente do mascote. Renderize
 * DEPOIS do mascote, com as mesmas props do CenarioTela.
 * So existe na "sala" com o sofa de frente: a frente da almofada/base do
 * assento (entre os bracos, do chao ate a linha do assento, com o friso da
 * quina e a costura almofada/base) cobre as pernas dobradas do mascote, e a
 * faixa da legenda e repetida por cima, para nada do mascote aparecer nela.
 * Planos chapados em z = Z_PRIMEIRO_PLANO + passos (depth test normal: o mascote, ate
 * ~0.025, fica atras; BaloFala 0.03 e estatica 0.05 por cima). Desenhados com
 * as mesmas contas do MovelNaTela e com a paralaxe compensada a cada frame
 * (CompensaParalaxe): casam pixel a pixel com o sofa do fundo.
 * "arcoIris" e sofa "lado": null.
 */
export const CenarioTelaPrimeiroPlano: React.FC<CenarioTelaProps> = (props) => {
  if (props.tipo === "reflexo") {
    return props.layout ? <PrimeiroPlanoReflexo layout={props.layout} /> : null;
  }
  if (props.tipo !== "sala" || !props.layout || props.layout.sofa.vista !== "frente") {
    return null;
  }
  const { layout } = props;
  const yLimite = yLimiteDaMargem(props.margemLegenda);
  const alturaFaixa = yLimite + A / 2;
  const s = layout.escala * layout.sofa.escala;
  const faixas = faixasFrenteAssento(s, layout.inclinacao, yChaoSofa(layout, yLimite), yLimite);
  return (
    <CompensaParalaxe zReferencia={zFrenteAssentoFundo()} zCamada={Z_PRIMEIRO_PLANO}>
      <FaixasFrente
        faixas={faixas}
        x={layout.sofa.x}
        largura={SOFA_DOIS_BRACOS.meiaLarguraAssento * 2 * s}
        yMin={yLimite}
      />
      {/* faixa da legenda repetida por cima do mascote (pes/pernas). Recuada
          das bordas da tela: com a camera fora do eixo, uma faixa ate a borda
          cobriria o bisel (ela esta na frente dele em Z). */}
      {alturaFaixa > RECUO_FAIXA_FRENTE ? (
        <Retangulo
          x={0}
          y={yLimite - (alturaFaixa - RECUO_FAIXA_FRENTE) / 2}
          largura={L - RECUO_FAIXA_FRENTE * 2}
          altura={alturaFaixa - RECUO_FAIXA_FRENTE}
          z={Z_PRIMEIRO_PLANO + 3 * PASSO_PRIMEIRO_PLANO}
          cor={PALETA.azulMarinhoFundo}
        />
      ) : null}
    </CompensaParalaxe>
  );
};
