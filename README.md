# O Lápis (título de trabalho)

Série de curtas animados 2D, vertical 9:16 (1080x1920, 30fps), feita com Remotion + SVG.

- Regras do projeto: `CLAUDE.md`
- Estilo e regras da série: `HISTORIA.md` · premissa: `premissa-historia.md`
- Paleta: `src/estilo/paleta.ts`
- Episódios: `public/episodios/<ep>/` (`storyboard.json`, `timestamps.json`, narração)

## Comandos

```console
npm i --loglevel=error   # instalar
npm run dev              # Remotion Studio
npm run lint             # eslint + tsc
npx remotion render <id> # renderizar
```
