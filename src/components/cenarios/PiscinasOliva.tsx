import { noise2D } from "@remotion/noise";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA } from "../../estilo/paleta";
import { CameraSalas, cameraSalas, Projetado } from "./SalasOliva";

// As PISCINAS (ep. 4): o lugar do outro lado do contorno azul. Mesmo motor 3D
// simples das salas amarelas (mesma camera, `cameraSalas`), mas claro e
// silencioso: uma sala grande de azulejo branco, uma piscina rasa com agua
// parada quase sem cor, pilares de azulejo, placas de luz no teto refletidas
// na agua (o reflexo ondula devagar com noise2D). Sem VHS, sem escuro da
// distancia: longe, o rejunte some (o azulejo vira branco liso).
// Coordenadas em metros, as mesmas das salas (o contorno azul e a passagem).

type V3 = { x: number; y: number; z: number };

export type PiscinasStoryboard = {
  semente: string;
  /** A sala (m): paredes em x0/x1/z1; z0 e a parede da passagem (atras da camera). */
  sala: { x0: number; x1: number; z0: number; z1: number };
  tetoM: number;
  /** Lado do azulejo (m) e ate onde (m da camera) o rejunte aparece. */
  azulejoM: number;
  rejunteAteM: number;
  /** A piscina (m), afundada `profundidadeM`; a agua fica `aguaAbaixoM` abaixo da borda. */
  piscina: { x0: number; x1: number; z0: number; z1: number; profundidadeM: number; aguaAbaixoM: number };
  pilares: { x: number; z: number; ladoM: number }[];
  /** Placas de luz no teto: a cada `aCadaM` em x e z, tamanho `placaM`. */
  luzes: { aCadaM: number; placaM: { x: number; z: number } };
  /** Reflexo das luzes na agua: opacidade, ondulacao (m) e velocidade. */
  reflexo: { opacidade: number; ondaM: number; porSegundo: number };
};

const pts = (l: { x: number; y: number }[]) => l.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");

export const PiscinasOliva: React.FC<{
  piscinas: PiscinasStoryboard;
  camera: CameraSalas;
  /** Desenhado por cima de tudo (o Teo). */
  atores?: React.ReactNode;
}> = ({ piscinas: s, camera, atores }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraSalas(camera);
  const { poligono } = cam;
  const H = s.tetoM;
  const S = s.sala;
  const pc = s.piscina;
  const yAgua = -pc.aguaAbaixoM;
  const yFundo = -pc.profundidadeM;

  const quad = (k: string, vs: V3[], fill: string, extra?: React.ReactNode) => {
    const q = poligono(vs);
    if (q.length < 3) return null;
    return (
      <g key={k}>
        <polygon points={pts(q)} fill={fill} />
        {extra}
      </g>
    );
  };
  // segmento recortado no plano perto (null se some)
  const seg = (a: V3, b: V3): [Projetado, Projetado] | null => {
    const q = poligono([a, b]);
    return q.length >= 2 ? [q[0], q[q.length - 1]] : null;
  };
  // rejunte de um retangulo no plano: linhas a cada azulejo nas duas direcoes
  // (o: canto; e1, e2: arestas), so perto da camera
  const rejunte = (k: string, o: V3, e1: V3, e2: V3) => {
    const l1 = Math.hypot(e1.x, e1.y, e1.z);
    const l2 = Math.hypot(e2.x, e2.y, e2.z);
    let d = "";
    const ponto = (u: number, v: number): V3 => ({
      x: o.x + e1.x * u + e2.x * v,
      y: o.y + e1.y * u + e2.y * v,
      z: o.z + e1.z * u + e2.z * v,
    });
    const perto = (p: V3) => Math.hypot(p.x - cam.pos.x, p.y - cam.pos.y, p.z - cam.pos.z) < s.rejunteAteM;
    for (let a = s.azulejoM; a < l1 - 1e-6; a += s.azulejoM) {
      const u = a / l1;
      const p0 = ponto(u, 0);
      const p1 = ponto(u, 1);
      if (!perto(p0) && !perto(p1)) continue;
      const q = seg(p0, p1);
      if (q) d += `M ${q[0].x.toFixed(1)} ${q[0].y.toFixed(1)} L ${q[1].x.toFixed(1)} ${q[1].y.toFixed(1)} `;
    }
    for (let b = s.azulejoM; b < l2 - 1e-6; b += s.azulejoM) {
      const v = b / l2;
      const p0 = ponto(0, v);
      const p1 = ponto(1, v);
      if (!perto(p0) && !perto(p1)) continue;
      const q = seg(p0, p1);
      if (q) d += `M ${q[0].x.toFixed(1)} ${q[0].y.toFixed(1)} L ${q[1].x.toFixed(1)} ${q[1].y.toFixed(1)} `;
    }
    return d ? <path key={k} d={d} stroke={PALETA.piscinaRejunte} strokeWidth={1.5} fill="none" /> : null;
  };
  const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  // parede/chao: retangulo com rejunte
  const azulejado = (k: string, vs: V3[], fill: string) =>
    quad(k, vs, fill, rejunte(`${k}-r`, vs[0], sub(vs[1], vs[0]), sub(vs[3], vs[0])));

  const out: React.ReactNode[] = [];
  // teto e placas de luz
  out.push(
    quad("teto", [
      { x: S.x0, y: H, z: S.z0 },
      { x: S.x1, y: H, z: S.z0 },
      { x: S.x1, y: H, z: S.z1 },
      { x: S.x0, y: H, z: S.z1 },
    ], PALETA.piscinaTeto),
  );
  const placas: { x: number; z: number }[] = [];
  for (let x = S.x0 + s.luzes.aCadaM / 2; x < S.x1; x += s.luzes.aCadaM)
    for (let z = S.z0 + s.luzes.aCadaM / 2; z < S.z1; z += s.luzes.aCadaM) placas.push({ x, z });
  const placa = (c: { x: number; z: number }, y: number, dx = 0) => [
    { x: c.x - s.luzes.placaM.x / 2 + dx, y, z: c.z - s.luzes.placaM.z / 2 },
    { x: c.x + s.luzes.placaM.x / 2 + dx, y, z: c.z - s.luzes.placaM.z / 2 },
    { x: c.x + s.luzes.placaM.x / 2 + dx, y, z: c.z + s.luzes.placaM.z / 2 },
    { x: c.x - s.luzes.placaM.x / 2 + dx, y, z: c.z + s.luzes.placaM.z / 2 },
  ];
  placas.forEach((c, i) => out.push(quad(`luz-${i}`, placa(c, H - 0.01), PALETA.piscinaReflexo)));
  // paredes: fundo e lados (a da passagem fica atras da camera)
  out.push(
    azulejado("fundo", [
      { x: S.x0, y: 0, z: S.z1 },
      { x: S.x1, y: 0, z: S.z1 },
      { x: S.x1, y: H, z: S.z1 },
      { x: S.x0, y: H, z: S.z1 },
    ], PALETA.piscinaAzulejo),
  );
  if (cam.pos.x > S.x0)
    out.push(
      azulejado("esq", [
        { x: S.x0, y: 0, z: S.z0 },
        { x: S.x0, y: 0, z: S.z1 },
        { x: S.x0, y: H, z: S.z1 },
        { x: S.x0, y: H, z: S.z0 },
      ], PALETA.piscinaAzulejoLado),
    );
  if (cam.pos.x < S.x1)
    out.push(
      azulejado("dir", [
        { x: S.x1, y: 0, z: S.z1 },
        { x: S.x1, y: 0, z: S.z0 },
        { x: S.x1, y: H, z: S.z0 },
        { x: S.x1, y: H, z: S.z1 },
      ], PALETA.piscinaAzulejoLado),
    );
  // chao em volta da piscina (quatro faixas) com rejunte
  const chao = (k: string, x0: number, x1: number, z0: number, z1: number) =>
    x1 > x0 && z1 > z0
      ? azulejado(k, [
          { x: x0, y: 0, z: z0 },
          { x: x1, y: 0, z: z0 },
          { x: x1, y: 0, z: z1 },
          { x: x0, y: 0, z: z1 },
        ], PALETA.piscinaAzulejo)
      : null;
  out.push(chao("chao-perto", S.x0, S.x1, S.z0, pc.z0));
  out.push(chao("chao-longe", S.x0, S.x1, pc.z1, S.z1));
  out.push(chao("chao-esq", S.x0, pc.x0, pc.z0, pc.z1));
  out.push(chao("chao-dir", pc.x1, S.x1, pc.z0, pc.z1));
  // dentro da piscina: o fundo, as paredes internas e a agua, so pela abertura
  // da borda (y = 0): o que esta la embaixo nao cobre o chao em volta
  const dentro: React.ReactNode[] = [];
  const borda = poligono([
    { x: pc.x0, y: 0, z: pc.z0 },
    { x: pc.x1, y: 0, z: pc.z0 },
    { x: pc.x1, y: 0, z: pc.z1 },
    { x: pc.x0, y: 0, z: pc.z1 },
  ]);
  dentro.push(
    quad("p-fundo", [
      { x: pc.x0, y: yFundo, z: pc.z0 },
      { x: pc.x1, y: yFundo, z: pc.z0 },
      { x: pc.x1, y: yFundo, z: pc.z1 },
      { x: pc.x0, y: yFundo, z: pc.z1 },
    ], PALETA.piscinaAzulejoFundo),
  );
  const internas: V3[][] = [
    [{ x: pc.x0, y: yFundo, z: pc.z1 }, { x: pc.x1, y: yFundo, z: pc.z1 }, { x: pc.x1, y: 0, z: pc.z1 }, { x: pc.x0, y: 0, z: pc.z1 }],
  ];
  if (cam.pos.x < pc.x1)
    internas.push([{ x: pc.x1, y: yFundo, z: pc.z0 }, { x: pc.x1, y: yFundo, z: pc.z1 }, { x: pc.x1, y: 0, z: pc.z1 }, { x: pc.x1, y: 0, z: pc.z0 }]);
  if (cam.pos.x > pc.x0)
    internas.push([{ x: pc.x0, y: yFundo, z: pc.z1 }, { x: pc.x0, y: yFundo, z: pc.z0 }, { x: pc.x0, y: 0, z: pc.z0 }, { x: pc.x0, y: 0, z: pc.z1 }]);
  internas.forEach((vs, i) => dentro.push(azulejado(`p-int-${i}`, vs, PALETA.piscinaAzulejoLado)));
  // a agua: quase sem cor, deixa ver o fundo; reflexo das placas de luz ondulando
  const agua: V3[] = [
    { x: pc.x0, y: yAgua, z: pc.z0 },
    { x: pc.x1, y: yAgua, z: pc.z0 },
    { x: pc.x1, y: yAgua, z: pc.z1 },
    { x: pc.x0, y: yAgua, z: pc.z1 },
  ];
  const qa = poligono(agua);
  if (qa.length >= 3) {
    const idAgua = `${s.semente}-agua`;
    dentro.push(
      <g key="agua">
        <clipPath id={idAgua}>
          <polygon points={pts(qa)} />
        </clipPath>
        <polygon points={pts(qa)} fill={PALETA.piscinaAgua} opacity={0.82} />
        <g clipPath={`url(#${idAgua})`} opacity={s.reflexo.opacidade}>
          {placas.map((c, i) => {
            // a placa espelhada no plano da agua, deslocada pela ondulacao
            const dx = s.reflexo.ondaM * noise2D(`${s.semente}-onda-${i}`, t * s.reflexo.porSegundo, i);
            const q = poligono(placa(c, 2 * yAgua - H, dx));
            return q.length >= 3 ? <polygon key={i} points={pts(q)} fill={PALETA.piscinaReflexo} /> : null;
          })}
        </g>
      </g>,
    );
  }
  if (borda.length >= 3) {
    const idBorda = `${s.semente}-borda`;
    out.push(
      <g key="piscina">
        <clipPath id={idBorda}>
          <polygon points={pts(borda)} />
        </clipPath>
        <g clipPath={`url(#${idBorda})`}>{dentro}</g>
      </g>,
    );
  }
  // pilares (do mais longe para o mais perto), duas faces visiveis cada
  const pilares = [...s.pilares].sort(
    (a, b) => Math.hypot(b.x - cam.pos.x, b.z - cam.pos.z) - Math.hypot(a.x - cam.pos.x, a.z - cam.pos.z),
  );
  pilares.forEach((p, i) => {
    const h = p.ladoM / 2;
    const x0 = p.x - h;
    const x1 = p.x + h;
    const z0 = p.z - h;
    const z1 = p.z + h;
    const caras: [V3[], string][] = [];
    if (cam.pos.z < z0)
      caras.push([[{ x: x0, y: 0, z: z0 }, { x: x1, y: 0, z: z0 }, { x: x1, y: H, z: z0 }, { x: x0, y: H, z: z0 }], PALETA.piscinaAzulejo]);
    if (cam.pos.x < x0)
      caras.push([[{ x: x0, y: 0, z: z1 }, { x: x0, y: 0, z: z0 }, { x: x0, y: H, z: z0 }, { x: x0, y: H, z: z1 }], PALETA.piscinaAzulejoLado]);
    if (cam.pos.x > x1)
      caras.push([[{ x: x1, y: 0, z: z0 }, { x: x1, y: 0, z: z1 }, { x: x1, y: H, z: z1 }, { x: x1, y: H, z: z0 }], PALETA.piscinaAzulejoLado]);
    caras.forEach(([vs, c], j) => out.push(azulejado(`pilar-${i}-${j}`, vs, c)));
  });

  return (
    <g>
      <rect x={-4000} y={-4000} width={9000} height={10000} fill={PALETA.piscinaTeto} />
      {out}
      {atores}
    </g>
  );
};
