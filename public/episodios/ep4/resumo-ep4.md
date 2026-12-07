# Ep. 4, "As setas" (título de trabalho): como está TUDO agora

> Retrato atual do episódio. Histórico das decisões em `storyboard-ep4.md`; números no `storyboard.json`.
>
> Atualizado em 07/12/2026 v2 (o vidro + BAM saiu para o Ep5; o Ep4 termina na perseguição pelas câmeras de vigilância e no armário; antes: avanço rápido 2x nas setas; antes, 06/12/2026 v2: volta ao mundo real; portal no mesmo mundo do contorno; a câmera passa a parede de lado junto com ele, direto para o laboratório).

## Em uma frase

Escondido no buraco depois da entidade, o Téo sai, segue setas a lápis até um contorno de fita azul, atravessa a
parede e cai de volta no **mundo real**, numa sala de experimentos, observado por cientistas atrás de um vidro. Dá "oi" e foge; as **câmeras de vigilância** o veem correr pelos
corredores com os dois seguranças atrás, até ele se esconder num **armário** do vestiário. Termina no escuro do armário,
só os olhos dele, as sombras dos seguranças passando pelas frestas. (O lápis novo + martelo + BAM foi para o Ep5.)

## Duração e cenas (tempos PROVISÓRIOS, sem narração gravada)

| # | Cena | Lugar | Início | Fim | Situação |
|---|---|---|---|---|---|
| 1 | O buraco (`buraco`) | salas amarelas | 0,0 s | 15,6 s | pronta |
| 2 | As setas (`setas`) | salas amarelas | 15,6 s | 32,4 s | pronta; avanço rápido 2x (fita VHS) nos últimos 20 s do conteúdo |
| 3 | O contorno azul (`contorno-azul`) | salas amarelas | 32,4 s | 41,8 s | pronta |
| 4 | O portal (`portal`) | salas amarelas | 41,8 s | 50,1 s | pronta (ele some na parede) |
| 5 | A sala de experimentos (`lab-saida`, `lab-controle`, `lab-encarada`, `lab-oi`, `lab-fuga`) | mundo real | 50,1 s | 66,5 s | v3: 5 planos, campo/contracampo |
| 6 | A perseguição pelas câmeras (`cam-corredor-1`, `cam-corredor-2`, `cam-armarios`) | mundo real (câmera de vigilância) | 66,5 s | 80,6 s | v7 (trombada com contato; ficam no chão) |
| 7 | Dentro do armário (`armario`) | mundo real | 80,6 s | 84,1 s | três sombras |
| 8 | Vinheta "anedotas" | vinheta | 84,1 s | 88,1 s | pronta |

Total hoje: ~86 s. (O vidro + BAM, 66,5–87,7 s, saiu para o Ep5.)

## Narração (provisória)
1. "O Téo esperou. E esperou." (5,8 s)
2. "Quando tudo ficou quieto, ele saiu." (10,0 s)
3. "Até que alguém começou a mostrar o caminho." (19,2 s)
4. "No fim do caminho, só uma parede. E um contorno azul." (33,0 s)
5. "O Téo tinha voltado para o mundo real. Só não para a parte certa dele." (54,6 s, no contracampo)
5b. "Oi." (61,1 s, a fala do Téo no tchauzinho, na voz do narrador)
6. e 7. (as falas do lápis cego e do lápis inteiro) foram com o vidro para o Ep5. A perseguição e o armário não têm narração.

## Cena por cena

### Cena 1: O buraco (0 a 15,6 s)
- Mesmo quadro do fim do Ep3: o buraco com só os olhos dele no escuro, o sorriso no fundo à esquerda, as luzes
  falhando. Numa falha o sorriso some.
- As luzes se acalmam aos poucos; os olhos olham para os lados, fecham um instante (o tempo passando).
- Os olhos somem e ele sai do buraco **engatinhando** (de quatro: cabeça baixa, braços até o chão, as mãos alternando à frente; o corpo avança
  a cada passo de mão), de frente para a câmera, saindo do escuro.
- Levanta, olha para onde o sorriso estava (esquerda), olha para a direita e vai andando para lá, até sair do quadro pela direita (a câmera fica parada); na cena seguinte ele entra pela esquerda.

### Cena 2: As setas (15,6 a 32,4 s)
- **Avanço rápido (07/12/2026):** do corte para a câmera de jogo (6,8 s do conteúdo) até o fim da cena (26,8 s), tudo passa
  em **2x**, como fita VHS sendo adiantada: símbolo ▶▶ no canto, faixas de ruído subindo, ruído de troca de cabeça no pé
  da tela, a imagem pulando um pouco; um "rasgo" mais forte ao apertar e ao soltar o botão. Os 20 s viram 10 s na tela.
  (`avancoRapido` no storyboard; `src/animacao/AvancoRapido.tsx` + `src/components/efeitos/FitaAdiantando.tsx`.)
1. **De lado:** anda devagar, olha em volta e para diante de uma **seta riscada a lápis** na parede, apontando para
   a direita; desconfia, olha para onde ela aponta e segue.
2. **Câmera de jogo atrás dele** (de costas, 14 s), seguindo as setas por um caminho com curvas: anda junto à
   parede (uma seta para a frente), uma seta "←" na quina manda virar à esquerda, ele vira e entra no vão entre as
   paredes; lá na frente, uma seta "→" num pilar manda virar à direita, e ele vira. A câmera vira logo depois dele,
   como num jogo.
3. **De lado:** mais uma seta, mais velha e apagada; ele olha e segue.

### Cena 3: O contorno azul (32,4 a 41,8 s)
1. **Câmera de jogo atrás dele (0–6 s):** a última seta aponta para o fim de um corredor sem saída: uma parede lisa
   com um retângulo de **fita azul** colada (só o contorno, sem batente nem maçaneta; o único azul do episódio). Ele
   anda até ela e para.
2. **De lado, colado à parede (6–9,4 s):** a parede fica à DIREITA dele (o mesmo lado do portal). Ele olha o
   contorno, desconfia, encosta a mão: a mão entra na parede. Susto (gotas de suor), puxa a mão e fica olhando para
   ela. Corte com ele olhando a mão.

### Cena 4: O portal (41,8 a 50,1 s)
- **Continua o plano de lado do contorno azul sem emenda:** o mesmo mundo (as `salas` do contorno), a mesma luz e a
  mesma câmera; o primeiro quadro é praticamente o último do contorno (o Téo na mesma pose, olhando a mão).
- Ele tenta de novo, fecha os olhos e atravessa devagar, de braços esticados. A câmera vai de lado junto com ele
  (sem virar, sem zoom): quando as mãos chegam na parede, a parede vira o **laboratório** (do outro lado da costura),
  e ele passa inteiro de um lugar para o outro, sem corte. Com ele já do outro lado, o resto das salas se dissolve na
  parede monitorada do laboratório; a cena seguinte (lab-saida) continua do mesmo quadro.

### Cena 5: A sala de experimentos (50,1 a 66,5 s), mundo real (papel e grafite)
Ninguém está na sala com ele: os cientistas (jaleco e óculos, sem rosto) olham por um **vidro de observação**, de uma
sala de controle. Cenários `CamaraTeste` (a câmara: parede monitorada com listras de aviso, régua, sensores, contorno
pintado, câmera no tripé, holofote, porta) e `SalaControle` (o contracampo: mesa com monitores, a câmara lá atrás pelo
vidro, espelhada). Campo/contracampo em 5 planos:
- **4a `lab-saida` (4,4 s), câmara aberta:** continua o último quadro do portal (mesma câmera, ele no mesmo lugar); a câmera
  termina o deslize para a direita e para (0 a 1,2 s); ele sai da parede de olhos fechados e com a mão esticada na frente (como entrou no portal; baixa o braço em 1,75 s), abre os olhos, olha em volta; atrás do
  vidro, 3 cientistas trabalhando (um despejando um frasco, um com prancheta) levam um susto, viram e **congelam**.
- **4b `lab-controle` (3,2 s), contracampo:** os 3 de costas, paralisados na frente dos monitores (o frasco continua
  derramando); pelo vidro, lá longe, o Téo parado encarando. narr-5.
- **4c `lab-encarada` (2,4 s), câmara perto:** o Téo de costas encara o vidro de volta; os óculos imóveis.
- **4d `lab-oi` (3,4 s), contracampo fechado nele:** sorriso amarelo, **tchauzinho ("Oi.")**, e dispara para fora do quadro.
- **4e `lab-fuga` (3,0 s), câmara aberta:** ele atravessa a sala correndo e sai pela direita (a porta abre); atrás do
  vidro, os **2 seguranças** (os perseguidores) passam correndo por trás dos cientistas congelados.

### Cena 6: A perseguição pelas câmeras de vigilância (66,5 a 78,3 s), sem narração
Tudo pela imagem de câmeras de segurança (`efeitos/CameraVigilancia`): grava a 10 quadros/s (o conteúdo anda em degraus),
linhas de varredura, granulado, vinheta escura, borda arredondada, faixa clara rolando, 2 quadros de chiado em cada corte;
na tela, em fonte de gravador (VT323), o nome da câmera e o lugar, "REC" com a bolinha branca piscando (sem vermelho),
data e hora com os segundos andando (03:14:07 → :10 → :16, contínuos de uma câmera para a outra). O corredor é uma caixa
em perspectiva vista do alto (`cenarios/CorredorVigilancia`, traço de lápis, papel e grafite); o Téo e os seguranças
seguem trajetos no chão, com o tamanho pela profundidade. Sempre correndo para a direita da tela.
- **`cam-corredor-1`, CAM 04 (3,0 s):** corredor fugindo para o fundo à esquerda (portas LAB 2 e LAB 3, extintor, placa
  SAÍDA, lixeira, luminárias). A porta do LAB 3 abre de supetão logo no corte (0,08 s) e o Téo já aparece na porta em ~0,2 s,
  vem para perto da câmera e sai pela direita; os dois seguranças saem da mesma porta em 0,75 s (rente à parede) e 1,1 s
  (mais perto da câmera), separados para ler "dois"; no fim o primeiro está ~1,6 m atrás dele. O da frente GRITA
  "PEGUEM ELE!" (1,1 a 2,2 s, quando ele já está fora da porta): balão de fala de HQ (`balao/BalaoFala`, branco, contorno a lápis irregular, letra de
  quadrinho Bangers em caixa alta, entra num estalo, "nos dois"), no alto à esquerda, com o rabicho seguindo a cabeça
  dele; o corpo treme enquanto grita.
- **`cam-corredor-2`, CAM 07 (4,7 s):** cruzamento em T (o corredor do fundo vai reto para trás, com a porta lá em
  cima), placa VESTIÁRIO →. Logo no corte entram, por cima da imagem da câmera, dois PAINÉIS de HQ (`efeitos/PainelHQ`,
  faixas inclinadas de borda branca grossa e contorno grafite, desenho normal, sem efeito de câmera): em cima, da
  esquerda, o close do Téo correndo (0,1 s; olhos arregalados, ofegante, suor, cabelo); embaixo, da direita, os dois
  seguranças que vêm atrás dele (0,3 s). Correm no lugar (com o jeito de correr de cada um na cena) enquanto as linhas
  de velocidade passam para trás; saem deslizando (1,4 e 1,6 s). Embaixo: o Téo vem da esquerda e os dois seguranças
  atrás dele, separados (um na raia de perto da câmera, grande; o outro mais ao fundo). Um TERCEIRO segurança (o mesmo
  modelo) desce correndo o corredor do fundo do T, de frente, crescendo com a profundidade, para cortar o caminho. O Téo
  passa o cruzamento um instante antes (~2,6 s) e escapa para o lado do vestiário. Os dois da esquerda desviam para o
  meio do cruzamento e os três se ENCONTRAM de verdade (os corpos se encostam na planta, contato em 3,17 s), cada um
  numa pose de choque inclinada para um lado diferente; em 3,25 s "TÓIN!" no alto à esquerda (longe do Téo e dos
  seguranças), a imagem congela 0,2 s e treme (`impacto`). No congelado: os três encostados, contáveis, e o chapéu do
  de perto já saltando da cabeça. Cada um quica e cai sentado para um lado (o de trás para a esquerda, o de perto para
  trás, o de cima para a boca do corredor); o chapéu voa num arco para a direita e cai no chão longe das pernas. Ficam
  SENTADOS e tontos (estrelas grandes, cabeça balançando) até o corte; o de cima geme "AI..." (balão grande,
  3,75–4,3 s). Corta para a CAM 12 com os três ainda no chão (eles levantam fora de quadro).
- **`cam-armarios`, CAM 12 (6,35 s):** vestiário com a fileira de armários de metal (nº 21 a 29, venezianas, cadeados).
  Ele já entra correndo no corte, para no 27 (1,4 s), olha para trás, abre a porta (dobradiça à esquerda, 1,75 s), entra de
  costas e a porta fecha (2,65–2,95 s). Um instante vazio. Os seguranças entram (3,0 s), passam do armário e param (4,3 s) e
  PROCURAM (o que perdeu o chapéu na trombada continua sem, `chapeu: false`; agora são TRÊS: o terceiro entra por
  último, 3,3 s, para bem na frente do 27, vira de frente e depois olha para o lado, de perfil parcial; não ficam em fila): cada um olha para um lado, de perfil (o corpo estreita e inclina, `perfil` no Perseguidor), segurando ~0,45 s, e
  depois trocam de lado; o de perto volta dois passos em direção aos armários (4,5–4,95 s). Saem correndo pela direita
  (5,3 s); a cena corta quando o último sai.

### Cena 7: Dentro do armário (80,6 a 84,1 s), câmera normal
- Escuro (grafiteEscuro); a luz das frestas risca faixas no rosto dele (`cenarios/InteriorArmario`, a cabeça do boneco em
  close). Os olhos ficam sempre visíveis no escuro, arregalados. Ofegante, prende a respiração (0,6 s); as sombras dos
  três seguranças cortam a luz das frestas (0,75, 1,05 e 1,4 s) e os olhos acompanham; gotas de suor escorrem; uma piscada.
  Último quadro: os olhos arregalados no escuro. Corte para a vinheta.

### Vinheta (4 s)
- A mesma "anedotas". (O lápis dela ainda é o do roteiro antigo, 220: rever, porque no Ep4 ele termina com o toco 25.)

## Continuidade do lápis
- 25, sem ponta, o episódio inteiro (na perseguição o toco continua na mão; o martelo e o lápis novo são do Ep5).

## Regras visuais
- Salas amarelas: a exceção do `HISTORIA.md` (degradê, VHS, sem traço de lápis no cenário). Os únicos traços de lápis
  ali são os X e as **setas** que alguém deixou. O contorno de fita azul é o único azul do episódio.

## Pendências
0. **v3 (06/12/2026):** a cena do laboratório virou a sala de experimentos com vidro de observação, em 5 planos (pedido do diretor). Esperando o diretor ver.
0. **Roteiro v2 aprovado e montado (06/12/2026), primeira versão para o diretor ver:** depois da parede ele volta ao mundo real (laboratório com
   cientistas e seguranças), foge, acha um lápis novo num vidro, desenha um martelo com o toco cego (25 → 3), e "BAM!"
   de HQ quebrando o vidro. As piscinas saem; o portal vai cortar quando ele some na parede. Ver `roteiro-ep4.md`.
1. O que vem depois das piscinas (ideias guardadas no `storyboard-ep4.md`: setas cada vez mais novas, o sorriso perseguindo, as piscinas do outro lado).
2. Gravar a narração e rodar o audio-sync.
3. Sons só anotados no storyboard.
4. Commitado na branch `episodios-4-e-5` (07/12/2026).
5. A narr-4 é a única fala das cenas 3 e 4; o portal (12,75 s) não tem narração: ver se precisa de uma fala nas piscinas.

## Pendente (07/12/2026)
- Perseguição pelas câmeras + armário: primeira versão, esperando o diretor ver (teste: `TestePerseguicao` no laboratório).
- O diretor vai testar no Studio o portal novo (travessia lateral para o laboratório) e o desempenho (fps) da travessia.
- Decisão em aberto: aplicar `nevoa.exata` (escurecimento correto de teto e chão) nas outras cenas das salas (setas do Ep4, Ep3) ou deixar só no portal.
- Detalhes menores anotados pelo revisor: riscos claros no moletom, cunha na ponta da faixa listrada do lab e emendas de sombra no pé da parede amarela.
- Commitado na branch `episodios-4-e-5` (07/12/2026).
