# O Lápis (título de trabalho)

Premissa completa e decisões em aberto: `premissa-historia.md`.
Resumo: um homem comum acha um pacote na rua com um lápis dentro. Tudo o que ele
desenha ganha vida. Pessoas passam a persegui-lo para tomar o lápis; ele escapa
usando os próprios desenhos, até ficar encurralado. 3 a 4 episódios de 30 a 40 s,
cada um termina em cliffhanger.

## Estilo visual (regras fixas)

1. **Paleta** (tokens de `src/estilo/paleta.ts`, nunca hex):
   - Mundo: `papel` (fundo) e `papelSombra`; traços e formas em `grafiteClaro`,
     `grafite`, `grafiteEscuro`.
   - Personagens: cabeça `branco` com contorno `grafite`; roupa em tons de grafite.
   - Mágico: `magico` / `magicoEscuro` (VERMELHO, a cor viva da série) SÓ no que o lápis cria.
     Nada do mundo comum usa essa cor. É assim que o espectador reconhece o mágico.
   - Real: `realVermelho`, `realVermelhoEscuro`, `realVermelhoClaro`, `realFolha`
     e, por dentro, `realPolpa`, `realPolpaSombra`, `realMiolo`, `realSemente`
     SÓ no objeto de verdade em que um desenho se transforma (ex.: a maçã). É a
     única exceção ao mundo cinza: a cor "de verdade" marca o que o lápis tornou real.
     O objeto real é real também por dentro (a maçã mordida mostra polpa, miolo e
     sementes, nunca papel).
2. **Formas chapadas**: cor lisa, sem gradiente, sem textura, sem sombra realista,
   sem filtros SVG. O ar de "desenhado" vem só do traço.
   Exceção, objeto real: volume com 3 tons chapados (sombra, base, luz) e um
   reflexo pequeno em `branco`; sombra chapada no chão em `papelSombra`;
   sem contorno de lápis e sem fervura.
3. **Personagem principal**: boneco 2D simples, estilo "stick" ilustrado. Cabeça
   redonda branca com contorno de grafite; moletom e calça sem detalhes; braços e
   pernas finos. O CORPO É SEMPRE O MESMO: proporções fixas em
   `src/components/boneco/proporcoes.ts`, nunca alteradas por cena. Só o ROSTO muda.
   Cabelo: peça separada da cabeça, três pontas curtas e espetadas de tamanhos
   diferentes, levemente penteadas para o lado, `grafiteEscuro` chapado com o
   mesmo contorno da cabeça. Movimento secundário: segue a cabeça com 2 a 4
   quadros de atraso e mola pouco amortecida; balança no susto e no quique da
   corrida. Em cena parada (sem movimento da cabeça, idle 0), fica imóvel.
4. **Rosto**: olhos, sobrancelhas e boca são peças separadas, cada uma com estados
   trocáveis (ver `src/components/boneco/rosto/`), sempre legíveis em tela de celular.
   Troca de estado é rápida (3-4 frames, sem corte seco) e acontece ANTES da fala.
   O boneco pisca em intervalos irregulares com semente fixa.
5. **Perseguidores**: o mesmo boneco com figurino de sobretudo e chapéu, SEM rosto.
   Um único modelo repetido.
6. **Cenário**: poucos objetos, só o que importa para a história, em grafite.
7. **Movimento**: rápido, com antecipação, mola e acompanhamento; sempre termina
   ANTES da palavra correspondente da narração. Esticar e achatar em impactos e sustos.
   Exceção: idle (respiração, balanço, olhar) é lento e contínuo. Tempos e amplitudes
   vêm do storyboard; cena "imóvel" = amplitudes 0 no storyboard, nunca fixo no componente.
8. **Câmera**: nunca parada, mas o movimento é SUTIL e LENTO (deriva de poucos px,
   rotação de fração de grau, aproximações longas). Nada de tremida ou corte de
   zoom brusco, exceto se o storyboard pedir num momento de impacto.

## Assinatura da série
- O traço sendo riscado na tela, aparecendo aos poucos, com a ponta do lápis
  acompanhando (`src/components/traco/`).
- Desenhos mágicos "tremem" de leve (linha que ferve, poucos quadros por segundo);
  o mundo de grafite NÃO treme.
- Quando um desenho ganha vida: contorno fecha → preenchimento `magico` entra →
  estalo de esticar/achatar → começa a piscar e se mexer.
- O contorno do desenho mágico continua `grafiteEscuro` (é o traço do lápis); o
  vermelho é só o preenchimento chapado. Olhos desenhados são preenchidos com a cor do traço.
- Desenho que vira objeto de verdade (ex.: a maçã do ep. 1): o traço fecha →
  o vermelho entra e o traço ferve (o instante da magia) → o desenho some do papel
  e o objeto real salta da folha, levanta do plano do papel até ficar em pé e
  pousa com um achatamento elástico. Sem olhos, sem rosto: é só uma coisa real.
- O lápis tem um comprimento que diminui a cada uso: é continuidade entre cenas e
  vem sempre do storyboard (`lapis.comprimento`).
- Som: lápis riscando acompanha os traços.
