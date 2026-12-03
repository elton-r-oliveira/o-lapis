import React from "react";
import { PALETA } from "../paleta";
import { PROPORCOES_CRIANCA as P } from "./Crianca";

// A mesma crianca da <Crianca/>, vista DE FRENTE, sentada, como silhueta preta
// chapada (PALETA.preto) sem nenhum detalhe interno. Feita para aparecer
// dentro da tela da TV (ex.: reflexo na tela desligada), no espaco da tela.
//
// Plana: formas chapadas no plano XY (z = 0), sem profundidade.
// ORIGEM: ponto do assento (onde o quadril toca a almofada), centro em x.
// Proporcoes: as mesmas constantes da Crianca (PROPORCOES_CRIANCA). Vista de
// frente, o X da crianca de costas fica espelhado (o topete troca de lado).
//
// Um fio de luz fino (PALETA.amareloApagado) contorna UM lado da cabeca e do
// ombro, o lado do abajur: copias das formas, deslocadas para esse lado e
// desenhadas ATRAS da silhueta; so aparece o crescente que sai da borda.
// Totalmente estatica.

type Vec2 = [number, number];
type Vec3 = [number, number, number];

export type SilhuetaCriancaProps = {
  /** Posicao da ORIGEM (assento). */
  position?: Vec3;
  /** Escala uniforme em XY (z nao escala: a separacao do fio fica constante). */
  escala?: number;
  /** Lado do abajur (onde aparece o fio de luz), em coordenadas da tela. */
  ladoFio: "esquerda" | "direita";
  /** Espessura maxima do fio de luz, em unidades do componente. */
  espessuraFio?: number;
};

// ---------------------------------------------------------------------------
// Pose de frente (sem tempo). Pontos no plano XY, origem no assento.
// ---------------------------------------------------------------------------
/** Centro da cabeca. */
const CABECA: Vec2 = [0, P.pescocoY + P.cabecaAltura];
/** Topete: mesmo lugar da Crianca, espelhado em X (vista de frente). */
const TOPETE_CENTRO: Vec2 = [
  -0.06,
  CABECA[1] + P.cabeloOffset[1] + P.cabeloRaio * 0.93,
];
const TOPETE_ROTACAO = 0.5; // rad (na Crianca: -0.5, espelhado)
/** POSE: cotovelo (lado +X; o outro e espelhado). Braco caido ao lado do tronco. */
const COTOVELO: Vec2 = [0.4, 0.3];
/** POSE: centro da mao, no colo (as pontas passam um pouco da borda do colo). */
const MAO: Vec2 = [0.075, -0.075];
const MAO_ROTACAO = 0.45; // rad, dedos apontando para baixo e para dentro
/** POSE: colo (coxas vistas de frente, encurtadas): centro e semi-eixos. */
const COLO: Vec2 = [0, -0.03];
const COLO_SEMI: Vec2 = [0.3, 0.11];

/** Profundidade do fio atras da silhueta (z local, nao escalado). */
const Z_FIO = -0.002;
/** Direcao do fio: para o lado do abajur e um pouco para cima (luz de cima). */
const FIO_SUBIDA = 0.35;

// Meia-altura vertical de uma elipse girada.
const extensaoY = (a: number, b: number, rot: number) =>
  Math.hypot(a * Math.sin(rot), b * Math.cos(rot));
const extensaoX = (a: number, b: number, rot: number) =>
  Math.hypot(a * Math.cos(rot), b * Math.sin(rot));

/** Do assento (y = 0) ate o topo do cabelo (topete incluso), em unidades do componente. */
export const ALTURA_SILHUETA = Math.max(
  CABECA[1] + P.cabeloOffset[1] + P.cabeloRaio,
  TOPETE_CENTRO[1] +
    extensaoY(P.topeteSemi[0], P.topeteSemi[1], TOPETE_ROTACAO),
);

/** Largura total (cotovelo a cotovelo), em unidades do componente. */
export const LARGURA_SILHUETA =
  2 *
  Math.max(
    COTOVELO[0] + P.bracoRaio,
    P.articulacaoOmbro[0] + P.mangaRaio,
    P.ombroMeio + P.ombroRaio,
    P.orelhaPos[0] + P.orelhaSemi[0],
    COLO[0] + COLO_SEMI[0],
    P.troncoSemi[0],
    -TOPETE_CENTRO[0] +
      extensaoX(P.topeteSemi[0], P.topeteSemi[1], TOPETE_ROTACAO),
  );

/** y mais baixo da silhueta (pontas das maos, abaixo do assento). */
export const BASE_SILHUETA = Math.min(
  COLO[1] - COLO_SEMI[1],
  MAO[1] - extensaoY(P.maoSemi[0], P.maoSemi[1], MAO_ROTACAO),
  P.quadrilY - P.quadrilSemi[1],
);

// ---------------------------------------------------------------------------
// Formas chapadas
// ---------------------------------------------------------------------------
const Mat: React.FC<{ cor: string }> = ({ cor }) => (
  <meshBasicMaterial color={cor} toneMapped={false} />
);

const Elipse: React.FC<{
  centro: Vec2;
  semi: Vec2;
  rot?: number;
  cor: string;
  z?: number;
}> = ({ centro, semi, rot = 0, cor, z = 0 }) => (
  <mesh
    position={[centro[0], centro[1], z]}
    rotation={[0, 0, rot]}
    scale={[semi[0], semi[1], 1]}
  >
    <circleGeometry args={[1, 48]} />
    <Mat cor={cor} />
  </mesh>
);

// Capsula 2D entre dois pontos.
const Segmento: React.FC<{
  de: Vec2;
  ate: Vec2;
  raio: number;
  cor: string;
  z?: number;
}> = ({ de, ate, raio, cor, z = 0 }) => {
  const dx = ate[0] - de[0];
  const dy = ate[1] - de[1];
  const comprimento = Math.hypot(dx, dy);
  return (
    <group>
      <mesh
        position={[(de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2, z]}
        rotation={[0, 0, Math.atan2(dy, dx)]}
      >
        <planeGeometry args={[comprimento, raio * 2]} />
        <Mat cor={cor} />
      </mesh>
      <Elipse centro={de} semi={[raio, raio]} cor={cor} z={z} />
      <Elipse centro={ate} semi={[raio, raio]} cor={cor} z={z} />
    </group>
  );
};

// Cabeca, cabelo, topete e orelhas (as formas que tambem ganham o fio).
const formasCabeca = (cor: string, z: number, d: Vec2, lado: 1 | -1 | 0) => {
  const m = (p: Vec2): Vec2 => [p[0] + d[0], p[1] + d[1]];
  const orelhas: Array<1 | -1> = lado === 0 ? [1, -1] : [lado];
  return (
    <>
      <Elipse centro={m(CABECA)} semi={[P.cabecaRaio, P.cabecaRaio]} cor={cor} z={z} />
      <Elipse
        centro={m([CABECA[0], CABECA[1] + P.cabeloOffset[1]])}
        semi={[P.cabeloRaio, P.cabeloRaio]}
        cor={cor}
        z={z}
      />
      <Elipse
        centro={m(TOPETE_CENTRO)}
        semi={[P.topeteSemi[0], P.topeteSemi[1]]}
        rot={TOPETE_ROTACAO}
        cor={cor}
        z={z}
      />
      {orelhas.map((l) => (
        <Elipse
          key={l}
          centro={m([l * P.orelhaPos[0], CABECA[1] + P.orelhaPos[1]])}
          semi={[P.orelhaSemi[0], P.orelhaSemi[1]]}
          cor={cor}
          z={z}
        />
      ))}
    </>
  );
};

// Linha dos ombros: capsula da Crianca, levemente caida do pescoco para fora
// (de frente, ombro arredondado). Um lado (fio) ou os dois (silhueta).
const QUEDA_OMBRO = 0.05;
const formaOmbro = (cor: string, z: number, d: Vec2, lado: 1 | -1 | 0) => {
  const lados: Array<1 | -1> = lado === 0 ? [1, -1] : [lado];
  return (
    <>
      {lados.map((l) => (
        <Segmento
          key={l}
          de={[d[0], P.ombroY + QUEDA_OMBRO / 2 + d[1]]}
          ate={[l * P.ombroMeio + d[0], P.ombroY - QUEDA_OMBRO / 2 + d[1]]}
          raio={P.ombroRaio}
          cor={cor}
          z={z}
        />
      ))}
    </>
  );
};

export const SilhuetaCrianca: React.FC<SilhuetaCriancaProps> = ({
  position,
  escala = 1,
  ladoFio,
  espessuraFio = 0.018,
}) => {
  const preto = PALETA.preto;
  const lado: 1 | -1 = ladoFio === "direita" ? 1 : -1;
  const d: Vec2 = [lado * espessuraFio, espessuraFio * FIO_SUBIDA];
  return (
    <group position={position} scale={[escala, escala, 1]}>
      {/* Silhueta preta (z = 0) */}
      {formasCabeca(preto, 0, [0, 0], 0)}
      <Segmento
        de={[0, CABECA[1] - P.cabecaRaio]}
        ate={[0, P.ombroY]}
        raio={P.pescocoRaio}
        cor={preto}
      />
      {formaOmbro(preto, 0, [0, 0], 0)}
      <Elipse
        centro={[0, P.troncoY]}
        semi={[P.troncoSemi[0], P.troncoSemi[1]]}
        cor={preto}
      />
      <Elipse
        centro={[0, P.quadrilY]}
        semi={[P.quadrilSemi[0], P.quadrilSemi[1]]}
        cor={preto}
      />
      <Elipse centro={COLO} semi={COLO_SEMI} cor={preto} />
      {([1, -1] as const).map((l) => {
        const ombro: Vec2 = [l * P.articulacaoOmbro[0], P.articulacaoOmbro[1]];
        const cotovelo: Vec2 = [l * COTOVELO[0], COTOVELO[1]];
        const mao: Vec2 = [l * MAO[0], MAO[1]];
        return (
          <group key={l}>
            {/* Manga na metade de cima do braco (como na Crianca), braco fino embaixo */}
            <Segmento
              de={ombro}
              ate={[(ombro[0] + cotovelo[0]) / 2, (ombro[1] + cotovelo[1]) / 2]}
              raio={P.mangaRaio}
              cor={preto}
            />
            <Segmento de={ombro} ate={cotovelo} raio={P.bracoRaio} cor={preto} />
            <Segmento de={cotovelo} ate={mao} raio={P.antebracoRaio} cor={preto} />
            <Elipse
              centro={mao}
              semi={[P.maoSemi[0], P.maoSemi[1]]}
              rot={-l * MAO_ROTACAO}
              cor={preto}
            />
          </group>
        );
      })}

      {/* Fio de luz: copias deslocadas para o lado do abajur, atras do preto */}
      {formasCabeca(PALETA.amareloApagado, Z_FIO, d, lado)}
      {formaOmbro(PALETA.amareloApagado, Z_FIO, d, lado)}
    </group>
  );
};
