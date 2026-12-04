# Projeto: curtas animados 2D (9:16)

Série atual: **O Lápis** (título de trabalho). Tudo o que é específico da série
(estilo, personagens, regras de movimento e câmera) está em `HISTORIA.md`.
**Leia `HISTORIA.md` antes de qualquer trabalho visual.**

## Stack
Remotion + SVG + TypeScript. Formato: 1080x1920, 30fps.
Pacotes de animação: `remotion` (spring, interpolate, random), `@remotion/paths`
(evolvePath, interpolatePath, getLength, getPointAtLength), `@remotion/noise`.

## Regras técnicas
- Cores: só os tokens de `src/estilo/paleta.ts`. Nenhum hex fora desse arquivo.
- Todo timing vem de `public/episodios/<ep>/timestamps.json` (tempo por palavra).
  No storyboard, instantes são segundos da cena ou referência a palavra
  (`{ "palavra": 12, "texto": "lápis", "antes": 0.3 }`, ver `src/animacao/timestamps.ts`).
  Nunca hardcode tempo em componente.
- A história de cada episódio está em `public/episodios/<ep>/storyboard.json`;
  os componentes só leem esse arquivo (já resolvido por `src/storyboard.ts`).
- Animação determinística: tudo é função do frame. Nada de `Math.random`, `Date`,
  estado entre frames ou CSS animation. Aleatório só com `random(semente)` ou `noise2D`.
- Cada personagem/objeto é um componente reutilizável em `src/components/`;
  utilitários de animação em `src/animacao/`.
- Composições de teste ficam em `src/laboratorio/`, dentro de `<Folder name="laboratorio">`.
- Personagens e desenhos são ORIGINAIS: nunca copiar ou imitar personagem existente.
- `npm run lint` (eslint + tsc) precisa passar.

## Fluxo
roteiro → narração (ElevenLabs) → timestamps → storyboard.json → componentes → render

## Delegação
Use os subagents em `.claude/agents/`:
audio-sync-agent, storyboard-agent, personagem-agent, cenario-agent, camera-agent, revisor-agent.
Depois de qualquer cena pronta, chame o revisor-agent antes de dizer que terminou.
