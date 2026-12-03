# Projeto: Canal 327 (curtas animados, 9:16)

## Stack
Remotion + Three.js (@react-three/fiber, @remotion/three) + TypeScript.
Formato: 1080x1920, 30fps.

## Estilo visual (regras fixas)
1. Paleta: azul-marinho, preto e amarelo (amarelo só como destaque). Nenhuma outra cor.
   Exceção: o cenário do programa infantil dentro da tela da TV pode usar cores suaves
   extras, sempre em formas chapadas (flat, sem gradiente nem textura).
2. Materiais flat (MeshBasicMaterial ou toon), sem textura, sem sombra realista.
3. Personagens: formas geométricas simples, proporções iguais em todas as cenas.
4. Cenário: poucos objetos, só o que importa pra história.
5. Expressões: olhos e boca com 3-4 estados trocáveis, sempre legíveis.
6. Movimento: rápido, sempre ANTES da fala correspondente.
   Exceção: movimentos de espera (idle) — respiração, balanço do corpo, aceno sem fala
   correspondente — são lentos e contínuos. Tempos e amplitudes vêm do storyboard.json.
   Cenas sentadas ("cenario-muda" depois que as mãos descem, "reflexo"): o mascote fica
   IMÓVEL de propósito — sem respiração, balanço, aceno nem inclinação animada; pose congelada
   e inclinacaoCabeca fixa. Isso é controlado por cena no storyboard.json (amplitudes 0 ou sem
   `animacao`), nunca fixo no componente. Na "reflexo" só a prop `sombrio` muda.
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