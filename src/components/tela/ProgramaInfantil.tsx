import React, { useMemo } from "react";
import { Shape } from "three";
import { TELA_TV } from "../cenarios/TVTubo";
import { PALETA, PALETA_PROGRAMA } from "../paleta";
import {
  ArcoIrisPrograma,
  CONTORNO_PROGRAMA,
  EstrelaPrograma,
  MatChapado,
} from "./formasPrograma";
import { NumeroSeteSegmentos } from "./NumeroSeteSegmentos";

// Programa infantil passando na TV (conteudo da tela, children do TVTubo).
// Desenhado no espaco da tela: origem no centro, ocupa TELA_TV.largura x
// TELA_TV.altura, plano XY voltado para +Z; camadas com pequenos offsets em Z.
// Cores pasteis (PALETA_PROGRAMA) so valem aqui dentro da tela.

const L = TELA_TV.largura;
const A = TELA_TV.altura;
const CONTORNO = CONTORNO_PROGRAMA;

// Camadas (Z)
const Z_FUNDO = 0;
const Z_CHAO = 0.002;
const Z_ARCO = 0.004;
const Z_OBJETOS = 0.008;
const Z_NUMERO = 0.014;

const Mat = MatChapado;

// Estrela e arco-iris vem de formasPrograma (compartilhados com CenarioTela).
const Estrela: React.FC<{ x: number; y: number; raio: number; giro?: number }> = (props) => (
  <EstrelaPrograma {...props} z={Z_OBJETOS} />
);

const ArcoIris: React.FC<{ x: number; y: number; raioExterno: number; faixa: number }> = (
  props,
) => <ArcoIrisPrograma {...props} z={Z_ARCO} />;

const Casinha: React.FC<{ x: number; yBase: number }> = ({ x, yBase }) => {
  const largura = 0.42;
  const altura = 0.32;
  const beiral = 0.06;
  const alturaTelhado = 0.22;
  const telhado = useMemo(() => {
    const s = new Shape();
    const m = largura / 2 + beiral;
    s.moveTo(-m, 0);
    s.lineTo(m, 0);
    s.lineTo(0, alturaTelhado);
    s.closePath();
    return s;
  }, []);
  const telhadoContorno = useMemo(() => {
    const s = new Shape();
    const m = largura / 2 + beiral + CONTORNO * 2;
    s.moveTo(-m, -CONTORNO);
    s.lineTo(m, -CONTORNO);
    s.lineTo(0, alturaTelhado + CONTORNO * 2);
    s.closePath();
    return s;
  }, []);
  const yCorpo = yBase + altura / 2;
  const yTelhado = yBase + altura;
  return (
    <group position={[x, 0, Z_OBJETOS]}>
      {/* corpo */}
      <mesh position={[0, yCorpo, 0]}>
        <planeGeometry args={[largura + CONTORNO * 2, altura + CONTORNO * 2]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      <mesh position={[0, yCorpo, 0.001]}>
        <planeGeometry args={[largura, altura]} />
        <Mat cor={PALETA_PROGRAMA.casa} />
      </mesh>
      {/* telhado */}
      <mesh position={[0, yTelhado, 0.002]}>
        <shapeGeometry args={[telhadoContorno]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      <mesh position={[0, yTelhado, 0.003]}>
        <shapeGeometry args={[telhado]} />
        <Mat cor={PALETA_PROGRAMA.telhado} />
      </mesh>
      {/* janela com cruz */}
      <mesh position={[0.07, yCorpo + 0.02, 0.002]}>
        <planeGeometry args={[0.15, 0.13]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      <mesh position={[0.07, yCorpo + 0.02, 0.003]}>
        <planeGeometry args={[0.12, 0.1]} />
        <Mat cor={PALETA_PROGRAMA.janela} />
      </mesh>
      <mesh position={[0.07, yCorpo + 0.02, 0.004]}>
        <planeGeometry args={[0.012, 0.1]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      <mesh position={[0.07, yCorpo + 0.02, 0.004]}>
        <planeGeometry args={[0.12, 0.012]} />
        <Mat cor={PALETA.preto} />
      </mesh>
      {/* porta */}
      <mesh position={[-0.11, yBase + 0.09, 0.002]}>
        <planeGeometry args={[0.1, 0.18]} />
        <Mat cor={PALETA_PROGRAMA.telhado} />
      </mesh>
    </group>
  );
};

const GOMOS = 6;

const Bola: React.FC<{ x: number; y: number; raio: number }> = ({ x, y, raio }) => (
  <group position={[x, y, Z_OBJETOS + 0.004]} rotation={[0, 0, 0.3]}>
    <mesh>
      <circleGeometry args={[raio + CONTORNO, 48]} />
      <Mat cor={PALETA.preto} />
    </mesh>
    {Array.from({ length: GOMOS }, (_, i) => (
      <mesh key={i} position={[0, 0, 0.001]}>
        <circleGeometry
          args={[raio, 12, (i * Math.PI * 2) / GOMOS, (Math.PI * 2) / GOMOS]}
        />
        <Mat cor={i % 2 === 0 ? PALETA_PROGRAMA.bolaA : PALETA_PROGRAMA.bolaB} />
      </mesh>
    ))}
  </group>
);

export const ProgramaInfantil: React.FC<{ numero?: string }> = ({ numero = "327" }) => {
  const yChao = -A * 0.28; // linha do horizonte do chao
  const alturaNumero = A * 0.11;
  const larguraPlaca = alturaNumero * 2.9;
  const alturaPlaca = alturaNumero * 1.5;
  const xNumero = L / 2 - 0.08 - larguraPlaca / 2;
  const yNumero = A / 2 - 0.08 - alturaPlaca / 2;

  return (
    <group>
      {/* fundo (ceu lilas) */}
      <mesh position={[0, 0, Z_FUNDO]}>
        <planeGeometry args={[L, A]} />
        <Mat cor={PALETA_PROGRAMA.fundo} />
      </mesh>
      {/* chao azul-claro */}
      <mesh position={[0, (yChao - A / 2) / 2, Z_CHAO]}>
        <planeGeometry args={[L, yChao + A / 2]} />
        <Mat cor={PALETA_PROGRAMA.chao} />
      </mesh>

      <ArcoIris x={0.0} y={yChao} raioExterno={0.62} faixa={0.075} />

      <Estrela x={-0.6} y={0.38} raio={0.15} giro={0.15} />
      <Estrela x={0.02} y={-0.24} raio={0.08} giro={-0.2} />
      <Estrela x={-0.3} y={0.62} raio={0.06} />

      <Casinha x={0.66} yBase={yChao - 0.02} />
      <Bola x={0.4} y={-0.56} raio={0.13} />

      {/* numero do canal: canto superior direito, sobre plaquinha escura */}
      <group position={[xNumero, yNumero, Z_NUMERO]}>
        <mesh>
          <planeGeometry args={[larguraPlaca, alturaPlaca]} />
          <Mat cor={PALETA.azulMarinhoFundo} />
        </mesh>
        <group position={[0, 0, 0.001]}>
          <NumeroSeteSegmentos texto={numero} altura={alturaNumero} cor={PALETA.amarelo} />
        </group>
      </group>
    </group>
  );
};
