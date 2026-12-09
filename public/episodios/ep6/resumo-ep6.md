# Ep. 6 "Um de cada" (título de trabalho): como está TUDO agora

> Retrato atual do episódio. Os números estão no `storyboard.json`; as decisões, em `storyboard-ep6.md`.
>
> **Ep5 v3 (08/12/2026) aplicada aqui também:** toquinho de 3, borracha sem etiqueta, martelo e redoma quebrada no
> chão da sala de testes.
>
> v1 produzida em 07/12/2026 (lápis novo, tobogã, redomas). **Mudança de história (roteiro v2) APLICADA em
> 08/12/2026:** o lápis e a borracha são únicos; a corrida **apaga** o chão em vez de riscar, o tobogã virou um
> **buraco**, as redomas viraram o **mural de experimentos**. Ainda NÃO commitado.

## Em uma frase

Direto do gancho do Ep5, o Téo **corre em volta dos três seguranças esfregando a borracha no chão** (duas voltas,
borracha 94 → 40). Eles olham o anel apagado, se olham e dão de ombros, mas o disco de chão debaixo deles cai: ficam
suspensos um instante ("?!") e caem pelo buraco ("UÍÍÍÍ!"). Ele acha um **mural de experimentos** sobre o lápis e a
borracha ("SÓ EXISTE UM DE CADA"), olha o toco e a borracha nas mãos e fica sério. No corredor da SAÍDA as luzes
acendem e mostram todo mundo esperando por ele. Close das mãos apertando o toco e a borracha, e entra **"NO PRÓXIMO E
ÚLTIMO EPISÓDIO..."**.

## Duração e cenas (30 fps; tempos PROVISÓRIOS, sem narração gravada)

| # | Cena (`id`) | Lugar | Início | Quadro | Duração |
|---|---|---|---|---|---|
| 1 | A corrida (`corrida`) | sala de testes | 0,0 s | 0 | 7,4 s |
| 2 | UÍÍÍÍ! (`uiii`) | sala de testes | 7,4 s | 222 | 10,2 s |
| 3 | O mural (`mural`) | sala do mural | 17,6 s | 528 | 16,0 s |
| 4 | O cerco (`cerco`) | corredor da SAÍDA | 33,6 s | 1008 | 12,4 s |
| 5 | Vinheta "anedotas" (`vinheta`) | vinheta | 46,0 s | 1380 | 4,0 s |

Total: **50,0 s (1500 quadros)**, ou 46,0 s sem a vinheta.

## Narração (provisória: 0,12 s + 0,055 s por letra, 0,04 s entre palavras, 0,6 s entre frases; `"provisorio": true`)
1. "Apagar gastava a borracha. Mas era bem mais rápido que desenhar." (1,4 a 6,58 s, durante a corrida)
2. "E não deixava nada para trás." (13,9 a 16,09 s, logo depois do joinha)
3. "Alguém já sabia o que aqueles dois faziam." (22,4 a 25,51 s, no close da folha central)
4. "E só existia um de cada." (29,3 a 31,21 s, ele sério olhando as mãos)

## Cena 1: a corrida (0 a 7,4 s)
- O quadro 0 tem o mesmo mundo do último quadro do gancho do Ep5 (quadro 2078 do Ep5 v3), sem o congelamento e sem o
  "CONTINUA..." (só as linhas de foco mudam de pose e saem em 0,35 s). O relógio é contínuo (`relogioSegundos`).
- O Téo se abaixa (0,25 s) e dispara (0,6 s, **"ZUUUM!"**): duas voltas em volta dos três até 2,8 s, abaixado,
  **esfregando a borracha no chão** (mão direita; o toco fica na esquerda). Passa atrás e na frente deles, com borrão
  e linhas de velocidade. Atrás dele fica um **anel de chão apagado** (`apagados`, o efeito `Apagado`): sulco limpo
  e escuro, com a lateral do disco de dentro aparecendo, e **farelos** voando. A borracha encolhe de 94 para 40.
- Os seguranças seguem a corrida com a cabeça, ficam tontos, olham o anel (3,5 s), se olham (4,0 s) e **dão de
  ombros** um depois do outro (4,5 / 4,65 / 4,8 s). Sem desenho, sem vermelho, sem fervura.
- Em 6,25 s o **disco de chão** com os três em cima se solta e cai no escuro; eles ficam **suspensos** 50 px (pernas
  pendendo, sombras lá no fundo), olham para baixo e para a câmera com um pulinho de cabeça e um **"?!"** (6,8 s).

## Cena 2: UÍÍÍÍ! (7,4 a 17,6 s)
- Caem juntos pelo **buraco** (7,3 / 7,36 / 7,42 s), recortados pela boca; o **"UÍÍÍÍ!"** grande ecoa.
- O **chapéu** volta voando do buraco (9,9 s) e cai no chão à direita. Close: ele espia o buraco, lá do fundo sobe um
  **"...íííí"** (11,4 s); ele ri e faz **joinha** com piscadela (o polegar no lugar do toco, 13,45 a 15,4 s). Fala 2.
- Ele corre para a porta arrombada e **pula o buraco** (16,07 a 16,92 s, arco de 330 px, sombra no chão).
- **Saiu:** o tobogã amarelo (desenho e objeto real).

## Cena 3: o mural (17,6 a 33,6 s; tempos em segundos da cena)
- Ele entra andando (0 a 3,2 s) numa sala com o **mural de experimentos** cobrindo a parede: folhas presas com fita,
  setas e círculos a lápis, desenhos técnicos de um lápis e de uma borracha, "fotos" de uma caneca e de um cubo
  **apagados pela metade** (corte limpo), listas de testes riscados e uma prancheta. Para e olha para cima.
- **Close na folha central** (4,4 a 8,6 s), batida a máquina e legível: "O LÁPIS CRIA. / A BORRACHA APAGA. / SÓ EXISTE
  UM DE CADA. / NÃO DEIXAR USAR." (sublinhado). Fala 3.
- Plano mais fechado (8,6 s, zoom 1,75 → 1,9): as duas mãos **na frente do peito** (pose `olhaAsMaos`); a cabeça
  inclina para o toco (`olhaToco`, 9,0 s) e depois para a borracha (`olhaBorracha`, 9,85 s), com as pupilas no
  canto; volta ao centro (10,7 s) e a cara fica **séria** (11,0 s, antes da fala 4) com **linhas de foco** (11,0 a
  15,6 s). Fala 4.
- **Saíram:** as redomas, os toquinhos, a Nº 47.

## Cena 4: o cerco (33,6 a 46,0 s), igual à v1 menos o close das mãos
- **Corredor enorme e reto** em perspectiva, escuro, com só a placa **SAÍDA** acesa lá no fundo. A câmera abre de
  um zoom 3,2 na placa até o corredor inteiro (0,5 a 4,6 s). O Téo está de costas, em primeiro plano. A vista fica
  acima das cabeças (2,15 m) e a placa mais alta: ela aparece inteira acima da multidão.
- As **luzes acendem uma por uma**, do fundo até ele (0,9 a 3,35 s), cada uma pisca antes de firmar. A cada luz
  aparecem mais **cientistas e seguranças parados, sem rosto**: 46 figuras entre ele e a saída.
- **Contracampo** (5,2 s): o Téo de frente, assustado e suando, com o corredor de trás (sem a placa) e a porta lá no
  fundo **fechada** (só uma fresta de luz). Quatro sombras de gente (cabeça e chapéu) vêm pelo chão e se abrem para
  os **lados** dele, sem encostar na cabeça. Ele engole seco: **"GLUP."** (6,35 s).
- **Close das mãos** (7,4 s): as duas mangas e os dois punhos brancos lado a lado, apertando (7,6 s): na esquerda o
  **toquinho de 3 (com pontinha) deitado** por cima do punho, na direita a **borracha (40) deitada** por cima do punho (sem
  etiqueta desde o Ep5 v3; `mao.borracha.etiqueta` é opcional). Nada sai em pé do punho (não lê como gesto obsceno). Linhas de força, tremor com semente fixa e linhas de foco.
- Corte seco para preto (9,6 s). O recordatório **"NO PRÓXIMO E / ÚLTIMO EPISÓDIO..."** é datilografado em duas
  linhas (9,75 s, 0,025 s por letra) e fica inteiro ~1,5 s antes da vinheta.

## Cena 5: vinheta
- A mesma "anedotas", com o **toquinho de 3, com pontinha** (igual à do Ep5 v3).

## Revisão de 08/12/2026 (aplicada)
- Buraco da parede em (1050, 1270) (vem do Ep5): o Téo começa em x 1250 e, depois da corrida, fica em x 1370
  (`TEO_FORA`): a cabeça dele (nem a dos seguranças) nunca fica na frente do buraco. Câmeras `LARGO` (830, 1400,
  0,85), `MEDIO` (900, 1420, 0,9) e `PERTO` (1130, 1520, 1,2) acompanham.
- Etiqueta desespelhada quando ele corre para a esquerda. O anel apagado já nasce como sulco escuro (a lateral clara
  do disco só aparece com o anel fechado).
- Mural: pose nova das mãos na frente do peito (item 7). Cerco: etiqueta na borracha (item 8; tirada na v3 do Ep5, a etiqueta ficou no pedestal).
- Duração e tempos iguais (50,0 s).

## Continuidade
- Lápis: **toquinho de 3, com pontinha** (o martelo do Ep5 v3 gastou o resto) o episódio inteiro, na mão esquerda; no close das mãos
  do cerco e na vinheta também 3.
- Borracha: **94** no início → **40** depois da corrida; na mão direita, **sem etiqueta** (a etiqueta "NÃO USAR"
  ficou pendurada no pedestal da redoma quebrada, que aparece ao fundo nas cenas 1 e 2).
- Seguranças: os três do Ep5 (um sem chapéu), nas posições do gancho (x 880/700/520, pés em y 1690/1660/1630); caem
  pelo buraco. O chapéu que volta cai no chão à direita (x 1490).
- Na sala de testes continuam: a cadeira quebrada, o buraco na parede, a redoma quebrada, os cacos e o **martelo
  torto** no chão (1080, 1800).
- Abertura: o Ep6 começa no quadro 2078 do Ep5 v3 (o gancho começa no 1935; o `gera6.py` agora calcula isso das
  durações do Ep5).

## Pendências
1. Gravar a narração e rodar o audio-sync (os tempos são estimados).
2. Sons só anotados no storyboard.
3. Passada do revisor-agent na v2 (borracha).
4. Não commitado.

## Revisão da v3 do Ep5 (08/12/2026), efeitos aqui
- A régua da parede não muda mais de altura entre as cenas da sala (o gerador deslocava `medidas.de/ate` como tempo).
- Toquinho na mão esquerda em escala 1,6; prancheta mais alta (y 820).
- Close dos punhos no cerco: o toco e a borracha entram no punho (a parte de baixo some atrás dos dedos) e o polegar
  sobe e fecha por cima deles. Os dois punhos já eram espelhados um do outro (polegares para fora).
- `suspensao.sombraSegundos` 0,12 e `apagados[].escuro.lateralSegundos` 0,35 agora vêm do storyboard.

## Segunda revisão da v3 do Ep5 (08/12/2026), efeitos aqui
- O Ep6 abre no quadro **2078** do Ep5 (o gancho começa no 1935; o `gera6.py` calcula sozinho).
- O martelo torto fica no chão em (1620, 1795), à direita (fora dos planos fechados).
- O toquinho na mão esquerda aponta para cima e para fora (`anguloGraus` 140).

- (3ª revisão da v3 do Ep5) O martelo no chão agora é o **martelo torto** (mesma forma do desenho do Ep5), escala 0,5.

## Ajuste aprovado (08/12/2026): o toquinho de 3 com pontinha
- O episódio inteiro (abertura, mural, close do cerco, vinheta): o toquinho de 3 tem uma **pontinha** (madeira
  apontada e grafite, corpo mínimo). No `gera6.py` o `cerco.mao.lapis.semPonta` vem do `tocoNaMao` do Ep5.
