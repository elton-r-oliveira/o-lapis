import React, { useContext, useMemo } from "react";
import { InicioCenaSegundos } from "../tempoCena";
import { Freeze, useCurrentFrame, useVideoConfig } from "remotion";
import { transformTremida } from "../animacao/impacto";
import { suave } from "../animacao/tempo";
import {
  Boneco,
  caminhadaNoTempo,
  pegadaDaMao,
  pegadaDasMaos,
} from "../components/boneco/Boneco";
import { PegadaMaos } from "../components/boneco/BonecoVisual";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import {
  coordenadasLaboratorio,
  Laboratorio,
} from "../components/cenarios/Laboratorio";
import { SalaVidro, tremorDaPorta } from "../components/cenarios/SalaVidro";
import { Cadeira } from "../components/objetos/Cadeira";
import {
  CamaraTeste,
  coordenadasCamaraTeste,
} from "../components/cenarios/CamaraTeste";
import {
  coordenadasSalaControle,
  SalaControle,
} from "../components/cenarios/SalaControle";
import { Bam } from "../components/efeitos/Bam";
import { MarteloForma, MarteloReal } from "../components/objetos/MarteloReal";
import { Palco, Papel } from "../components/palco/Palco";
import { Cientista } from "../components/personagens/Cientista";
import { Perseguidor } from "../components/personagens/Perseguidor";
import { Desenho, estadoLapis, useAmostras } from "../components/traco/Desenho";
import { PontaLapis } from "../components/traco/PontaLapis";
import { DESENHOS } from "../desenhos";
import { PALETA } from "../estilo/paleta";
import { CenaLaboratorioStoryboard } from "../storyboard";

// O mundo real de novo (ep. 4, cenas 4 a 6), papel e grafite. Uma cena serve
// para o LABORATORIO (`lab`: o Teo sai da coluna, todos congelam, ele foge) ou
// para a SALA DO VIDRO (`sala`: risca o martelo com o toco cego, o martelo real
// salta para as maos, a marretada, o BAM! e o lapis novo).
// Camadas: papel -> cenario (fundo) -> desenho na parede -> cientistas e
// seguranças de tras -> Teo (com o martelo entre as maos) -> o lapis riscando ->
// o martelo voando -> os da frente -> cacos -> (fora da camera) o BAM!.
// No impacto, tudo dentro da camera congela uns quadros (Freeze) e treme.
// Campo/contracampo da sala de experimentos (`camara` ou `controle`): quem tem
// `atrasDoVidro` (e o Teo, com `teoAtrasDoVidro`) e desenhado entre o fundo e o
// vidro, recortado pela janela; na `camara` o Teo sai da parede monitorada.

export const CenaLaboratorio: React.FC<{
  cena: CenaLaboratorioStoryboard;
  /**
   * So o mundo (a Camera2D com tudo dentro), sem o Palco nem o que fica por
   * cima da tela: para outra cena desenhar este lugar dentro da dela (o lado B
   * do portal).
   */
  soMundo?: boolean;
}> = ({ cena, soMundo = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const teo = cena.teo;
  const inicioCena = useContext(InicioCenaSegundos);

  // o martelo riscado na parede pela mao do Teo (como a porta do beco)
  const risco = cena.martelo?.desenho;
  const dados = DESENHOS.martelo;
  const amostras = useAmostras(dados);
  let maoDireita: { alvo: { x: number; y: number }; peso: number } | null =
    null;
  let lapisRisco: ReturnType<typeof estadoLapis> = null;
  if (risco?.lapis) {
    const ini = risco.risco.inicio;
    const fim = ini + risco.risco.duracao;
    const ent = Math.max(1e-3, risco.lapis.entradaSegundos);
    if (t >= ini - ent && t < fim + ent) {
      const tt = Math.min(Math.max(t, ini), fim - 1e-3);
      const e = estadoLapis(amostras, risco, tt);
      const peso = Math.min(
        suave((t - (ini - ent)) / ent),
        suave((fim + ent - t) / ent),
      );
      if (e) maoDireita = { alvo: e.pegada, peso };
      if (t >= ini && t < fim) lapisRisco = estadoLapis(amostras, risco, t);
    }
  }

  // o martelo real: voa da parede ate as maos e fica entre elas
  const m = cena.martelo;
  const chega = m
    ? m.real.em + m.real.destacarSegundos + m.real.vooSegundos
    : 0;
  const nasMaos =
    !!m && t >= chega && (m.soltaEm === undefined || t < m.soltaEm);
  // martelo numa mao so (`teo.objetoNaMao`): o Boneco o prende na mao e o voo
  // termina exatamente nela; sem isso, o jeito antigo (entre as duas maos)
  const naMao = teo.objetoNaMao;
  const escalaMartelo =
    (naMao ? naMao.escala : (m?.escalaNaMao ?? 1)) * teo.escala;
  const destino = useMemo(
    () =>
      m
        ? (tt: number) => {
            if (naMao) {
              const o = pegadaDaMao(teo, tt, fps, inicioCena).objeto;
              if (o) return o;
            }
            const p = pegadaDasMaos(teo, tt, fps, inicioCena);
            return {
              x: p.centro.x,
              y: p.centro.y,
              anguloGraus: p.angulo + 90,
              escala: m.escalaNaMao * teo.escala,
            };
          }
        : undefined,
    [m, teo, fps, inicioCena, naMao],
  );
  const marteloNasMaos = (p: PegadaMaos) =>
    m ? (
      <g
        transform={`translate(${p.centro.x} ${p.centro.y}) rotate(${p.angulo + 90}) scale(${m.escalaNaMao})`}
      >
        <MarteloForma id={`${cena.id}-martelo`} />
      </g>
    ) : null;
  // largado (`soltaEm`): cai da mao ate `noChao` em `quedaSegundos` (gravidade:
  // y acelera; o angulo gira ate o do chao), depois fica la
  const quedaMartelo = (() => {
    if (!m?.noChao || m.soltaEm === undefined || t < m.soltaEm || !destino)
      return null;
    const q = Math.max(1e-3, m.quedaSegundos ?? 0.3);
    const u = Math.min(1, (t - m.soltaEm) / q);
    if (u >= 1) return { ...m.noChao, escala: escalaMartelo };
    const de = destino(m.soltaEm - 1 / fps);
    return {
      x: de.x + (m.noChao.x - de.x) * u,
      y: de.y + (m.noChao.y - de.y) * u * u,
      anguloGraus: de.anguloGraus + (m.noChao.anguloGraus - de.anguloGraus) * u,
      escala: de.escala + (escalaMartelo - de.escala) * u,
    };
  })();
  const atrasDoCorpo =
    !!m && (m.atrasDoCorpo ?? []).some((j) => t >= j.de && t < j.ate);

  // o Teo saindo da coluna/parede: so o que passou da face aparece
  const faceSaida = cena.lab
    ? coordenadasLaboratorio(cena.lab).faceSaidaX
    : cena.camara
      ? coordenadasCamaraTeste(cena.camara).faceSaidaX
      : null;
  const idSaida = `${cena.id}-saida`;

  // saindo pela porta da camara: sobe ate a linha da parede (entra no vao) e o
  // batente direito o esconde (atras da parede)
  const pelaPorta = cena.teoSaiPelaPorta;
  const portaCamara = cena.camara
    ? coordenadasCamaraTeste(cena.camara).porta
    : null;
  const naPorta = !!pelaPorta && !!portaCamara && t >= pelaPorta.em;
  const uPorta =
    naPorta && pelaPorta
      ? suave(
          Math.min(1, (t - pelaPorta.em) / Math.max(1e-3, pelaPorta.segundos)),
        )
      : 0;
  const idPorta = `${cena.id}-porta-saida`;

  // o vidro de observacao: quem esta do outro lado e recortado pela janela
  const ctl = cena.controle ? coordenadasSalaControle(cena.controle) : null;
  const janela = cena.camara
    ? coordenadasCamaraTeste(cena.camara).janela
    : ctl
      ? ctl.janela
      : null;
  const idJanela = `${cena.id}-janela`;
  const idAlem = `${cena.id}-alem`;

  const todosCientistas = cena.cientistas ?? [];
  const todosSeguras = cena.perseguidores ?? [];
  const cientistasAlem = todosCientistas.filter((c) => c.atrasDoVidro);
  const segurasAlem = todosSeguras.filter((p) => p.atrasDoVidro);
  const cientistas = todosCientistas.filter((c) => !c.atrasDoVidro);
  const seguras = todosSeguras.filter((p) => !p.atrasDoVidro);
  const atras = seguras.filter((p) => !p.naFrente);
  const frente = seguras.filter((p) => p.naFrente);

  // a cadeira (ep. 5): anda com a mao de quem empurra e treme com a porta da sala
  const cd = cena.cadeira;
  // (anda o mesmo que o corpo do Teo andou desde `segue.de`: arrastada no chao)
  const dxMao = (tt: number) => {
    const sg = cd?.segue;
    if (!sg) return 0;
    const mx = (u: number) => caminhadaNoTempo(teo, u).dx;
    return mx(Math.min(Math.max(tt, sg.de), sg.ate)) - mx(sg.de);
  };
  const cadeira = cd ? (
    <Cadeira
      cadeira={cd}
      t={t}
      dxMao={dxMao(t)}
      dxMaoQuebra={cd.quebra ? dxMao(cd.quebra.em) : 0}
      tremorPx={cena.sala ? tremorDaPorta(cena.sala, t).tremor : 0}
    />
  ) : null;

  const imp = cena.impacto;
  const congelado = !!imp && t >= imp.em && t < imp.em + imp.congelaSegundos;

  const mundo = (
    <Camera2D
      camera={cena.camera}
      semente={cena.id}
      duracaoSegundos={cena.duracaoSegundos}
    >
      <Papel />
      {cena.lab ? <Laboratorio lab={cena.lab} /> : null}
      {cena.sala ? <SalaVidro sala={cena.sala} camada="fundo" /> : null}
      {cadeira}
      {cena.camara ? <CamaraTeste camara={cena.camara} camada="fundo" /> : null}
      {cena.controle ? (
        <SalaControle controle={cena.controle} camada="fundo" />
      ) : null}
      {janela ? (
        <defs>
          <clipPath id={idJanela}>
            <rect
              x={janela.x}
              y={janela.y}
              width={janela.largura}
              height={janela.altura}
            />
          </clipPath>
          {ctl ? (
            <clipPath id={idAlem}>
              <rect
                x={-20000}
                y={-20000}
                width={20000 + ctl.alemFaceX}
                height={40000}
              />
            </clipPath>
          ) : null}
        </defs>
      ) : null}
      {/* do outro lado do vidro (o reflexo e a moldura vem depois, por cima) */}
      {janela ? (
        <g clipPath={`url(#${idJanela})`}>
          {cientistasAlem.map((c, k) => (
            <Cientista key={`ca${k}`} cientista={c} />
          ))}
          {segurasAlem.map((p, k) => (
            <Perseguidor key={`pa${k}`} perseguidor={p} />
          ))}
          {cena.teoAtrasDoVidro && ctl ? (
            <g clipPath={`url(#${idAlem})`}>
              <Boneco boneco={teo} />
            </g>
          ) : null}
        </g>
      ) : null}
      {cena.camara ? <CamaraTeste camara={cena.camara} camada="vidro" /> : null}
      {cena.camara ? (
        <CamaraTeste camara={cena.camara} camada="frente" />
      ) : null}
      {cena.controle ? (
        <SalaControle controle={cena.controle} camada="vidro" />
      ) : null}
      {cena.controle ? (
        <SalaControle controle={cena.controle} camada="mesa" />
      ) : null}
      {risco ? (
        <Desenho dados={dados} desenho={risco} desenharLapis={false} />
      ) : null}
      {cientistas
        .filter((c) => !c.naFrente)
        .map((c, k) => (
          <Cientista key={`c${k}`} cientista={c} />
        ))}
      {atras.map((p, k) => (
        <Perseguidor key={`p${k}`} perseguidor={p} />
      ))}
      {faceSaida !== null && cena.teoSaiDaColuna ? (
        <defs>
          <clipPath id={idSaida}>
            <rect x={faceSaida} y={-6000} width={20000} height={12000} />
          </clipPath>
        </defs>
      ) : null}
      {naPorta && portaCamara ? (
        <defs>
          <clipPath id={idPorta}>
            <rect
              x={-20000}
              y={-20000}
              width={20000 + portaCamara.direita}
              height={40000}
            />
          </clipPath>
        </defs>
      ) : null}
      {/* os cacos voam atras do Teo (nunca na frente do rosto) */}
      {cena.sala ? <SalaVidro sala={cena.sala} camada="cacos" /> : null}
      {cena.teoAtrasDoVidro ? null : (
        <g
          clipPath={
            naPorta
              ? `url(#${idPorta})`
              : faceSaida !== null && cena.teoSaiDaColuna
                ? `url(#${idSaida})`
                : undefined
          }
          transform={
            naPorta && portaCamara
              ? `translate(0 ${-(teo.y - portaCamara.baseY) * uPorta})`
              : undefined
          }
        >
          <Boneco
            boneco={teo}
            maoDireita={maoDireita}
            entreMaos={
              nasMaos && !naMao
                ? { desenho: marteloNasMaos, atras: atrasDoCorpo }
                : null
            }
            desenhoNaMao={
              nasMaos && naMao
                ? () => <MarteloForma id={`${cena.id}-martelo`} />
                : null
            }
          />
        </g>
      )}
      {lapisRisco && risco?.lapis ? (
        <PontaLapis
          x={lapisRisco.ponta.x}
          y={lapisRisco.ponta.y}
          anguloGraus={lapisRisco.anguloGraus}
          comprimento={lapisRisco.comprimento}
          escala={risco.lapis.escala}
          semPonta={risco.lapis.semPonta ?? false}
        />
      ) : null}
      {m && risco ? (
        <MarteloReal
          martelo={m.real}
          desenho={risco}
          destinoNoTempo={destino}
          ate={chega}
        />
      ) : null}
      {/* o martelo largado no chao depois do golpe */}
      {quedaMartelo ? (
        <g
          transform={`translate(${quedaMartelo.x} ${quedaMartelo.y}) rotate(${quedaMartelo.anguloGraus}) scale(${quedaMartelo.escala})`}
        >
          <MarteloForma id={`${cena.id}-martelo-chao`} />
        </g>
      ) : null}
      {cientistas
        .filter((c) => c.naFrente)
        .map((c, k) => (
          <Cientista key={`cf${k}`} cientista={c} />
        ))}
      {frente.map((p, k) => (
        <Perseguidor key={`pf${k}`} perseguidor={p} />
      ))}
    </Camera2D>
  );

  if (soMundo) return mundo;

  return (
    <Palco>
      <g
        transform={
          imp
            ? transformTremida(t, imp, LARGURA_PALCO / 2, ALTURA_PALCO / 2)
            : undefined
        }
      >
        {congelado && imp ? (
          <Freeze frame={Math.round(imp.em * fps)}>{mundo}</Freeze>
        ) : (
          mundo
        )}
      </g>
      {cena.bam ? <Bam bam={cena.bam} /> : null}
      {cena.pretoEm !== undefined && t >= cena.pretoEm ? (
        <rect
          x={0}
          y={0}
          width={LARGURA_PALCO}
          height={ALTURA_PALCO}
          fill={PALETA.grafiteEscuro}
        />
      ) : null}
    </Palco>
  );
};
