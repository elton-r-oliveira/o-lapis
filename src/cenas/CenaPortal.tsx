import React, { useContext } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { cameraNasChaves } from "../animacao/chavesCamera";
import { TempoDeslocado } from "../animacao/TempoDeslocado";
import { pontoNoTrajeto } from "../animacao/trajeto";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
  useTransformCamera2D,
} from "../components/camera/Camera2D";
import { coordenadasCamaraTeste } from "../components/cenarios/CamaraTeste";
import { PiscinasOliva } from "../components/cenarios/PiscinasOliva";
import {
  ALTURA_TEO_PX,
  cameraSalas,
  CameraSalas,
  FiltroVhs,
  SalasOliva,
} from "../components/cenarios/SalasOliva";
import { Palco } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaPortalStoryboard } from "../storyboard";
import { InicioCenaSegundos } from "../tempoCena";
import { xDoBoneco } from "./alvoCamera";
import { CenaLaboratorio } from "./CenaLaboratorio";

// O PORTAL (ep. 4): um plano so, de PERFIL, sem corte. A parede do noclip e
// vista de lado, como uma faixa vertical fina: a reta da ponta dela (na
// profundidade onde o Teo atravessa) divide a tela. Do lado de A (x menor) as
// salas amarelas; do outro, as piscinas (B). Os dois mundos usam a MESMA
// camera, cada um recortado pelo seu lado da faixa.
//
// Ate o corpo inteiro passar (`revelaB`), do outro lado da faixa continuam as
// salas e a parte dele que passou some dentro da parede; depois, B aparece
// daquele lado (e ele inteiro).
//
// O Teo e desenhado duas vezes (o mesmo adesivo de CenaSalas), cada copia
// recortada por um lado: a parte que ja passou fica em B (sem VHS); a outra
// fica em A. As duas vao por cima da faixa (ela nunca corta o rosto); no vao
// livre em que ele anda nao ha nada na frente dele. A mao passa primeiro, depois o rosto, o
// corpo e a perna. A camera acompanha de lado e cruza junto: a faixa desliza
// pelo quadro, passa por ele e sai pela borda; sobra so B.
//
// A parede nao tem profundidade desenhada (seria um bloco grande em
// perspectiva): e so a faixa, a costura entre os dois lugares.
// Camadas: B | A | o Teo (as duas copias) | VHS so do lado de A | a parede
// (escura e desfocada, como algo perto da camera) e a fita.
//
// `faixa.eixo` diz ao longo de que eixo ele atravessa (a normal da parede):
// "x" (padrao, o teste de perfil) ou "z" (no Ep4, o mesmo mundo e a mesma
// camera do plano B do contorno-azul: a parede de verdade, em perspectiva, e
// desenhada pelas salas; `faixa.desenhar: false` tira a faixa). O recorte dele
// e a meia-tela do lado de A da reta da face de A (projetada na posicao em que
// ele cruza), como em CenaSalas. Tudo (menos o VHS) vai dentro da Camera2D,
// para a deriva continuar a da cena anterior (mesma semente).
//
// `ladoB` (Ep4): o outro lado e a PROXIMA CENA (o laboratorio), desenhada no
// tempo dela (`TempoDeslocado`: o quadro de agora menos o atraso, negativo) e
// com a Camera2D dela calculada a cada quadro para casar com a camera das
// salas: zoom = escala do Teo na profundidade do cruzamento, a face de saida
// dela na reta da face e o pe do Teo na mesma altura. O Teo do lado B e o da
// propria cena B (a continuacao deste: ela o recorta na face de saida, que e
// a mesma reta), entao no corte para ela nao muda nada. Camadas: salas | cena B
// so do lado B (`aparece`) | Teo das salas so do lado de A | cena B na tela
// inteira (`cobreTudo`) | VHS so onde ainda sao as salas.

const L = 6000;

/**
 * Quanto (px) o Teo do lado A passa da reta, por cima do Teo da cena B (so
 * com o lado B aberto; antes, a parte que passou some na parede). Fica sob o
 * Teo de cima (opaco ate EMENDA_OPACO_PX), entao o fio dela nao aparece.
 */
const FOLGA_EMENDA_PX = 1.5;
/** Quanto as salas passam da reta por baixo do lado B (sem fresta de papel). */
const FOLGA_SALAS_PX = 4;
/** O Teo de cima: opaco ate isto (px) alem da reta, transparente em EMENDA_FIM_PX. */
const EMENDA_OPACO_PX = 3;
const EMENDA_FIM_PX = 12;

/** Fracao da espessura de cada face clara da parede (o resto e o miolo). */
const BORDA = 0.08;

const meioPlano = (xe: number, lado: 1 | -1) =>
  lado < 0
    ? `${-L},${-L} ${xe},${-L} ${xe},${L} ${-L},${L}`
    : `${xe},${-L} ${L},${-L} ${L},${L} ${xe},${L}`;

export const CenaPortal: React.FC<{ cena: CenaPortalStoryboard }> = ({
  cena,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const camera: CameraSalas = {
    ...cameraNasChaves(cena.cameraChaves, t),
    centro: cena.centro,
  };
  const cam = cameraSalas(camera);

  const teoBase: BonecoStoryboard = {
    ...cena.teo,
    x: 0,
    y: 0,
    escala: 1,
    deCostas: cena.teoDeCostas,
  };
  const pxPorM = ALTURA_TEO_PX / cena.teoAlturaM;
  const dx = xDoBoneco(teoBase, t);
  const naCurva = pontoNoTrajeto(cena.trajeto, dx / pxPorM);
  const pe = { x: naCurva.x, z: naCurva.z };
  const dir = (naCurva.yawGraus * Math.PI) / 180;
  const deCostas = cena.teoDeCostas.some((j) => t >= j.de && t < j.ate);

  // o adesivo do Teo (mesma conta de CenaSalas)
  let teo: React.ReactNode = null;
  // depois de `teoSomeEm` ele ja entrou inteiro: nao e mais desenhado (a camera
  // pode virar para a parede sem a reta do recorte degenerar)
  const sumiu = cena.teoSomeEm !== undefined && t >= cena.teoSomeEm;
  const p0 = sumiu ? null : cam.P(pe.x, 0, pe.z);
  const p1 = cam.P(pe.x + 0.1 * Math.sin(dir), 0, pe.z + 0.1 * Math.cos(dir));
  if (p0 && p1) {
    const k = (cam.foco / p0.d) * (cena.teoAlturaM / ALTURA_TEO_PX);
    const hx = (p1.x - p0.x) / 0.1;
    const hy = (p0.y - p1.y) / 0.1;
    const sentido = hx < 0 ? -1 : 1;
    const kx = deCostas
      ? k
      : sentido * Math.max(0.85 * k, Math.min(k, Math.abs(hx) / pxPorM));
    const b: BonecoStoryboard = deCostas
      ? { ...teoBase, passoFundo: hy / (pxPorM * k) }
      : teoBase;
    teo = (
      <g
        transform={`translate(${p0.x} ${p0.y}) scale(${kx} ${k}) translate(${-dx} 0)`}
      >
        <Boneco boneco={b} />
      </g>
    );
  }

  // a faixa: a ponta da parede no ponto em que ele atravessa. `ao(a, y)`: o
  // ponto da parede a `a` ao longo do eixo da travessia (a outra coordenada e
  // a do cruzamento)
  const f = cena.faixa;
  const eixoZ = f.eixo === "z";
  const plano = eixoZ ? f.z : f.x;
  const ao = (a: number, y: number) =>
    eixoZ ? cam.P(f.x, y, a) : cam.P(a, y, f.z);
  const meia = f.espessuraM / 2;
  const centroFaixa = ao(plano, 0);
  const fe = ao(plano - meia, 0);
  const fd = ao(plano + meia, 0);
  // as duas faces da parede na tela (a de A e a de B); sem projecao, fora do quadro
  const fora = (eixoZ ? camera.z : camera.x) < plano ? L : -L;
  const xa = fe ? fe.x : fora;
  const xb = fd ? fd.x : fora;
  const id = (s: string) => `${cena.id}-${s}`;

  // meia-tela de um lado da reta da face (`a`) no cruzamento: `ladoA` = o lado
  // de A (de onde ele vem). Com a camera de lado (pitch 0) e a reta vertical
  // da tela; inclinada, acompanha a parede. Sem projecao: meia-tela vertical.
  // `folgaPx`: a reta anda esse tanto para o OUTRO lado (o recorte cobre um
  // pouco alem dela: duas copias emendadas na reta nao deixam fio de antialias)
  const meiaTela = (a: number, ladoA: boolean, folgaPx = 0): string => {
    const p = ao(a, 0);
    const q = ao(a, cena.teoAlturaM);
    const ref = ao(a + (ladoA ? -0.05 : 0.05), 0);
    if (!p || !q || !ref)
      return meioPlano(p ? p.x : fora, ladoA === (fora === L) ? -1 : 1);
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    const ux = (q.x - p.x) / l;
    const uy = (q.y - p.y) / l;
    const s = (ref.x - p.x) * -uy + (ref.y - p.y) * ux < 0 ? -1 : 1;
    const nx = -uy * s;
    const ny = ux * s;
    const ox = p.x - nx * folgaPx;
    const oy = p.y - ny * folgaPx;
    return [
      [ox - ux * L, oy - uy * L],
      [ox + ux * L, oy + uy * L],
      [ox + ux * L + nx * L, oy + uy * L + ny * L],
      [ox - ux * L + nx * L, oy - uy * L + ny * L],
    ]
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");
  };

  // a reta na tela e a normal para o lado de A (para o degrade da emenda)
  const retaA = (a: number) => {
    const p = ao(a, 0);
    const q = ao(a, cena.teoAlturaM);
    const ref = ao(a - 0.05, 0);
    if (!p || !q || !ref) return null;
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    const ux = (q.x - p.x) / l;
    const uy = (q.y - p.y) / l;
    const s = (ref.x - p.x) * -uy + (ref.y - p.y) * ux < 0 ? -1 : 1;
    return { p, nx: -uy * s, ny: ux * s };
  };

  // B so aparece quando o corpo inteiro passou; antes, do outro lado da faixa
  // continuam as salas e o que passou dele some dentro da parede
  const rk = cena.revelaB;
  const revela =
    rk.length > 1
      ? interpolate(
          t,
          rk.map((r) => r.em),
          rk.map((r) => r.valor),
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: (u) => u * u * (3 - 2 * u),
          },
        )
      : (rk[0]?.valor ?? 0);

  const salasA =
    revela < 1 ? <SalasOliva salas={{ ...cena.salas, camera }} /> : null;
  const ladoB =
    revela > 0 ? (
      <g clipPath={`url(#${id("lado-b")})`} opacity={revela}>
        <PiscinasOliva piscinas={cena.piscinas} camera={camera} />
      </g>
    ) : null;
  // depois de revelado, A so do seu lado (a faixa ainda no quadro)
  const ladoA =
    revela < 1 ? (
      salasA
    ) : (
      <g clipPath={`url(#${id("lado-a")})`}>
        <SalasOliva salas={{ ...cena.salas, camera }} />
      </g>
    );

  // a ponta da parede (a faixa) e a fita azul, vistas de lado
  const fitaTopo = ao(plano - meia, f.fita.alturaM);
  const largFita = centroFaixa
    ? Math.max(1, (f.fita.larguraM * cam.foco) / centroFaixa.d)
    : 0;

  // ---- o outro lado e outra cena (ladoB) ----
  const inicioCena = useContext(InicioCenaSegundos);
  const lb = cena.ladoBResolvido;
  const subida = (j: { em: number; segundos: number } | undefined) =>
    !j
      ? 0
      : interpolate(t, [j.em, j.em + Math.max(1e-3, j.segundos)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: (u) => u * u * (3 - 2 * u),
        });
  const aparece = subida(cena.ladoB?.aparece);
  const cobre = subida(cena.ladoB?.cobreTudo);
  let mundoB: React.ReactNode = null;
  if (lb && lb.cena.camara) {
    const b = lb.cena;
    const face = coordenadasCamaraTeste(b.camara!).faceSaidaX;
    const naReta = ao(plano - meia, 0);
    if (naReta) {
      const zoom = (cam.foco / naReta.d) * (cena.teoAlturaM / ALTURA_TEO_PX);
      const enquadramento = {
        x: face - (naReta.x - cena.centro.x) / zoom,
        y: b.teo.y - (naReta.y - cena.centro.y) / zoom,
        zoom,
      };
      const atraso = Math.round(lb.atrasoSegundos * fps);
      mundoB = (
        <InicioCenaSegundos.Provider value={inicioCena + atraso / fps}>
          <TempoDeslocado quadros={atraso}>
            <CenaLaboratorio
              soMundo
              cena={{
                ...b,
                // a deriva e a desta cena (a Camera2D de fora)
                camera: {
                  de: enquadramento,
                  deriva: { amplitudePx: 0, grausMax: 0, cicloSegundos: 1 },
                },
              }}
            />
          </TempoDeslocado>
        </InicioCenaSegundos.Provider>
      );
    }
  }
  // a camera de fora, para recortar o VHS (fora dela) pela mesma reta
  const transformCamera = useTransformCamera2D({
    camera: cena.camera,
    semente: cena.id,
    duracaoSegundos: cena.duracaoSegundos,
  });

  const vhsInteiro = (
    <FiltroVhs vhs={cena.vhs} largura={LARGURA_PALCO} altura={ALTURA_PALCO} />
  );

  const emenda = retaA(plano - meia);
  if (cena.ladoB) {
    const vhs = (opacidade: number, lado: string) =>
      opacidade > 0 ? (
        <g clipPath={`url(#${id(lado)})`} opacity={opacidade}>
          {vhsInteiro}
        </g>
      ) : null;
    return (
      <Palco>
        <defs>
          {/* os dois lados da reta, na tela (com a camera de fora) */}
          <clipPath id={id("tela-a")}>
            <polygon
              transform={transformCamera}
              points={meiaTela(plano - meia, true)}
            />
          </clipPath>
          <clipPath id={id("tela-b")}>
            <polygon
              transform={transformCamera}
              points={meiaTela(plano - meia, false)}
            />
          </clipPath>
        </defs>
        <Camera2D
          camera={cena.camera}
          semente={cena.id}
          duracaoSegundos={cena.duracaoSegundos}
        >
          <defs>
            <clipPath id={id("lado-a")}>
              <polygon points={meiaTela(plano - meia, true)} />
            </clipPath>
            <clipPath id={id("lado-b")}>
              <polygon points={meiaTela(plano - meia, false)} />
            </clipPath>
            {/* o Teo das salas passa um pouco da reta, por cima do da cena B
                (o mesmo desenho): a cabeca nao fica com fio na emenda */}
            <clipPath id={id("salas-a")}>
              <polygon points={meiaTela(plano - meia, true, FOLGA_SALAS_PX)} />
            </clipPath>
            <clipPath id={id("teo-a-folga")}>
              <polygon points={meiaTela(plano - meia, true, FOLGA_EMENDA_PX)} />
            </clipPath>
            {/* o Teo de cima: opaco do lado A ate um pouco depois da reta e
                sumindo num degrade curto por cima do Teo da cena B (a emenda
                das duas copias nao forma linha) */}
            {emenda ? (
              <>
                <linearGradient
                  id={id("emenda-grad")}
                  gradientUnits="userSpaceOnUse"
                  x1={emenda.p.x - emenda.nx * EMENDA_OPACO_PX}
                  y1={emenda.p.y - emenda.ny * EMENDA_OPACO_PX}
                  x2={emenda.p.x - emenda.nx * EMENDA_FIM_PX}
                  y2={emenda.p.y - emenda.ny * EMENDA_FIM_PX}
                >
                  <stop offset={0} stopColor={PALETA.branco} />
                  <stop offset={1} stopColor={PALETA.branco} stopOpacity={0} />
                </linearGradient>
                {/* a area da mascara e a caixa do Teo (padrao objectBoundingBox):
                    uma mascara do tamanho do mundo (12000 px) derrubava o fps */}
                <mask id={id("emenda")}>
                  <rect
                    x={-L}
                    y={-L}
                    width={2 * L}
                    height={2 * L}
                    fill={`url(#${id("emenda-grad")})`}
                  />
                </mask>
              </>
            ) : null}
          </defs>
          {/* com o lado B ja opaco, as salas so do lado A (+ folga sob o B):
              nao desenhar o mundo inteiro por baixo do lab poupa muito fps */}
          {cobre < 1 && aparece >= 1 ? (
            <g clipPath={`url(#${id("salas-a")})`}>
              <SalasOliva salas={{ ...cena.salas, camera }} />
            </g>
          ) : null}
          {cobre < 1 && aparece < 1 ? (
            <SalasOliva salas={{ ...cena.salas, camera }} />
          ) : null}
          {aparece > 0 && cobre < 1 ? (
            <g clipPath={`url(#${id("lado-b")})`} opacity={aparece}>
              {mundoB}
            </g>
          ) : null}
          {/* o Teo das salas so do lado de A (do lado B e o da cena B) */}
          {cobre < 1 ? (
            <g clipPath={`url(#${id(aparece > 0 ? "teo-a-folga" : "lado-a")})`}>
              {teo}
            </g>
          ) : null}
          {cobre > 0 ? <g opacity={cobre}>{mundoB}</g> : null}
        </Camera2D>
        {/* o VHS so onde ainda sao as salas */}
        {vhs(1 - cobre, "tela-a")}
        {vhs((1 - aparece) * (1 - cobre), "tela-b")}
        {/* com o lado B aberto (liso), o Teo do lado A vem de novo POR CIMA do
            VHS, entrando junto com o B: as duas metades dele com o mesmo tom */}
        {aparece > 0 && cobre < 1 ? (
          <Camera2D
            camera={cena.camera}
            semente={cena.id}
            duracaoSegundos={cena.duracaoSegundos}
          >
            <g
              mask={emenda ? `url(#${id("emenda")})` : undefined}
              clipPath={emenda ? undefined : `url(#${id("teo-a-folga")})`}
              opacity={aparece}
            >
              {teo}
            </g>
          </Camera2D>
        ) : null}
      </Palco>
    );
  }

  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
      >
        <defs>
          {/* o mundo A (e o VHS) ate a face de B; o Teo de A so ate a face de A
              (dentro da parede ele nao aparece); B e o Teo de B depois da face de B */}
          <clipPath id={id("lado-a")}>
            <polygon points={meiaTela(plano + meia, true)} />
          </clipPath>
          <clipPath id={id("teo-a")}>
            <polygon points={meiaTela(plano - meia, true)} />
          </clipPath>
          <filter
            id={id("desfoque")}
            x="-50%"
            y="-10%"
            width="200%"
            height="120%"
          >
            <feGaussianBlur
              stdDeviation={`${Math.max(0.5, (xb - xa) * f.desfoque)} 0`}
            />
          </filter>
          <clipPath id={id("lado-b")}>
            <polygon points={meiaTela(plano + meia, false)} />
          </clipPath>
        </defs>
        {ladoA}
        {ladoB}
        {/* o Teo, uma copia de cada lado (dentro da parede ele nao aparece) */}
        {/* do lado de B ele entra ja opaco (so o fundo funde) */}
        {revela >= 0.5 ? <g clipPath={`url(#${id("lado-b")})`}>{teo}</g> : null}
        <g clipPath={`url(#${id("teo-a")})`}>{teo}</g>
        {/* a parede por cima de tudo (o desfoque dela borra a borda por cima dele) */}
        {f.desenhar !== false && fe && fd ? (
          <g filter={`url(#${id("desfoque")})`}>
            {/* a parede grossa, de lado, perto da camera e fora de foco: o miolo, as
                duas faces e um escuro por cima */}
            <rect
              x={xa}
              y={-L}
              width={Math.max(1.5, xb - xa)}
              height={2 * L}
              fill={PALETA.salasOlivaParedeLado}
            />
            <rect
              x={xa}
              y={-L}
              width={Math.max(1.5, (xb - xa) * BORDA)}
              height={2 * L}
              fill={PALETA.salasOlivaParede}
            />
            <rect
              x={xb - Math.max(1.5, (xb - xa) * BORDA)}
              y={-L}
              width={Math.max(1.5, (xb - xa) * BORDA)}
              height={2 * L}
              fill={PALETA.salasOlivaParede}
            />
            <rect
              x={xa}
              y={-L}
              width={Math.max(1.5, xb - xa)}
              height={2 * L}
              fill={PALETA.salasOlivaEscuro}
              opacity={f.escuro}
            />
            {fitaTopo ? (
              <rect
                x={fe.x - largFita / 2}
                y={fitaTopo.y}
                width={largFita}
                height={fe.y - fitaTopo.y}
                fill={PALETA.salasOlivaFitaAzul}
                opacity={f.fita.opacidade}
              />
            ) : null}
          </g>
        ) : null}
      </Camera2D>
      {/* o VHS fora da camera (a tela, como em CenaSalas). Com B ainda escondido,
          cobre a tela inteira (sem costura); depois, so o lado de A (o recorte
          e o da camera sem a deriva: diferenca de poucos px, sob a faixa) */}
      {revela <= 0 ? vhsInteiro : null}
      {revela > 0 ? (
        <g clipPath={`url(#${id("lado-a")})`}>{vhsInteiro}</g>
      ) : null}
      {revela > 0 && revela < 1 ? (
        <g clipPath={`url(#${id("lado-b")})`} opacity={1 - revela}>
          {vhsInteiro}
        </g>
      ) : null}
    </Palco>
  );
};
