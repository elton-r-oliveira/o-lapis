import { random } from "remotion";
import { clamp01, suave } from "./tempo";

// Piscar em intervalos irregulares com semente fixa.
// Os instantes sao gerados a partir de t = 0 do EPISODIO (tempo absoluto),
// entao o piscar continua sem emenda atraves dos cortes de cena.

export type ConfigPiscar = {
  semente: string;
  /** Intervalo entre piscadas, sorteado entre min e max (segundos). */
  intervaloMin: number;
  intervaloMax: number;
  /** Chance (0-1) de uma piscada ser dupla. */
  chanceDupla: number;
  /** Duracao de fechar e de abrir a palpebra (segundos). */
  fecharSegundos: number;
  abrirSegundos: number;
};

/** Valores padrao (o storyboard pode sobrescrever qualquer campo). */
export const PISCAR_PADRAO: Omit<ConfigPiscar, "semente"> = {
  intervaloMin: 1.8,
  intervaloMax: 5.5,
  chanceDupla: 0.15,
  fecharSegundos: 2 / 30,
  abrirSegundos: 3 / 30,
};

// Fechamento 0-1 de uma piscada que comeca em `inicio`.
const umaPiscada = (t: number, inicio: number, c: ConfigPiscar): number => {
  const d = t - inicio;
  if (d < 0) return 0;
  if (d < c.fecharSegundos) return suave(d / c.fecharSegundos);
  const d2 = d - c.fecharSegundos;
  if (d2 < c.abrirSegundos) return 1 - suave(d2 / c.abrirSegundos);
  return 0;
};

/**
 * Piscadas em instantes dados (ex.: "a maca pisca duas vezes"), sem sorteio.
 * `inicios` em segundos; devolve o fechamento 0-1 no instante `t`.
 */
export const fechamentoPiscadas = (
  t: number,
  inicios: number[],
  fecharSegundos: number,
  abrirSegundos: number,
): number => {
  const c = { fecharSegundos, abrirSegundos } as ConfigPiscar;
  let f = 0;
  for (const i of inicios) f = Math.max(f, umaPiscada(t, i, c));
  return clamp01(f);
};

/**
 * Quanto a palpebra esta fechada (0 = aberta, 1 = fechada) no instante
 * `tAbs` (segundos absolutos no episodio).
 */
export const fechamentoPiscar = (tAbs: number, c: ConfigPiscar): number => {
  const duracao = c.fecharSegundos + c.abrirSegundos;
  const sorteio = (chave: string, i: number) =>
    random(`${c.semente}-${chave}-${i}`);
  // primeira piscada em algum ponto do primeiro intervalo, para personagens
  // diferentes nao piscarem juntos no inicio
  let inicio = sorteio("primeira", 0) * c.intervaloMax;
  for (let i = 0; inicio <= tAbs; i++) {
    const dupla = sorteio("dupla", i) < c.chanceDupla;
    const segunda = inicio + duracao + 0.04;
    if (tAbs < (dupla ? segunda + duracao : inicio + duracao)) {
      return clamp01(
        Math.max(
          umaPiscada(tAbs, inicio, c),
          dupla ? umaPiscada(tAbs, segunda, c) : 0,
        ),
      );
    }
    const intervalo =
      c.intervaloMin +
      sorteio("intervalo", i) * (c.intervaloMax - c.intervaloMin);
    inicio = (dupla ? segunda : inicio) + Math.max(intervalo, duracao * 2);
  }
  return 0;
};
