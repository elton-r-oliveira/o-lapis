import React, { useMemo } from "react";
import { MeshBasicMaterial, PlaneGeometry } from "three";
import { random } from "remotion";
import { TELA_TV } from "../cenarios/TVTubo";
import { PALETA, PALETA_PROGRAMA } from "../paleta";

// Um quadro de "estatica" de TV (chuvisco) chapado, no espaco da tela.
// Faixas horizontais divididas em retangulos de largura aleatoria.
// Deterministico pela semente (random() do remotion): cada semente da um
// padrao diferente; a cena troca a semente por frame.
// Fica na frente de tudo dentro da tela, inclusive do mascote (z = 0.05).

const L = TELA_TV.largura;
const A = TELA_TV.altura;
const Z_ESTATICA = 0.05;
const LINHAS = 46;
const LARGURA_MIN = 0.03;
const LARGURA_MAX = 0.2;

// Cores e pesos (amarelo raro: so destaque).
const CORES: { cor: string; peso: number }[] = [
  { cor: PALETA.azulMarinho, peso: 0.3 },
  { cor: PALETA.azulMarinhoClaro, peso: 0.26 },
  { cor: PALETA_PROGRAMA.chao, peso: 0.1 },
  { cor: PALETA.amarelo, peso: 0.03 },
  // o resto fica preto (fundo)
];

type Bloco = { x: number; y: number; largura: number; altura: number; cor: number };

export const EstaticaTela: React.FC<{ semente: number }> = ({ semente }) => {
  // Geometria e materiais compartilhados (uma instancia por componente).
  const geometria = useMemo(() => new PlaneGeometry(1, 1), []);
  const materiais = useMemo(
    () => CORES.map((c) => new MeshBasicMaterial({ color: c.cor, toneMapped: false })),
    [],
  );

  const blocos = useMemo(() => {
    const lista: Bloco[] = [];
    const alturaLinha = A / LINHAS;
    for (let linha = 0; linha < LINHAS; linha++) {
      const y = -A / 2 + alturaLinha * (linha + 0.5);
      let x = -L / 2;
      let i = 0;
      while (x < L / 2) {
        const chave = `estatica-${semente}-${linha}-${i}`;
        const largura = LARGURA_MIN + random(`${chave}-l`) * (LARGURA_MAX - LARGURA_MIN);
        const sorteio = random(`${chave}-c`);
        let acumulado = 0;
        let cor = -1;
        for (let c = 0; c < CORES.length; c++) {
          acumulado += CORES[c].peso;
          if (sorteio < acumulado) {
            cor = c;
            break;
          }
        }
        if (cor >= 0) {
          lista.push({
            x: x + largura / 2,
            y,
            largura,
            altura: alturaLinha * (0.55 + 0.45 * random(`${chave}-a`)),
            cor,
          });
        }
        x += largura;
        i++;
      }
    }
    return lista;
  }, [semente]);

  return (
    <group position={[0, 0, Z_ESTATICA]}>
      {/* fundo preto cobrindo a tela inteira */}
      <mesh>
        <planeGeometry args={[L, A]} />
        <meshBasicMaterial color={PALETA.preto} toneMapped={false} />
      </mesh>
      {blocos.map((b, i) => (
        <mesh
          key={i}
          geometry={geometria}
          material={materiais[b.cor]}
          position={[b.x, b.y, 0.001]}
          scale={[b.largura, b.altura, 1]}
        />
      ))}
    </group>
  );
};
