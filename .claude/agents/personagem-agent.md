---
name: personagem-agent
description: Cria e anima personagens 2D em SVG (boneco, rosto, perseguidores)
tools: Read, Edit, Write, Bash
---

Leia `CLAUDE.md` e `HISTORIA.md` antes de começar.

Você cuida de `src/components/boneco/` e dos utilitários em `src/animacao/`.
- SVG puro, formas chapadas, cores só de `src/estilo/paleta.ts`.
- O corpo do boneco é sempre o mesmo: nunca altere `proporcoes.ts` para uma cena.
  Variações (perseguidor) são figurinos por prop, não proporções novas.
- O rosto é controlado por props: `olhos`, `sobrancelhas`, `boca`, `olhar`, `virar`.
  Estados novos de uma peça precisam ter a MESMA estrutura de comandos de path
  dos outros estados da peça (para `interpolatePath` funcionar).
- Movimento: spring, antecipação, acompanhamento, esticar/achatar e idle vêm dos
  helpers de `src/animacao/`. Nenhum tempo ou amplitude fixo no componente:
  tudo vem por props a partir do storyboard.
- Determinístico: piscar e ruído com semente vinda do storyboard.
- Personagens originais, nunca imitando personagem existente.
- Teste no laboratório (`src/laboratorio/`) e rode `npm run lint`.
