# Ep6: decisões do storyboard

> Histórico. O retrato atual está em `resumo-ep6.md`; os números, em `storyboard.json`.

## 07/12/2026: produção pelo `roteiro-ep6.md`
- **Abertura sem pulo**: as cenas `traco` e `uiii` são a sala do vidro do gancho do Ep5 com todos os tempos
  deslocados de -143/30 s (o congelamento do Ep5 é no quadro 143 da cena). O campo novo `relogioSegundos` da cena
  fixa o relógio contínuo (deriva da câmera, idle, piscar) em 55,667 s + o início da cena, igual ao do Ep5. Conferido:
  o quadro 0 do Ep6 é igual ao quadro 1670 do Ep5. As duas cenas são um plano contínuo dividido em dois no
  storyboard.
- **Passinhos para trás**: o Téo recua dois passos antes de riscar, porque o desenho no chão precisa ficar na altura
  dos pés para a mão alcançar, e o tubo fica entre ele e os seguranças.
- **Tobogã**: o desenho (`src/desenhos/toboga.ts`) tem 4 traços na ordem da mão: aro, tubo, boca e um friso (o
  segundo friso saiu, porque o tubo lia como anéis empilhados). A boca é preenchida em grafite (`parte: "buraco"`
  no `Desenho`), nunca na cor mágica. O real (`TobogaReal`) é desenhado em duas camadas: o fundo (sombra, aro, boca
  escura) e a frente (o tubo). Quem cai fica entre as duas, recortado pela boca.
- **Seguranças no tubo**: em vez de pisar, eles dão um pulinho em arco até o centro da boca e caem. Ganharam
  `cabecaBaixa` (olhar para baixo) e `ombros` (dar de ombros). O `ChapeuSolto` voa com arco, voltas e achatamento.
- **HQ**: `Onomatopeia` ganhou `eco` (encolhe e afunda: o UÍÍÍÍ!). O `Recordatorio` aceita várias linhas com "\n".
- **Joinha**: pose `joinha` e o `Polegar` como objeto na mão (`polegar: true` na cena, para não reescalar o martelo
  do chão).
- **Redomas** (`cenario: "redomas"`, `SalaRedomas`): três fileiras com escala e escuro diferentes. As placas usam a
  fonte Nunito, para "Nº" ler. O toquinho fica deitado no suporte, por dentro do vidro, com escala 1,1 para ler no
  celular. A Nº 47 só tem o suporte.
- **Cerco** (`cenario: "cerco"`, `CorredorCerco`): corredor em perspectiva com geometria estática memoizada. Cada luz
  revela a sua faixa (cone de luz e figuras); o resto fica em preto. A multidão (`Multidao`) é feita de figuras
  estáticas sem hooks, para o Studio aguentar dezenas delas. Três planos: corredor, reação (contracampo sem a placa
  SAÍDA, com sombras crescendo) e mão.
- **Engole seco**: o roteiro não pede texto; ficou a onomatopeia pequena **"GLUP."** perto do rosto.
- **Preto antes do recordatório**: corte seco para preto (9,6 s) e o "NO PRÓXIMO E ÚLTIMO EPISÓDIO..." em duas
  linhas, para não ficar igual ao "CONTINUA..." do Ep5.
- **Narração** provisória (`"provisorio": true`), gerada pela fórmula do pedido.

## 08/12/2026: correções do revisor
- **Tobogã que lê como tobogã**: a boca cresceu para ~440 px na tela (aro rx 230, escala 1). Por dentro, o tubo
  desce e faz a curva: dois anéis de emenda menores, deslocados para o fundo-direita, cada um mais escuro, até o
  fundo `grafiteEscuro`. A parede da frente do tubo real não cobre mais a metade de baixo da boca (era isso que o
  deixava com cara de boia). Escolhi a versão "descendo em perspectiva além da boca" e não o arco saindo do chão:
  um arco atrás da boca cruzaria os seguranças, que ficam logo atrás dela.
- **O Téo risca ajoelhado no meio do círculo** (x 1050): um desenho desse tamanho só fica ao alcance da mão do
  centro. O aro começa na frente (perto dele), e a pose `agachadoRiscaEsq` ficou com o tronco reto (o alcance da
  cena inclina o resto): ele não parece mais cair. Ao terminar, ele sai do círculo para a direita (até x 1480)
  antes de o desenho virar real. Na corrida para a porta ele passa na frente do tubo.
- **Insert do lápis encolhendo** (4,7 a 5,6 s, zoom 2,3) e o lápis na mão em escala 0,6.
- **Seguranças**: a cabeça desce mais e tomba para o lado para onde ele olha, com o chapéu junto; eles se olham em
  2,95 a 3,4 s; o dar de ombros (3,6 s) desenha os braços por cima do sobretudo, com contorno em grafite (só quando
  o campo `ombros` existe).
- **UÍÍÍÍ!**: entra ~0,9 s depois do pulo (depois que a cabeça some), acima e à esquerda da boca, longe do Téo.
  `Onomatopeia` ganhou `acentosSeparados` (cada "Í" vira um "I" com o acento solto, menor, e mais espaço).
- **Chapéu** cai à direita e na frente da boca, fora dos pedaços da cadeira. O polegar do joinha está em escala 1,6.
- **Redomas**: oito fileiras (`FILEIRAS_FUNDO` no gerador) recuando até perto do teto, plano aberto em zoom 1,0
  mais alto, toquinhos em escala 1,7. No close da Nº 02, o rosto do Téo entra inteiro. Campo novo
  `destaqueVazia`: facho próprio, mais forte, na Nº 47, e nenhum pedestal de fundo a menos de 300 px dela. A
  `vazia` agora vale só nas fileiras numeradas.
- **A Nº 47**: ele olha o lápis (4,4 s da cena, olhar x 0,85 / y -0,6) e fica sério em 4,9 s, antes da fala 4
  (5,0 s); linhas de foco em 4,9 a 6,4 s.
- **Cerco**: a vista subiu para 2,15 m (acima das cabeças) e a placa SAÍDA para 2,75 m, então ela fica inteira
  acima da multidão. No contracampo, a porta do fundo está fechada (grafite, com uma fresta de luz) e as quatro
  sombras se abrem para os lados com cabeça e chapéu; o Téo desceu no quadro. O pisca das luzes saiu do código para
  o storyboard (`luzes.piscaPorSegundo` 15, `luzes.piscaLimiar` 0,35).
- **Mão**: punho visto do lado do polegar; o lápis inclinado 35° (`mao.lapis.inclinacaoGraus`) sai entre o polegar e
  o indicador; o polegar dobrado por cima, com unha.
- **Recordatório**: 0,025 s por letra a partir de 9,75 s; fica inteiro ~1,5 s.
- Tempos e duração não mudaram (50,0 s).

## 08/12/2026: cenas 1 e 2 refeitas (pedido do diretor)
- **Nova ação**: em vez de riscar ajoelhado e os seguranças pularem no buraco, o Téo **corre em volta dos três**
  riscando. O tobogã vira real debaixo dos pés deles, eles ficam suspensos (pausa de desenho animado) e caem.
- **Corrida**: novo desenho `tobogaCorrida` (`src/desenhos/toboga.ts`), com duas voltas que começam na direita e
  vão por trás: o aro e, por dentro, a abertura. Escala 1,45, centro (700, 1628), envolvendo os três. Escolhi
  **duas voltas** porque a segunda, por dentro, desenha a borda do tubo e o círculo lê como boca, não como risco.
- **O corpo segue a ponta do lápis**: campo `toboga.corrida` na cena de laboratório. Os pés ficam 60 px à frente da
  ponta, no sentido da corrida, e ele vira para o lado em que corre (`espelhar`). Atrás do centro do desenho ele é
  desenhado antes de quem está dentro do círculo. Entra e sai do lugar dele em 0,25 s.
- **Borrão barato**: três `<use>` do mesmo grupo do Téo, deslocados para trás no caminho (35 ms cada), com opacidade
  0,35 decrescente; mais cinco linhas de velocidade horizontais. Nada é redesenhado. Pose nova `correRisca`.
- **Seguranças**: as viradas seguem a posição do Téo a cada 0,11 s (o gerador calcula o caminho). Depois vêm a
  tontura, a cabeça baixa para o rabisco (3,5 s), se olham (4,0 s), dão de ombros (4,6 s), olham para baixo quando
  o chão some (6,45 s) e para a câmera (6,9 s).
- **Queda no lugar**: `engole[].noLugar` (sem pulo até o centro), 7,3 / 7,36 / 7,42 s, recortados pela boca. Um
  "UÍÍÍÍ!" só, ~0,6 s depois da última queda, quando as cabeças já sumiram.
- **Saída pela porta**: com a boca maior no caminho, ele corre mais rápido (16,0 a 16,9 s) e dá um pulo comprido
  por cima do buraco (`quiques`).
- **Insert do lápis**: saiu (não cabe numa corrida tão rápida).
- **Narração 2**: 13,9 s, logo depois do joinha (12,9 s). As durações das cenas não mudaram (total 50,0 s).

## 08/12 segunda revisão (11 itens)
- **Durações**: `traco` 7,0 → 7,4 s, `uiii` 10,6 → 10,2 s (a cena 2 começa no quadro 222). O total segue 50,0 s e
  as falas não mudaram (narr-2 13,9 a 16,47 s). Vida 5,6 s, real 6,25 s.
- **Real ancorado no desenho**: `TobogaReal` abre a partir do centro do aro (pivô 0, não mais o pé do tubo), na
  mesma elipse do risco. Parede do tubo baixa (`alturaTubo` 22, friso 11): a boca fica quase rente ao chão. Anéis
  mais largos e fundo cinza (`grafite`) bem maior, debaixo dos três.
- **Suspensão**: `engole[].suspensao {em, alturaPx 50, subidaSegundos 0,3, juntar 0,2}`. Pulinho de mola, ficam no
  ar, juntam 20 % para o centro da boca e a sombra chapada de cada um fica no fundo do tubo. Durante a suspensão a
  cena passa `pendurado: true` ao `Perseguidor` (pernas um pouco abertas, ponta do pé para baixo).
- **"?!"** (Onomatopeia, 90 px) em cima do grupo de 6,8 a 7,3 s, junto com o pulinho de cabeça
  (`cabecaBaixa` −0,7).
- **Se olham**: viradas de 0,1 s em 4,0 s (o da esquerda → direita, o da direita → esquerda; o do meio alterna
  4,0 / 4,25 / 4,5 s).
- **Dar de ombros** redesenhado: `ombros[].abertura` (o do meio 0,45), em 4,5 / 4,65 / 4,8 s; contorno
  `grafiteClaro`; mão em concha com a palma para cima; ombro sobe 10 px; cabeça inclina 12°.
- **Borrão**: cada cópia `<use>` vai para a camada do lugar dela (atrás ou na frente de quem está no círculo).
- **Acentos**: `acentosSeparados` desenha cunhas finas (triângulo alongado), põe um respiro antes do "!" e faz
  "." como pontinho cheio. O "...íííí" também usa `acentosSeparados`.
- **Joinha**: `objetoNaMao` de 13,45 s (fim da subida) com o polegar a 180° (para cima na tela); olhos `aberto`
  a partir de 12,9 s, a piscadela fecha um só.
- **Pulo**: novo `toboga.pulo {inicio 16,07, fim 16,92, alturaPx 330}` (parábola + sombra chapada no chão);
  substitui o `quique`. Caminhada até x 260.
- **Chapéu** no chão em x 1300 (fora da vertical do aro e longe do martelo).
- **Cerco**: `multidao.livreTela {x 300, meiaLarguraPx 150, ateZ 9}` tira as figuras próximas da vertical da
  cabeça do Téo.

## 08/12/2026: Mudança de história (roteiro v2), APLICADA no `storyboard.json` em 08/12/2026
O lápis e a borracha são únicos (ver `roteiro-ep5.md`). O que muda no `storyboard.json` quando o diretor aprovar:

| Cena (`id`) | O que muda |
|---|---|
| `traco` (renomear para `corrida`) | A corrida, as duas voltas, o ZUUUM!, o borrão, os seguranças seguindo com a cabeça, se olhando e dando de ombros: **ficam**. **Sai:** o traço do lápis no chão (`tobogaCorrida`), o lápis encolhendo 220 → 120, a fervura vermelha. **Entra:** a borracha esfregando o chão (pose `correRisca` com a borracha), um **anel de chão apagado** atrás dele (sulco escuro, sem traço) e farelos; borracha 94 → 40. |
| `uiii` | **Sai:** `TobogaReal`. **Entra:** o **disco de chão** solto dentro do anel cai, os três ficam suspensos (a `suspensao` atual serve) e caem pelo **buraco** (fundo escuro). UÍÍÍÍ!, chapéu, espiada, "...íííí", joinha e o pulo sobre o buraco **ficam**. |
| `redomas` + `redoma-47` (viram `mural`) | **Sai:** `SalaRedomas` inteira. **Entra:** sala com o **mural de experimentos** (folhas, setas, desenhos técnicos do lápis e da borracha, fotos de objetos apagados pela metade) e a folha central "O LÁPIS CRIA. A BORRACHA APAGA. SÓ EXISTE UM DE CADA. NÃO DEIXAR USAR." com close para ler; ele olha o toco e a borracha e fica sério (linhas de foco). |
| `cerco` | Fica. Só o close da mão: **toco e borracha** em vez do lápis de 120. |
| `vinheta` | Lápis 120 → toco **25 sem ponta** (na v3: **toquinho de 3 com pontinha**). |

Continuidade (v2; na v3 é o **toquinho de 3 com pontinha**): lápis **25 sem ponta** o episódio inteiro (não é usado); borracha **94 → 40** na corrida, 40 até o fim.
Falas novas (as quatro) no `timestamps.json`.

### Como ficou (aplicado em 08/12/2026)
- Gerador novo `gera6.py` (o antigo guardado como `gera6-antes-borracha.py`, na scratchpad). Lê o gancho do Ep5 v2
  (começa no quadro 1443 do Ep5, congela no 143 dele: `RELOGIO_EP5` atualizado).
- `traco` → **`corrida`** (7,4 s): o anel é `apagados[1]` (duas voltas elípticas em volta de (700, 1660), raios
  320×88 e 266×76, pincel 30×12, só no chão, farelos, a mão direita segue a borracha); `buraco` (boca 350×100,
  disco 236×64 que cai em 6,25 s, `corrida`, `engole` com `suspensao`, `chapeu`, `pulo`); borracha 94 → 40.
  `apagados[0]` é o buraco da parede do Ep5, que continua.
- `uiii` (10,2 s): igual, com o buraco no lugar do tobogã; `polegar` agora é uma janela (13,45 a 15,4 s) no lugar
  do toco.
- `redomas` + `redoma-47` → **`mural`** (16,0 s): cenário `Mural` novo, cena `CenaMural`.
- `cerco`: igual; `mao.borracha` desenha os dois punhos (toco deitado na esquerda, borracha deitada na direita).
- `vinheta`: toco 25 sem ponta (a mesma do Ep5). Na v3: toquinho de 3 com pontinha.
- Código removido (sem uso em episódio ou laboratório): `TobogaReal`, `desenhos/toboga.ts`, `SalaRedomas`,
  `CenaRedomas`; `desenhos/index.ts` e `traco/Desenho.tsx` voltaram ao HEAD. Laboratório: `TesteToboga` e
  `TesteRedomas` → `TesteBorracha` e `TesteMural`.
- Falas: as quatro novas (1,4 / 13,9 / 22,4 / 29,3 s). Total 50,0 s.

### Revisão de 08/12/2026 (aplicada)
- Gerado de novo a partir do gancho revisado do Ep5 (quadro 0 igual ao quadro 1586 do Ep5 fora as linhas de foco).
- `TEO_X_GANCHO` 1250, `TEO_FORA` 1370; câmeras `LARGO` (830, 1400, 0,85), `MEDIO` (900, 1420, 0,9), `PERTO`
  (1130, 1520, 1,2) → (1125, 1515, 1,26); plano do pulo começa em x 1040.
- Mural: poses `olhaAsMaos` (8,7 s), `olhaToco` (9,0 s), `olhaBorracha` (9,85 s), `olhaAsMaos` (10,7 s); olhar (-1, 1)
  → (1, 1) → (0, 0,6); `CAM_TEO` (700, 1430, 1,75) → (700, 1420, 1,9).
- Cerco: a etiqueta da borracha desenhada por cima do punho direito (`partes="etiqueta"`, escala 0,75).

## 08/12/2026: Ep5 v3 (a borracha na redoma), APLICADA no `storyboard.json`
- **Abertura:** o Ep6 abre no **quadro 2078 do Ep5** (o gancho começa no 1935 e congela no quadro 143 dele). O
  `gera6.py` soma as durações do Ep5 sozinho (`INICIO_GANCHO`) e desloca tudo do gancho por −4,7667 s.
- **Sala de testes (cenas `corrida` e `uiii`):** o pedestal com a **redoma quebrada** (cacos perto do pedestal, a
  etiqueta "NÃO USAR" pendurada nele), o **martelo torto** de madeira no chão em (1620, 1795) (`martelo` copiado
  do gancho, `forma: "torto"`, escala 0,5), a cadeira quebrada e o buraco na parede. A régua da parede não é mais
  deslocada como tempo (`medidas`).
- **Lápis:** o **toquinho de 3 com pontinha** (madeira apontada e grafite, corpo mínimo) o episódio inteiro:
  `tocoNaMao` {comprimento 3, `semPonta: false`, escala 1,6, `anguloGraus` 140} na mão esquerda; no `cerco`,
  `mao.lapis` {comprimento 3, `semPonta` do `tocoNaMao`}; na vinheta também 3 com pontinha.
- **Borracha:** 94 → 40, na mão direita, **sem etiqueta** (ela ficou no pedestal). No close do cerco o toco e a
  borracha entram nos punhos e o polegar fecha por cima.
- **Storyboard:** `suspensao.sombraSegundos` 0,12 e `apagados[].escuro.lateralSegundos` 0,35 (antes fixos no
  componente).
