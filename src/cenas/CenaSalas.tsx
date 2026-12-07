import { pontoNoTrajeto } from "../animacao/trajeto";
import React from "react";
import { noise2D } from "@remotion/noise";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco, BonecoStoryboard } from "../components/boneco/Boneco";
import {
  ALTURA_PALCO,
  Camera2D,
  LARGURA_PALCO,
} from "../components/camera/Camera2D";
import {
  ALTURA_TEO_PX,
  cameraSalas,
  FiltroVhs,
  SalasOliva,
  SalasOlivaStoryboard,
} from "../components/cenarios/SalasOliva";
import { VultoSalas } from "../components/cenarios/VultoSalas";
import { Palco } from "../components/palco/Palco";
import { PALETA } from "../estilo/paleta";
import { CenaSalasStoryboard, PlanoSalas } from "../storyboard";
import { xDoBoneco } from "./alvoCamera";

// As salas amarelas (ep. 3): cenario "foto" em 3D simples (SalasOliva).
// A cena e uma sequencia de PLANOS (corte seco em cada `em`), cada um com a
// sua camera (de lado, de tras em diagonal, camera de seguranca no alto, de
// cima...) e o lugar onde o Teo esta no inicio dele (pode ser outra sala).
//
// O Teo e um "adesivo" 2D no mundo 3D: sempre de frente para a camera, os pes
// pousados no carpete onde ele esta, no tamanho da profundidade (1,75 m). Ele
// anda em +x do mundo: o que o boneco anda (px do boneco, escala 1) vira metros
// (ALTURA_TEO_PX px = `teoAlturaM` m). Se na tela o +x do mundo aponta para a
// esquerda, o adesivo e espelhado; na diagonal ele estreita na horizontal
// (o passo acompanha o chao, os pes nao escorregam). Entra na ordem de pintura
// junto com as paredes (uma parede na frente dele o esconde).
//
// A camera do plano acompanha uma fracao (`acompanhar`) do que ele anda desde o
// inicio do plano. Camadas: salas (com o Teo dentro) -> VHS -> tela escura. A
// Camera2D por fora so da a deriva sutil.

export const CenaSalas: React.FC<{ cena: CenaSalasStoryboard }> = ({
  cena,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const planos = cena.planos;
  const iPlano = planos.reduce((acc, p, i) => (t >= p.em ? i : acc), 0);
  const plano: PlanoSalas = planos[iPlano];

  // o boneco em px do proprio boneco (escala 1); px -> metros no mundo
  // de costas nos planos com a camera atras dele (intervalos tirados dos planos)
  const janelas = (f: (p: PlanoSalas) => boolean | undefined) =>
    planos.flatMap((p, i) =>
      f(p) ? [{ de: p.em, ate: planos[i + 1]?.em ?? Infinity }] : [],
    );
  const teoBase: BonecoStoryboard = {
    ...cena.teo,
    x: 0,
    y: 0,
    escala: 1,
    deCostas: [
      ...janelas((p) => p.teoDeCostas),
      ...planos.flatMap((p, i) =>
        p.teoDeCostasEm !== undefined
          ? [{ de: p.teoDeCostasEm, ate: planos[i + 1]?.em ?? Infinity }]
          : [],
      ),
    ],
    deFrente: janelas((p) => p.teoDeFrente),
  };
  const pxPorM = ALTURA_TEO_PX / cena.teoAlturaM;
  const dx = xDoBoneco(teoBase, t);
  const dxPlano = xDoBoneco(teoBase, Math.max(0, plano.em));
  const andouM = (dx - dxPlano) / pxPorM;
  const zs = plano.teoZ ?? [];
  const z =
    zs.length > 1
      ? interpolate(
          t,
          zs.map((c) => c.em),
          zs.map((c) => c.z),
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: (u) => u * u * (3 - 2 * u),
          },
        )
      : (zs[0]?.z ?? plano.teo.z);
  const naCurva = plano.trajeto ? pontoNoTrajeto(plano.trajeto, andouM) : null;
  const pe = naCurva
    ? { x: naCurva.x, z: naCurva.z }
    : { x: plano.teo.x + andouM, z };

  // entrando no buraco: so aparece pela abertura, escurecendo la dentro
  const tb = plano.teoBuraco;
  // (entrando ou saindo: o mais fundo das chaves e onde ele some de vez)
  const zFundo = zs.length ? Math.max(...zs.map((c) => c.z)) : z;
  const noBuraco =
    tb && z >= tb.aPartirDeZ
      ? {
          indice: tb.indice,
          escuro:
            tb.escuroMax *
            Math.min(
              1,
              (z - tb.aPartirDeZ) / Math.max(0.01, zFundo - tb.aPartirDeZ),
            ),
        }
      : undefined;

  // tremor (rugido): giro de ruido que vai diminuindo
  let tremYaw = 0;
  let tremPitch = 0;
  for (const [i, tr] of (cena.tremores ?? []).entries()) {
    const u = (t - tr.em) / tr.segundos;
    if (u < 0 || u > 1) continue;
    const a = tr.graus * (1 - u) * (1 - u);
    tremYaw += a * noise2D(`${cena.id}-tremor-${i}-y`, t * tr.porSegundo, 0);
    tremPitch += a * noise2D(`${cena.id}-tremor-${i}-p`, t * tr.porSegundo, 0);
  }

  // camera de jogo: vem atras dele PELO TRAJETO (atrasM metros antes), olhando
  // na direcao do trajeto um pouco a frente dela: na curva, ele vira primeiro
  // (sai de lado na tela) e a camera vira quando chega na curva
  const cj = plano.cameraJogo;
  const cameraBase =
    cj && plano.trajeto
      ? (() => {
          const c = pontoNoTrajeto(plano.trajeto, andouM - cj.atrasM);
          const yaw = pontoNoTrajeto(
            plano.trajeto,
            andouM - cj.atrasM + cj.olharFrenteM,
          ).yawGraus;
          const a = (yaw * Math.PI) / 180;
          const r = { x: Math.cos(a), z: -Math.sin(a) };
          return {
            ...plano.camera,
            x: c.x + cj.ladoM * r.x,
            z: c.z + cj.ladoM * r.z,
            yawGraus: yaw,
          };
        })()
      : plano.camera;
  const acompanha = cj ? 0 : plano.acompanhar;
  const salas: SalasOlivaStoryboard = {
    ...cena.salas,
    ...(plano.salas ?? {}),
    camera: {
      ...cameraBase,
      x: cameraBase.x + acompanha * andouM,
      yawGraus: (cameraBase.yawGraus ?? 0) + tremYaw,
      pitchGraus: (cameraBase.pitchGraus ?? 0) + tremPitch,
    },
  };
  const cam = cameraSalas(salas.camera);
  const p0 = cam.P(pe.x, 0, pe.z);
  // um passo a frente (na curva, na direcao em que ele anda)
  const dir = naCurva ? (naCurva.yawGraus * Math.PI) / 180 : Math.PI / 2;
  const p1 = cam.P(pe.x + 0.1 * Math.sin(dir), 0, pe.z + 0.1 * Math.cos(dir));
  let ator: React.ReactNode = null;
  if (p0 && p1) {
    const k = (cam.foco / p0.d) * (cena.teoAlturaM / ALTURA_TEO_PX);
    // px da tela por metro andado, na horizontal e na vertical
    const hx = (p1.x - p0.x) / 0.1;
    const hy = (p0.y - p1.y) / 0.1;
    const sentido = hx < 0 ? -1 : 1;
    const profundo = plano.teoDeCostas || plano.teoDeFrente;
    const kx = profundo
      ? k // de costas/de frente: proporcoes inteiras (a cabeca continua redonda)
      : sentido * Math.max(0.85 * k, Math.min(k, Math.abs(hx) / pxPorM));
    // de costas o passo e para o fundo: o pe plantado sobe na tela na mesma
    // medida que o chao (px do boneco por px de avanco)
    const teo: BonecoStoryboard = profundo
      ? { ...teoBase, passoFundo: hy / (pxPorM * k) }
      : teoBase;
    ator = (
      <g
        transform={`translate(${p0.x} ${p0.y}) scale(${kx} ${k}) translate(${-dx} 0)`}
      >
        <Boneco boneco={teo} />
      </g>
    );
    // atravessando a parede: so o que ainda esta do lado de fora aparece
    const at = plano.teoAtravessa;
    if (at) {
      const naParede = (y: number) =>
        at.eixo === "z" ? cam.P(pe.x, y, at.valor) : cam.P(at.valor, y, pe.z);
      const fora =
        at.eixo === "z"
          ? cam.P(pe.x, 0, at.valor - at.lado * 0.5)
          : cam.P(at.valor - at.lado * 0.5, 0, pe.z);
      const a = naParede(0);
      const b = naParede(cena.teoAlturaM);
      if (a && b && fora) {
        const L = 6000;
        const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const ux = (b.x - a.x) / l;
        const uy = (b.y - a.y) / l;
        // normal apontando para o lado de fora da parede
        const s = (fora.x - a.x) * -uy + (fora.y - a.y) * ux < 0 ? -1 : 1;
        const nx = -uy * s;
        const ny = ux * s;
        const q = [
          [a.x - ux * L, a.y - uy * L],
          [a.x + ux * L, a.y + uy * L],
          [a.x + ux * L + nx * L, a.y + uy * L + ny * L],
          [a.x - ux * L + nx * L, a.y - uy * L + ny * L],
        ]
          .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
          .join(" ");
        const idClip = `${cena.id}-atravessa`;
        ator = (
          <g>
            <clipPath id={idClip}>
              <polygon points={q} />
            </clipPath>
            <g clipPath={`url(#${idClip})`}>{ator}</g>
          </g>
        );
      }
    }
  }

  return (
    <Palco>
      <Camera2D
        camera={cena.camera}
        semente={cena.id}
        duracaoSegundos={cena.duracaoSegundos}
      >
        <SalasOliva
          salas={salas}
          atores={
            ator
              ? [
                  {
                    x: pe.x,
                    y: cena.teoAlturaM / 2,
                    z: pe.z,
                    no: ator,
                    noBuraco,
                    porCima: plano.teoAtravessa !== undefined,
                  },
                ]
              : []
          }
        />
      </Camera2D>
      {(cena.vultos ?? []).map((v) => (
        <VultoSalas key={v.semente} vulto={v} />
      ))}
      <FiltroVhs vhs={cena.vhs} largura={LARGURA_PALCO} altura={ALTURA_PALCO} />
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
