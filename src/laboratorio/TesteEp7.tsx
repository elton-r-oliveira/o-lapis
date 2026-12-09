import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChaoCorredor, ChaoStoryboard } from "../components/cenarios/ChaoCorredor";
import { RuaNoite, RuaNoiteStoryboard } from "../components/cenarios/RuaNoite";
import { Palco } from "../components/palco/Palco";

// Laboratorio do ep. 7: a rua do Teo a noite (RuaNoite) e o chao do corredor
// visto de cima com o desenho da rua sendo riscado, ganhando vida e abrindo a
// passagem (ChaoCorredor). Dados copiados do storyboard do Ep7 (gera7.py).

const RUA_NOITE: RuaNoiteStoryboard = {"rua": {"semente": "rua-ep7", "paredeBaseY": 1480, "meioFioY": 1700, "meioFioAlturaPx": 34, "esquerda": -800, "direita": 1900, "centroPerspectivaX": 550, "inclinacaoMaxPx": 60, "tijolos": [{"x": -560, "y": 1120}, {"x": -260, "y": 640}, {"x": 560, "y": 1050}, {"x": 880, "y": 700}, {"x": 1250, "y": 1120}, {"x": 1560, "y": 640}, {"x": 140, "y": 260}, {"x": 700, "y": 300}], "tijolo": {"larguraPx": 92, "alturaPx": 44}, "juntaPx": 260, "traco": {"pressao": {"espessura": 6, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.2, "ondaPx": 70}}}, "porta": {"semente": "porta-teo-ep7", "x": 300, "baseY": 1480, "largura": 340, "altura": 800, "traco": {"pressao": {"espessura": 6, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.2, "ondaPx": 70}}}, "poste": {"semente": "poste-ep7", "x": 860, "baseY": 1660, "topoY": 420, "lado": -1, "traco": {"pressao": {"espessura": 5, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.2, "ondaPx": 70}}}, "escuro": 0.55, "luz": {"raioPx": 280, "forca": 0.55, "cone": 0.12}};

export type TesteEp7Props = { ruaNoite: RuaNoiteStoryboard; chao: ChaoStoryboard; mostrar: "rua" | "chao" };

export const TESTE_RUA_NOITE_PADRAO: TesteEp7Props = {
  ruaNoite: RUA_NOITE,
  mostrar: "rua",
  chao: {
    semente: "chao-lab",
    placaPx: 300,
    traco: { pressao: { espessura: 3, pontas: 0.4, variacao: 0.15 }, irregularidade: { amplitude: 1, ondaPx: 60 } },
    desenho: {
      ...{"semente": "rua-ep7", "x": 540, "y": 900, "escala": 1.0, "plano": 1, "risco": {"inicio": 2.4, "duracao": 13.0, "pausaEntreTracos": 0.25}, "traco": {"pressao": {"espessura": 11, "pontas": 0.35, "variacao": 0.18}, "irregularidade": {"amplitude": 1.6, "ondaPx": 60}, "segundaPassada": {"fracaoEspessura": 0.45, "amplitude": 1.6}}, "lapis": {"comprimento": 3, "encolherAte": 1, "anguloGraus": 30, "escala": 2.8, "entradaSegundos": 0.3, "levantarPx": 40, "balancoGraus": 4, "fora": "fica", "afastamento": {"x": 80, "y": 120}}, "vida": {"em": 15.6, "entradaCorSegundos": 0.25, "estalo": {"intensidade": 1, "limite": 0.08, "frequencia": 2.6, "amortecimento": 5}, "ferver": {"quadrosPorPasso": 3, "amplitude": 1.0, "ondaPx": 55}}, "someEm": 16.9},
      risco: { inicio: 0.3, duracao: 4, pausaEntreTracos: 0.15 },
      vida: {
        em: 4.5,
        entradaCorSegundos: 0.25,
        estalo: { intensidade: 1, limite: 0.08, frequencia: 2.6, amortecimento: 5 },
        ferver: { quadrosPorPasso: 3, amplitude: 1, ondaPx: 55 },
      },
      someEm: 5.6,
    },
    semPontaEm: 4.35,
    braco: { ombro: { x: 1250, y: 2250 }, larguraPx: 110, maoRaioPx: 46 },
    passagem: {
      em: 5.6,
      abreSegundos: 0.35,
      bordaPx: 26,
      regiao: { x: 0, y: 380, largura: 1080, altura: 1620 },
      ruaNoite: RUA_NOITE,
    },
  },
};

export const TESTE_CHAO_PADRAO: TesteEp7Props = { ...TESTE_RUA_NOITE_PADRAO, mostrar: "chao" };

export const TesteEp7: React.FC<TesteEp7Props> = ({ ruaNoite, chao, mostrar }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Palco>
      {mostrar === "rua" ? (
        <RuaNoite noite={ruaNoite} id="lab-rua" />
      ) : (
        <ChaoCorredor chao={chao} t={frame / fps} />
      )}
    </Palco>
  );
};
