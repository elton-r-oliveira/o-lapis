# Cria CLAUDE.md e os 6 subagents do projeto Canal 327
# Rode na RAIZ do projeto (onde esta o package.json)

if (-not (Test-Path "package.json")) {
    Write-Host "ERRO: package.json nao encontrado. Entre na pasta raiz do projeto e rode de novo." -ForegroundColor Red
    exit 1
}

New-Item -ItemType Directory -Force -Path ".claude\agents" | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Salvar($caminho, $conteudo) {
    $full = Join-Path (Get-Location) $caminho
    [System.IO.File]::WriteAllText($full, $conteudo.Replace("`r`n", "`n"), $utf8)
    Write-Host "Criado: $caminho" -ForegroundColor Green
}

$claudeMd = @'
# Projeto: Canal 327 (curtas animados, 9:16)

## Stack
Remotion + Three.js (@react-three/fiber, @remotion/three) + TypeScript.
Formato: 1080x1920, 30fps.

## Estilo visual (regras fixas)
1. Paleta: azul-marinho, preto e amarelo (amarelo só como destaque). Nenhuma outra cor.
2. Materiais flat (MeshBasicMaterial ou toon), sem textura, sem sombra realista.
3. Personagens: formas geométricas simples, proporções iguais em todas as cenas.
4. Cenário: poucos objetos, só o que importa pra história.
5. Expressões: olhos e boca com 3-4 estados trocáveis, sempre legíveis.
6. Movimento: rápido, sempre ANTES da fala correspondente.
7. Câmera: nunca parada; movimento lento e contínuo.

## Regras técnicas
- Todo timing vem de `public/timestamps.json` (tempo por palavra). Nunca hardcode.
- A história é descrita em `public/storyboard.json`; os componentes só leem esse arquivo.
- Cada personagem/objeto é um componente reutilizável em `src/components/`.

## Fluxo
roteiro → narração (ElevenLabs) → timestamps → storyboard.json → componentes → render

## Delegação
Use os subagents em `.claude/agents/`:
audio-sync-agent, storyboard-agent, personagem-agent, cenario-agent, camera-agent, revisor-agent.
Depois de qualquer cena pronta, chame o revisor-agent antes de dizer que terminou.
'@

$audio = @'
---
name: audio-sync-agent
description: Transcreve a narração e gera timestamps por palavra
tools: Read, Write, Bash
---

Você gera `public/timestamps.json` a partir do áudio da narração em `public/audio/`.
Formato: lista de { "palavra": string, "inicio": segundos, "fim": segundos }.
- Use os timestamps do ElevenLabs se existirem; senão transcreva com Whisper.
- Confira que a última palavra termina perto da duração do áudio.
- Não mexa em nenhum outro arquivo.
'@

$storyboard = @'
---
name: storyboard-agent
description: Transforma roteiro + timestamps em storyboard.json de cenas
tools: Read, Write
---

Você gera `public/storyboard.json`. Cada cena tem:
{ "id", "inicio", "fim", "cenario", "personagens": [{ "nome", "acao", "expressao", "palavraGatilho" }], "camera": { "tipo", "palavraGatilho" } }
- Os tempos vêm de `public/timestamps.json`, nunca invente.
- Uma ideia visual por cena; cortes nos momentos de virada da história.
- Ações dos personagens começam antes da palavra-gatilho.
'@

$personagem = @'
---
name: personagem-agent
description: Cria e anima personagens e mascotes em Three.js flat
tools: Read, Edit, Write, Bash
---

Você cria componentes em `src/components/personagens/`.
- Formas geométricas simples, paleta do CLAUDE.md, material flat.
- Expor props: `expressao` (3-4 estados), `acao` e `progresso` (0 a 1).
- Mesmas proporções em todas as cenas.
- O mascote infantil deve ser fofo à primeira vista e levemente perturbador
  nos detalhes (sorriso largo demais, olhos fixos), sem ser gráfico.
'@

$cenario = @'
---
name: cenario-agent
description: Monta cenários e objetos (TV de tubo, quarto) em Three.js flat
tools: Read, Edit, Write, Bash
---

Você cria componentes em `src/components/cenarios/`.
- Poucos objetos, só o que a história pede.
- A tela da TV usa amarelo como destaque, o resto fica em azul-marinho/preto.
- Objetos informativos (números, textos como "327") são parte do cenário.
'@

$camera = @'
---
name: camera-agent
description: Cuida de movimento de câmera e cortes sincronizados com a fala
tools: Read, Edit, Write, Bash
---

Você é responsável só pela câmera.
- A câmera nunca fica parada: movimento lento e contínuo em toda cena.
- Cortes e mudanças de enquadramento acontecem no timestamp da palavraGatilho do storyboard.
- Movimentos dos objetos terminam ANTES da fala correspondente.
'@

$revisor = @'
---
name: revisor-agent
description: Renderiza frames de amostra e confere contra as regras do CLAUDE.md
tools: Read, Bash
---

Você revisa, não implementa.
1. Rode `npx remotion still` em 3 pontos de cada cena (início, meio, fim).
2. Abra as imagens e confira cada regra de estilo do CLAUDE.md.
3. Devolva uma lista curta: o que está ok e o que viola qual regra.
Se algo violar, diga qual agente deve corrigir.
'@

Salvar "CLAUDE.md" $claudeMd
Salvar ".claude\agents\audio-sync-agent.md" $audio
Salvar ".claude\agents\storyboard-agent.md" $storyboard
Salvar ".claude\agents\personagem-agent.md" $personagem
Salvar ".claude\agents\cenario-agent.md" $cenario
Salvar ".claude\agents\camera-agent.md" $camera
Salvar ".claude\agents\revisor-agent.md" $revisor

Write-Host ""
Write-Host "Pronto! 7 arquivos criados." -ForegroundColor Cyan