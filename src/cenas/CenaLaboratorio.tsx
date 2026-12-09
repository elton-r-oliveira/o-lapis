import React, { useContext, useMemo } from "react";
import { InicioCenaSegundos } from "../tempoCena";
import { Freeze, useCurrentFrame, useVideoConfig } from "remotion";
import { transformTremida } from "../animacao/impacto";
import { lerp, suave } from "../animacao/tempo";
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
import {
  SalaVidro,
  tampoMesaTestes,
  tremorDaPorta,
} from "../components/cenarios/SalaVidro";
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
import {
  Apagado,
  FarelosApagado,
  maoNoApagado,
  pontoApagando,
} from "../components/efeitos/Apagado";
import { Borracha, tamanhoBorracha } from "../components/objetos/Borracha";
import { maosDoTeo } from "./maosDoTeo";
import { escalaDeformacao, pulsoElastico } from "../animacao/deformacao";
import { Palco, Papel } from "../components/palco/Palco";
import { Cientista } from "../components/personagens/Cientista";
import {
  CHAPEU_MEIO,
  ChapeuSolto,
  Perseguidor,
} from "../components/personagens/Perseguidor";
import {
  Desenho,
  DesenhoStoryboard,
  estadoLapis,
  useAmostras,
} from "../components/traco/Desenho";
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
  // ep. 5: o martelo TORTO (desenho e objeto real com a mesma silhueta)
  const formaMartelo = cena.martelo?.forma ?? "reto";
  const dados =
    formaMartelo === "torto" ? DESENHOS.marteloTorto : DESENHOS.martelo;
  const amostras = useAmostras(dados);
  // o buraco no chao (ep. 6) e o que a borracha apagou (eps. 5 e 6)
  const tb = cena.buraco;
  const apagados = cena.apagados ?? [];
  const anel = tb ? apagados[tb.anel] : undefined;
  let maoDireita: { alvo: { x: number; y: number }; peso: number } | null =
    null;
  let lapisRisco: ReturnType<typeof estadoLapis> = null;
  let lapisRiscoDe: DesenhoStoryboard | null = null;
  // a mao segue o lapis do desenho que esta sendo riscado agora
  for (const [rr, am] of [[risco, amostras]] as const) {
    if (!rr?.lapis || maoDireita) continue;
    const ini = rr.risco.inicio;
    const fim = ini + rr.risco.duracao;
    const ent = Math.max(1e-3, rr.lapis.entradaSegundos);
    if (t >= ini - ent && t < fim + ent) {
      const tt = Math.min(Math.max(t, ini), fim - 1e-3);
      const e = estadoLapis(am, rr, tt);
      const peso = Math.min(
        suave((t - (ini - ent)) / ent),
        suave((fim + ent - t) / ent),
      );
      if (e) maoDireita = { alvo: e.pegada, peso };
      if (t >= ini && t < fim) {
        lapisRisco = estadoLapis(am, rr, t);
        lapisRiscoDe = rr;
      }
    }
  }
  // a mao direita segue a borracha esfregando
  for (const a of apagados) {
    if (maoDireita) break;
    maoDireita = maoNoApagado(a, t);
  }

  // ep. 6: o Teo corre em volta esfregando o chao; o corpo segue a borracha
  const corrida = (() => {
    const cr = tb?.corrida;
    const d = tb && anel ? { x: tb.x, y: tb.y } : null;
    if (!cr || !anel || !d) return null;
    const ini = anel.inicio;
    const fim = anel.fim;
    const T = Math.max(1e-3, cr.transicaoSegundos);
    if (t < ini - T || t >= fim + T) return null;
    const ponta = (tt: number) =>
      pontoApagando(anel, Math.min(Math.max(tt, ini), fim - 1e-3));
    const sentido = (tt: number) => {
      const a = ponta(Math.min(Math.max(tt, ini), fim - 0.03) - 0.02);
      const b = ponta(Math.min(Math.max(tt, ini), fim - 0.03) + 0.02);
      return b.x >= a.x ? 1 : -1;
    };
    const pes = (tt: number) => {
      const p = ponta(tt);
      const sd = sentido(tt);
      return { x: p.x + sd * cr.pesPx.x, y: p.y + cr.pesPx.y, sentido: sd };
    };
    const w = Math.min(
      suave((t - (ini - T)) / T),
      suave((fim + T - t) / T),
      1,
    );
    const dxAnda = caminhadaNoTempo(teo, t).dx;
    const base = { x: teo.x + dxAnda, y: teo.y };
    const agora = pes(t);
    const x = lerp(base.x, agora.x, w);
    const y = lerp(base.y, agora.y, w);
    const correndo = t >= ini && t < fim;
    return {
      teo: {
        ...teo,
        x: x - dxAnda,
        y,
        espelhar: w > 0.5 ? agora.sentido > 0 : teo.espelhar,
      },
      atras: w > 0.5 && agora.y < d.y,
      fantasmas: correndo
        ? Array.from({ length: cr.fantasmas.quantos }, (_, i) => {
            const k = i + 1;
            const p = pes(t - k * cr.fantasmas.atrasoSegundos);
            return {
              dx: p.x - agora.x,
              dy: p.y - agora.y,
              opacidade: cr.fantasmas.opacidade * (1 - i / cr.fantasmas.quantos),
              // cada copia na camada do lugar dela (atras ou na frente de quem esta no circulo)
              atras: p.y < d.y,
            };
          })
        : [],
      linhas: correndo
        ? Array.from({ length: cr.linhas.quantas }, (_, i) => {
            const h = (40 + (i * 320) / Math.max(1, cr.linhas.quantas - 1)) * teo.escala;
            const L = cr.linhas.comprimentoPx * (0.6 + 0.4 * ((i * 7) % 5) / 4);
            const x0 = agora.x - agora.sentido * 70;
            return {
              d: `M ${x0.toFixed(1)} ${(agora.y - h).toFixed(1)} L ${(x0 - agora.sentido * L).toFixed(1)} ${(agora.y - h).toFixed(1)}`,
            };
          })
        : [],
      espessura: cr.linhas.espessuraPx,
    };
  })();
  // o pulo por cima da boca (ep. 6): arco e sombra chapada no chao
  const pl = tb?.pulo;
  const noPulo = !!pl && t >= pl.inicio && t < pl.fim;
  const alturaPulo = noPulo && pl
    ? 4 * pl.alturaPx * ((t - pl.inicio) / (pl.fim - pl.inicio)) * (1 - (t - pl.inicio) / (pl.fim - pl.inicio))
    : 0;
  const teoBase = corrida ? corrida.teo : teo;
  const teoAgora = noPulo ? { ...teoBase, y: teoBase.y - alturaPulo } : teoBase;
  const sombraPulo =
    noPulo && pl ? (
      <ellipse
        cx={teo.x + caminhadaNoTempo(teo, t).dx}
        cy={teo.y}
        rx={80 * teo.escala * (1 - (0.4 * alturaPulo) / pl.alturaPx)}
        ry={16 * teo.escala * (1 - (0.4 * alturaPulo) / pl.alturaPx)}
        fill={PALETA.grafiteEscuro}
        opacity={0.5}
      />
    ) : null;
  const idTeoCorre = `${cena.id}-teo-corre`;

  // o martelo real: voa da parede ate as maos e fica entre elas
  const m = cena.martelo;
  const chega = m
    ? m.real.em + m.real.destacarSegundos + m.real.vooSegundos
    : 0;
  const nasMaos =
    !!m && t >= chega && (m.soltaEm === undefined || t < m.soltaEm);
  // martelo numa mao so (`teo.objetoNaMao`): o Boneco o prende na mao e o voo
  // termina exatamente nela; sem isso, o jeito antigo (entre as duas maos)
  // (com `polegar`, o objeto na mao e o polegar do joinha, nao o martelo)
  // (ep. 5 v3: com martelo, o `objetoNaMao` e do martelo ate ele largar; o toco vem depois)
  const naMao = cena.polegar || (cena.tocoNaMao && !m) ? undefined : teo.objetoNaMao;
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
        <MarteloForma id={`${cena.id}-martelo`} forma={formaMartelo} />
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
  // quem cai no buraco e desenhado por cima do buraco, recortado pela boca
  const engole = tb?.engole ?? [];
  const engolido = (p: { semente?: string }) =>
    engole.some((e) => e.quem === p.semente);
  const atras = seguras.filter((p) => !p.naFrente && !engolido(p));
  const frente = seguras.filter((p) => p.naFrente && !engolido(p));
  const idBoca = `${cena.id}-boca-buraco`;
  const boca = tb ? { x: tb.x, y: tb.y, rx: tb.rx, ry: tb.ry } : null;
  const caindo = tb
    ? engole.map((e) => {
        const p = seguras.find((q) => q.semente === e.quem);
        if (!p) return null;
        const fimQueda = e.em + Math.max(1e-3, e.quedaSegundos);
        if (t >= fimQueda) return null;
        let dx = 0;
        let dy = 0;
        let sombra: React.ReactNode = null;
        const su = e.suspensao;
        const b = boca ?? { x: 0, y: 0, rx: 0, ry: 0 };
        if (su && t >= su.em) {
          // o chao sumiu: pulinho de mola, para no ar e junta um pouco no centro
          const xs = p.x + caminhadaNoTempo(p, su.em).dx;
          const tu = Math.min(t, e.em);
          const u = Math.min(1, (tu - su.em) / Math.max(1e-3, su.subidaSegundos));
          const mola =
            u < 1
              ? suave(u) + 0.25 * Math.sin(Math.PI * u)
              : 1 + 0.08 * Math.exp(-4 * (tu - su.em - su.subidaSegundos)) *
                  Math.sin(14 * (tu - su.em - su.subidaSegundos));
          dx = (b.x - xs) * su.juntar * suave(u);
          dy = -su.alturaPx * mola;
          // a sombra chapada la no fundo, separada dos pes
          if (t < e.em + su.sombraSegundos) {
            const fundoY = b.y + b.ry * 0.35;
            sombra = (
              <ellipse
                cx={xs + dx}
                cy={fundoY}
                rx={46 * p.escala}
                ry={11 * p.escala}
                fill={PALETA.grafiteEscuro}
                opacity={0.6 * suave(u)}
              />
            );
          }
        }
        if (t >= e.em) {
          // cai reto de onde esta (de onde ficou suspenso)
          const v = Math.max(0, (t - e.em) / Math.max(1e-3, e.quedaSegundos));
          dy += e.profundidadePx * v * v;
        }
        // o recorte da boca so vale depois que ele comeca a cair
        return (
          <g key={`engole-${e.quem}`}>
            {sombra}
            <g clipPath={t >= e.em ? `url(#${idBoca})` : undefined}>
              <g transform={`translate(${dx} ${dy})`}>
                <Perseguidor perseguidor={su && t >= su.em ? { ...p, pendurado: true } : p} />
              </g>
            </g>
          </g>
        );
      })
    : [];
  // o chapeu que volta voando do tubo e cai no chao
  const ch = tb?.chapeu;
  let chapeuVoando: React.ReactNode = null;
  if (boca && ch && t >= ch.em) {
    const b = boca;
    const u = Math.min(1, (t - ch.em) / Math.max(1e-3, ch.segundos));
    const x = lerp(b.x, ch.para.x, u);
    const y = lerp(b.y, ch.para.y, u) - ch.alturaPx * Math.sin(Math.PI * u);
    const giro = 360 * ch.voltas * u;
    const [sx, sy] =
      u >= 1
        ? escalaDeformacao(pulsoElastico(t - ch.em - ch.segundos, -0.2, 3, 7))
        : [1, 1];
    const k = ch.escala * lerp(0.6, 1, Math.min(1, u * 4));
    chapeuVoando = (
      <g
        transform={`translate(${x} ${y}) rotate(${giro}) scale(${k * sx} ${k * sy})`}
      >
        <g transform={`translate(0 ${-CHAPEU_MEIO})`}>
          <ChapeuSolto />
        </g>
      </g>
    );
  }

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

  // o Teo (e o lapis do risco, logo depois dele); na corrida (ep. 6), com o
  // borrao (copias do mesmo desenho, mais fracas, para tras no caminho) e
  // linhas de velocidade
  // a borracha: na mesinha, na mao direita; o toco (ou o polegar do joinha) na esquerda
  const bo = cena.borracha;
  const tamanho = bo ? tamanhoBorracha(bo.tamanhos, t) : 100;
  const comEtiqueta = !!bo?.etiqueta && t < bo.etiqueta.ate;
  const { borrachaNaMao, naMaoEsquerda } = maosDoTeo(cena, teo, t, teoAgora.espelhar ?? false);
  const mesa = cena.sala ? tampoMesaTestes(cena.sala) : null;
  const borrachaNaMesa =
    bo?.naMesa && mesa && t < bo.naMesa.ate ? (
      <g
        transform={`translate(${mesa.x} ${mesa.y - 24 * bo.naMesa.escala}) rotate(${bo.naMesa.anguloGraus}) scale(${bo.naMesa.escala})`}
      >
        <Borracha tamanho={tamanho} etiqueta={comEtiqueta} rotMundoGraus={bo.naMesa.anguloGraus} />
      </g>
    ) : null;
  const fantasmas = (atras: boolean) =>
    corrida
      ? corrida.fantasmas.map((f, i) =>
          f.atras === atras ? (
            <use
              key={`fantasma-${i}`}
              href={`#${idTeoCorre}`}
              transform={`translate(${f.dx.toFixed(1)} ${f.dy.toFixed(1)})`}
              opacity={f.opacidade}
            />
          ) : null,
        )
      : null;
  const teoEl = (
    <>
      {sombraPulo}
      {corrida
        ? corrida.linhas.map((l, i) => (
            <path
              key={`veloc-${i}`}
              d={l.d}
              stroke={PALETA.grafiteEscuro}
              strokeWidth={corrida.espessura}
              strokeLinecap="round"
            />
          ))
        : null}
      {cena.teoAtrasDoVidro ? null : (
        <g
          id={corrida ? idTeoCorre : undefined}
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
            boneco={teoAgora}
            maoDireita={maoDireita}
            entreMaos={
              nasMaos && !naMao
                ? { desenho: marteloNasMaos, atras: atrasDoCorpo }
                : null
            }
            desenhoNaMao={
              nasMaos && naMao
                ? () => <MarteloForma id={`${cena.id}-martelo`} forma={formaMartelo} />
                : naMaoEsquerda
            }
            objetoNaMaoD={borrachaNaMao}
          />
        </g>
      )}
      {lapisRisco && lapisRiscoDe?.lapis ? (
        <PontaLapis
          x={lapisRisco.ponta.x}
          y={lapisRisco.ponta.y}
          anguloGraus={lapisRisco.anguloGraus}
          comprimento={lapisRisco.comprimento}
          escala={lapisRiscoDe.lapis.escala}
          semPonta={lapisRiscoDe.lapis.semPonta ?? false}
        />
      ) : null}
    </>
  );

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
      {/* o que a borracha apagou: o buraco mostra o que estava atras */}
      {apagados.map((a, i) => (
        <Apagado key={`apagado-${i}`} apagado={a} t={t} id={`${cena.id}-apagado-${i}`}>
          {a.fundo === "escuro" ? (
            // a lateral clara do disco so aparece com o anel fechado: antes e so o sulco escuro
            <FundoEscuro
              buraco={tb}
              lateral={
                a.escuro
                  ? suave(
                      (t - (a.fim - a.escuro.lateralSegundos)) /
                        Math.max(1e-3, a.escuro.lateralSegundos),
                    )
                  : 1
              }
            />
          ) : (
            <FundoCorredor
              espia={cena.espia?.apagado === i ? cena.espia : undefined}
              rodapeY={a.corredor?.rodapeY}
              t={t}
            />
          )}
        </Apagado>
      ))}
      {tb ? <DiscoDoChao buraco={tb} t={t} id={`${cena.id}-disco`} /> : null}
      {borrachaNaMesa}
      {cientistas
        .filter((c) => !c.naFrente)
        .map((c, k) => (
          <Cientista key={`c${k}`} cientista={c} />
        ))}
      {fantasmas(true)}
      {corrida?.atras ? teoEl : null}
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
      {/* quem cai no buraco, recortado pela boca */}
      {boca ? (
        <>
          <defs>
            <clipPath id={idBoca}>
              <rect x={boca.x - 20000} y={boca.y - 20000} width={40000} height={20000} />
              <ellipse cx={boca.x} cy={boca.y} rx={boca.rx} ry={boca.ry} />
            </clipPath>
          </defs>
          {caindo}
        </>
      ) : null}
      {apagados.map((a, i) => (
        <FarelosApagado key={`farelos-${i}`} apagado={a} t={t} />
      ))}
      {fantasmas(false)}
      {corrida?.atras ? null : teoEl}
      {m && risco ? (
        <MarteloReal
          martelo={m.real}
          desenho={risco}
          destinoNoTempo={destino}
          ate={chega}
          forma={formaMartelo}
        />
      ) : null}
      {/* o martelo largado no chao depois do golpe */}
      {quedaMartelo ? (
        <g
          transform={`translate(${quedaMartelo.x} ${quedaMartelo.y}) rotate(${quedaMartelo.anguloGraus}) scale(${quedaMartelo.escala})`}
        >
          <MarteloForma id={`${cena.id}-martelo-chao`} forma={formaMartelo} />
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
      {chapeuVoando}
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

type Buraco = NonNullable<CenaLaboratorioStoryboard["buraco"]>;

/** O vao debaixo do chao (ep. 6): escuro, com a face do corte do piso no lado de la. */
const FundoEscuro: React.FC<{ buraco?: Buraco; lateral?: number }> = ({ buraco: b, lateral = 1 }) => (
  <g>
    <rect x={-20000} y={-20000} width={40000} height={40000} fill={PALETA.grafite} />
    {b ? (
      <>
        {/* a espessura do piso cortado, no lado de la da boca */}
        <ellipse cx={b.x} cy={b.y} rx={b.rx * 1.1} ry={b.ry * 1.1} fill={PALETA.grafiteEscuro} />
        <ellipse
          cx={b.x}
          cy={b.y + b.disco.espessuraPx}
          rx={b.rx * 1.1}
          ry={b.ry * 1.1}
          fill={PALETA.grafite}
        />
        {/* a lateral do disco de chao (aparece no vao do anel, do lado de ca) */}
        <path
          d={`M ${b.x - b.disco.rx} ${b.y} A ${b.disco.rx} ${b.disco.ry} 0 0 0 ${b.x + b.disco.rx} ${b.y} L ${b.x + b.disco.rx} ${b.y + b.disco.espessuraPx} A ${b.disco.rx} ${b.disco.ry} 0 0 1 ${b.x - b.disco.rx} ${b.y + b.disco.espessuraPx} Z`}
          fill={PALETA.grafiteClaro}
          opacity={lateral}
        />
      </>
    ) : null}
  </g>
);

/** O outro lado da parede (ep. 5): o corredor, e quem estiver espiando. */
const FundoCorredor: React.FC<{
  espia?: CenaLaboratorioStoryboard["espia"];
  rodapeY?: number;
  t: number;
}> = ({ espia: e, rodapeY, t }) => {
  let pessoa: React.ReactNode = null;
  if (e && t >= e.em - e.segundos && t < e.ate + e.segundos) {
    const entra = suave((t - (e.em - e.segundos)) / Math.max(1e-3, e.segundos));
    const sai = 1 - suave((t - e.ate) / Math.max(1e-3, e.segundos));
    const dx = e.deslizePx * (1 - Math.min(entra, sai));
    pessoa = (
      <Perseguidor
        perseguidor={{
          semente: e.semente,
          x: e.x + dx,
          y: e.y,
          escala: e.escala,
          ...(e.chapeu === false ? { chapeu: false } : {}),
        }}
      />
    );
  }
  return (
    <g>
      <rect x={-20000} y={-20000} width={40000} height={40000} fill={PALETA.grafiteClaro} />
      {rodapeY !== undefined ? (
        <>
          {/* o chao do corredor (mais escuro) e o rodape do outro lado */}
          <rect x={-20000} y={rodapeY} width={40000} height={20000} fill={PALETA.grafite} />
          <rect x={-20000} y={rodapeY - 12} width={40000} height={12} fill={PALETA.grafiteEscuro} />
        </>
      ) : null}
      {pessoa}
    </g>
  );
};

/**
 * O disco de chao de dentro do anel (ep. 6): depois de `caiEm` ele despenca
 * pela boca (e a boca inteira fica escura).
 */
const DiscoDoChao: React.FC<{ buraco: Buraco; t: number; id: string }> = ({
  buraco: b,
  t,
  id,
}) => {
  const d = b.disco;
  if (t < d.caiEm) return null;
  const u = Math.min(1, (t - d.caiEm) / Math.max(1e-3, d.quedaSegundos));
  const dy = d.quedaPx * u * u;
  const k = lerp(1, 0.85, u);
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <FundoEscuro buraco={{ ...b, disco: { ...d, rx: 0, ry: 0 } }} />
        {u < 1 ? (
          <g transform={`translate(${b.x} ${b.y + dy}) scale(${k})`}>
            <path
              d={`M ${-d.rx} 0 A ${d.rx} ${d.ry} 0 0 0 ${d.rx} 0 L ${d.rx} ${d.espessuraPx} A ${d.rx} ${d.ry} 0 0 1 ${-d.rx} ${d.espessuraPx} Z`}
              fill={PALETA.grafiteClaro}
            />
            <ellipse cx={0} cy={0} rx={d.rx} ry={d.ry} fill={PALETA.papelSombra} stroke={PALETA.grafite} strokeWidth={4} />
          </g>
        ) : null}
      </g>
      <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill="none" stroke={PALETA.grafite} strokeWidth={4} />
    </g>
  );
};
