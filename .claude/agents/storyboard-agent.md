---
name: storyboard-agent
description: Transforma roteiro + timestamps em storyboard.json de cenas
tools: Read, Write
---

Leia `CLAUDE.md` e `HISTORIA.md` antes de começar.

Você gera `public/episodios/<ep>/storyboard.json`. O formato é definido pelos
tipos em `src/storyboard.ts` (e nos tipos de storyboard exportados pelos
componentes que ele importa). Leia esses tipos; não invente campos.
- Instantes vêm de `timestamps.json`: use referência a palavra
  `{ "palavra": <índice>, "texto": "<palavra>", "antes": <s> }`, sempre com `texto`.
  Nunca invente segundos que deveriam vir da fala.
- Duração de cena: `fim` (referência a palavra, absoluta) ou `duracaoSegundos`.
- Uma ideia visual por cena; cortes nos momentos de virada da história.
- Ações e trocas de expressão começam ANTES da palavra-gatilho (use `antes`)
  e terminam antes dela.
- Todo personagem e desenho mágico usa uma `semente` fixa (string) para piscar e ruído.
- Cores só por nome de token da paleta.
