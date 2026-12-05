import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import { Beco } from "../components/cenarios/Beco";
import { Interrogacao } from "../components/balao/Interrogacao";
import {
  chaoDaParede,
  desenhoMacaneta,
  desenhoPortaParede,
  maoNaMacaneta,
  portaFechouAtras,
  PortaParedeReal,
  PontaQuebrando,
  pontoPorta,
  PovMacaneta,
} from "../components/cenarios/PortaParede";
import {
  Desenho,
  DesenhoDados,
  DesenhoStoryboard,
  estadoLapis,
  useAmostras,
} from "../components/traco/Desenho";
import { caminhadaNoTempo } from "../components/boneco/Boneco";
import { estadoMarcha } from "../components/boneco/marcha";
import { PontaLapis } from "../components/traco/PontaLapis";
import { suave } from "../animacao/tempo";
import { Perseguidor } from "../components/personagens/Perseguidor";
import { PovBeco } from "../components/cenarios/PovBeco";
import { Palco, Papel } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaBecoStoryboard } from "../storyboard";
import { alvoDoTeo } from "./alvoCamera";

// Beco (ep. 2, cena 5). Camadas: papel -> beco (parede de tijolos, parede do
// fundo, chao) -> porta riscada na parede do fundo, a porta real e a macaneta
// (ep. 3) -> perseguidores atras do Teo -> lapis riscando -> Teo (recortado
// pelo vao quando entra) -> folha da porta, se o Teo ja esta entrando ->
// perseguidores na frente -> ponta quebrando, "?"/"!" -> tela escura no corte
// final (fora da camera, cobre o quadro).

const VAZIO: DesenhoDados = {
  tracos: [],
  centroCor: { x: 0, y: 0 },
  pivoEstalo: { x: 0, y: 0 },
  raioCor: 1,
};
export const CenaBeco: React.FC<{ cena: CenaBecoStoryboard }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const perseguidores = [...(cena.perseguidores ?? [])].sort(
    (a, b) => a.y - b.y,
  );
  const atras = perseguidores.filter((p) => p.y <= cena.teo.y);
  const frente = perseguidores.filter((p) => p.y > cena.teo.y);
  // porta riscada pela mao do Teo (como os desenhos na parede da rua) e,
  // depois, a macaneta com o ultimo grafite
  const porta = cena.portaParede;
  const mac = porta?.macaneta;
  const dados = useMemo(
    () => (porta ? desenhoPortaParede(cena.beco, porta) : VAZIO),
    [cena.beco, porta],
  );
  const dadosMac = useMemo(
    () => (porta && porta.macaneta ? desenhoMacaneta(cena.beco, porta) : VAZIO),
    [cena.beco, porta],
  );
  const amostras = useAmostras(dados);
  const amostrasMac = useAmostras(dadosMac);
  const riscos: { c: DesenhoStoryboard; a: typeof amostras }[] = [];
  if (porta) riscos.push({ c: porta.desenho, a: amostras });
  if (mac) riscos.push({ c: mac.desenho, a: amostrasMac });
  let lapisRisco: ReturnType<typeof estadoLapis> = null;
  let lapisRiscoCfg: DesenhoStoryboard | null = null;
  let maoDireita: { alvo: { x: number; y: number }; peso: number } | null =
    null;
  for (const { c, a } of riscos) {
    if (!c.lapis) continue;
    const ini = c.risco.inicio;
    const fim = ini + c.risco.duracao;
    const ent = Math.max(1e-3, c.lapis.entradaSegundos);
    if (t >= ini - ent && t < fim + ent) {
      const tt = Math.min(Math.max(t, ini), fim - 1e-3);
      const e = estadoLapis(a, c, tt);
      const peso = Math.min(
        suave((t - (ini - ent)) / ent),
        suave((fim + ent - t) / ent),
      );
      if (e) maoDireita = { alvo: e.pegada, peso };
      if (t >= ini && t < fim) {
        lapisRisco = estadoLapis(a, c, t);
        lapisRiscoCfg = c;
      }
    }
  }
  // depois do risco, a mao segura a alavanca e gira junto com ela
  if (!maoDireita && porta) maoDireita = maoNaMacaneta(cena.beco, porta, t);
  // a ponta quebra no ultimo traco da macaneta: dali em diante, toco sem ponta
  const quebra = mac?.quebraPonta;
  const pontaQuebrada = !!quebra && t >= quebra.em;
  const naQuebra =
    quebra && mac ? estadoLapis(amostrasMac, mac.desenho, quebra.em) : null;
  // o Teo entrando pelo vao: sobe ate a soleira, diminui, e so aparece fora
  // da parede ou dentro do vao; depois que a folha bate, some
  const entrada = porta?.entrada;
  const teoEntrando = !!entrada && t >= entrada.inicio;
  const teoSumiu = !!porta && portaFechouAtras(porta, t);
  // a folha aberta fica ATRAS do Teo (ele esta na soleira, mais perto da
  // camera); so quando ela comeca a fechar ele ja esta la dentro, atras dela
  const folhaNaFrente =
    teoEntrando && !!porta?.fechar && t >= porta.fechar.em;
  let transformTeo: string | undefined;
  let recorte: React.ReactNode = null;
  const idRecorte = `vao-${cena.id}`;
  if (porta && entrada && teoEntrando) {
    const b = cena.teo;
    const dx = b.marcha ? estadoMarcha(b, t, false).dx : caminhadaNoTempo(b, t).dx;
    const pe = { x: b.x + dx, y: b.y };
    const u = suave(
      (t - entrada.inicio) / Math.max(1e-3, entrada.fim - entrada.inicio),
    );
    const dy = (Math.min(b.y, chaoDaParede(cena.beco, pe.x)) - b.y) * u;
    const k = 1 + (entrada.escala - 1) * u;
    transformTeo = `translate(${pe.x} ${pe.y + dy}) scale(${k}) translate(${-pe.x} ${-pe.y})`;
    // ja do outro lado: anda para o fundo do rascunho (diminui rumo ao
    // horizonte, no meio do vao)
    if (entrada.fundo && t > entrada.fim) {
      const u2 = suave(
        (t - entrada.fim) / Math.max(1e-3, entrada.fundo.ate - entrada.fim),
      );
      const k2 = 1 + (entrada.fundo.escala - 1) * u2;
      const piv = {
        x: pontoPorta(cena.beco, porta, 0.5, 0).x,
        y: cena.beco.fuga.y,
      };
      transformTeo = `translate(${piv.x} ${piv.y}) scale(${k2}) translate(${-piv.x} ${-piv.y}) ${transformTeo}`;
    }
    // visivel: antes da borda da folha, abaixo do pe da parede, e o vao
    const xBorda = pontoPorta(cena.beco, porta, 0.08, 0).x;
    const longe = 6000;
    // o vao segue para cima da verga: o Teo ainda esta na frente da parede,
    // entao o cabelo nao pode ser cortado pela verga
    const vaoBase = [
      pontoPorta(cena.beco, porta, 0.08, 0),
      pontoPorta(cena.beco, porta, 0.92, 0),
    ];
    const vao = [
      vaoBase[0],
      { x: vaoBase[0].x, y: -longe },
      { x: vaoBase[1].x, y: -longe },
      vaoBase[1],
    ];
    recorte = (
      <clipPath id={idRecorte} clipPathUnits="userSpaceOnUse">
        <rect x={-longe} y={-longe} width={xBorda + longe} height={2 * longe} />
        <polygon
          points={`${xBorda},${chaoDaParede(cena.beco, xBorda)} ${longe},${chaoDaParede(cena.beco, longe)} ${longe},${longe} ${xBorda},${longe}`}
        />
        <polygon points={vao.map((q) => `${q.x},${q.y}`).join(" ")} />
      </clipPath>
    );
  }
  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
        alvo={alvoDoTeo(cena.teo, cena.perseguidores)}
      >
        <Papel />
        <Beco beco={cena.beco} />
        {recorte ? <defs>{recorte}</defs> : null}
        {porta ? (
          <>
            <Desenho
              dados={dados}
              desenho={porta.desenho}
              desenharLapis={false}
            />
            <PortaParedeReal
              beco={cena.beco}
              porta={porta}
              parte={folhaNaFrente ? "fundo" : "tudo"}
            />
            {mac ? (
              <Desenho
                dados={dadosMac}
                desenho={mac.desenho}
                desenharLapis={false}
              />
            ) : null}
          </>
        ) : null}
        {atras.map((p, k) => (
          <Perseguidor key={`a${k}`} perseguidor={p} />
        ))}
        {lapisRisco && lapisRiscoCfg?.lapis ? (
          <PontaLapis
            x={lapisRisco.ponta.x}
            y={lapisRisco.ponta.y}
            anguloGraus={lapisRisco.anguloGraus}
            comprimento={lapisRisco.comprimento}
            escala={lapisRiscoCfg.lapis.escala}
            semPonta={pontaQuebrada}
          />
        ) : null}
        {teoSumiu ? null : teoEntrando ? (
          <g clipPath={`url(#${idRecorte})`}>
            <g transform={transformTeo}>
              <Boneco boneco={cena.teo} maoDireita={maoDireita} />
            </g>
          </g>
        ) : (
          <Boneco boneco={cena.teo} maoDireita={maoDireita} />
        )}
        {porta && folhaNaFrente ? (
          <PortaParedeReal beco={cena.beco} porta={porta} parte="folha" />
        ) : null}
        {frente.map((p, k) => (
          <Perseguidor key={`f${k}`} perseguidor={p} />
        ))}
        {quebra && naQuebra && mac?.desenho.lapis ? (
          <PontaQuebrando
            quebra={quebra}
            de={naQuebra.ponta}
            anguloGraus={naQuebra.anguloGraus}
            escala={mac.desenho.lapis.escala}
          />
        ) : null}
        {(cena.interrogacoes ?? []).map((q, k) => (
          <Interrogacao key={`q${k}`} interrogacao={q} />
        ))}
      </Camera2D>
      {cena.pov ? <PovBeco pov={cena.pov} beco={cena.beco} /> : null}
      {porta?.povMacaneta ? <PovMacaneta beco={cena.beco} porta={porta} /> : null}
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
