import React from "react";
import { TELA_TV } from "../cenarios/TVTubo";
import { PALETA } from "../paleta";
import { MatChapado } from "./formasPrograma";

// TV de tubo DESLIGANDO, no espaco da tela (children do TVTubo; origem no
// centro da tela). Envolve a imagem que estava na tela (`children`):
//  - progresso em [0, fracaoLinha]: a imagem achata em Y ate virar uma linha
//    fina (altura = espessuraLinha); perto do fim a linha clara aparece por cima;
//  - progresso em [fracaoLinha, 1]: a linha encolhe em X ate ficar do tamanho
//    da espessura (um ponto), o ponto encolhe e some em progresso = 1.
// Fundo preto da tela por tras da imagem o tempo todo.
// Sem logica de tempo: a cena calcula `progresso` (0..1) a partir do storyboard.
// Formas chapadas e opacas (sem transparencia nem gradiente).

const L = TELA_TV.largura;
const A = TELA_TV.altura;

// Constantes de FORMA (nao de tempo)
const ESPESSURA_PADRAO = 0.035; // espessura da linha / diametro do ponto (espaco da tela)
// A linha clara cobre a imagem quando a imagem ja esta ate esta altura (em espessuras).
const ALTURA_LINHA_APARECE = 3;
// Curvas: achatamento rapido no inicio (como o tubo real); a linha encolhe
// rapido no inicio e o ponto final ocupa o ultimo ~1/4 da fase 2.
const EXPOENTE_Y = 2;
const EXPOENTE_X = 3;

const Z_FUNDO = 0.0002; // atras do cenario da tela (que comeca em 0.0005)
const Z_LINHA = 0.06; // na frente de tudo da tela (estatica fica em 0.05)

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type DesligarTuboProps = {
  /** 0 = imagem inteira; 1 = tela toda preta. */
  progresso: number;
  /** Fracao do progresso gasta achatando a imagem ate a linha (0..1). */
  fracaoLinha: number;
  /** Espessura da linha / tamanho do ponto, no espaco da tela. Padrao 0.035. */
  espessuraLinha?: number;
  /** Cor da linha e do ponto. Padrao amareloClaro. */
  corLinha?: "amareloClaro" | "amarelo";
  children?: React.ReactNode;
};

/** Estado geometrico do desligamento (exportado para testes/cenas). */
export const estadoDesligarTubo = (
  progresso: number,
  fracaoLinha: number,
  espessura = ESPESSURA_PADRAO,
) => {
  const p = clamp01(progresso);
  const f = clamp01(fracaoLinha);
  if (f > 0 && p < f) {
    // fase 1: a imagem achata em Y
    const v = p / f;
    const alturaImagem = Math.max(espessura, A * Math.pow(1 - v, EXPOENTE_Y));
    return {
      fase: "achatando" as const,
      alturaImagem,
      linha: alturaImagem <= espessura * ALTURA_LINHA_APARECE ? { largura: L, altura: espessura } : null,
      ponto: 0,
    };
  }
  // fase 2: a linha encolhe em X ate ficar do tamanho da espessura (um ponto);
  // depois o ponto encolhe ate sumir, mais devagar (raiz), para ficar visivel.
  const u = f < 1 ? clamp01((p - f) / (1 - f)) : 1;
  const resto = 1 - u;
  const largura = L * Math.pow(resto, EXPOENTE_X);
  if (largura > espessura) {
    return {
      fase: "encolhendo" as const,
      alturaImagem: 0,
      linha: { largura, altura: espessura },
      ponto: 0,
    };
  }
  // trecho do ponto: resto em [0, restoPonto]
  const restoPonto = Math.pow(espessura / L, 1 / EXPOENTE_X);
  return {
    fase: "encolhendo" as const,
    alturaImagem: 0,
    linha: null,
    ponto: resto > 0 ? espessura * Math.sqrt(resto / restoPonto) : 0, // diametro
  };
};

export const DesligarTubo: React.FC<DesligarTuboProps> = ({
  progresso,
  fracaoLinha,
  espessuraLinha = ESPESSURA_PADRAO,
  corLinha = "amareloClaro",
  children,
}) => {
  const e = estadoDesligarTubo(progresso, fracaoLinha, espessuraLinha);
  const cor = PALETA[corLinha];
  const sy = Math.max(1e-4, e.alturaImagem / A);
  return (
    <group>
      {/* fundo preto da tela */}
      <mesh position={[0, 0, Z_FUNDO]}>
        <planeGeometry args={[L, A]} />
        <MatChapado cor={PALETA.preto} />
      </mesh>
      {/* imagem anterior, achatada em Y em torno do centro (so na fase 1; fica
          montada para nao reiniciar os filhos) */}
      <group scale={[1, sy, 1]} visible={e.fase === "achatando"}>
        {children}
      </group>
      {e.linha ? (
        <mesh position={[0, 0, Z_LINHA]}>
          <planeGeometry args={[e.linha.largura, e.linha.altura]} />
          <MatChapado cor={cor} />
        </mesh>
      ) : null}
      {e.ponto > 0 ? (
        <mesh position={[0, 0, Z_LINHA]}>
          <circleGeometry args={[e.ponto / 2, 24]} />
          <MatChapado cor={cor} />
        </mesh>
      ) : null}
    </group>
  );
};
