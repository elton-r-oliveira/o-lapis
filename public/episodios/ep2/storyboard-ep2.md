# Storyboard, Episódio 2: "Eles chegam" (RASCUNHO para aprovação)

> Base: `roteiro-ep2.md` e `public/episodios/ep2/timestamps.json` (**PROVISÓRIO**, estimado do roteiro).
> Fonte da verdade: `storyboard.json`, gerado por `scripts/gera-storyboard-ep2.js`
> (`node scripts/gera-storyboard-ep2.js public/episodios/ep2/storyboard.json`). Rode de novo quando chegar o
> áudio real: todo instante ligado à fala é referência a palavra (índice 0-based, sempre com `texto`); as
> durações dos riscos (bicicleta, casca de banana) são calculadas pelo gerador a partir dos tempos das palavras.
> Os segundos entre parênteses abaixo são os valores resolvidos HOJE (absolutos no episódio).
>
> Convenções (iguais ao ep1):
> - Câmera: `x`, `y` = ponto do palco no centro do quadro; `zoom` 1 = palco inteiro. Cortes internos = `camera.planos`.
>   Deriva padrão rua `4 / 0.2° / 6 s`; quarto `3 / 0.15° / 7 s`; closes `2 / 0.1° / 6 s`.
> - Expressão = olhos / sobrancelhas / boca. Olhar `{x, y}` de -1 a 1 (y positivo = para baixo). `trocaSegundos 0.12`.
> - Sementes fixas: Téo `"teo"`; perseguidores `"perseguidor-1"` (o vulto do ep1), `"perseguidor-2"`, `"perseguidor-3"`;
>   desenhos `"bicicleta-ep2"`, `"banana-ep2"`; rua `"rua-ep2"`; porta `"porta-teo"`; muro `"muro-obra-ep2"`;
>   beco `"beco-ep2"`; câmeras `"camera-quarto-ep1"` (mesmo quarto), `"camera-rua-ep2"`, `"camera-beco-ep2"`, `"camera-vinheta"`.
> - Cores só por token. `magico` só no que o lápis cria (bicicleta e casca de banana); `real*` só na bicicleta real.
> - Perseguidores: um modelo (`Perseguidor`), três sementes, `rosto: null` por construção, todos com a mesma maleta.
>   Sincronizados com atrasos fixos **0 / 0.05 / 0.09 s** (nunca mecânicos). Na rua: escala **1.65** (~808 px até a copa
>   do chapéu, a altura do Téo com cabelo em escala 1.2), numa faixa da calçada um pouco atrás do Téo (pés em **y 1525**;
>   o Téo pisa em 1610). Na janela: escala 0.42 (igual ao ep1). No beco: y 1560.
> - Téo na rua: `escala 1.2`, `y 1610` (como no ep1); no quarto: `x 470, y 1700, escala 1.35`.

## Alterações depois da aprovação (valem sobre as tabelas abaixo)

Respostas do diretor: elipse do lápis ok; figurino fixo ok; mão cruzando o corpo na banana ok (conferir nos testes);
**casca de banana AMARELA de verdade** (tokens `realAmarelo*` na paleta + componente próprio, a fazer na cena 4);
bicicleta real ok; maleta nos três desde o primeiro quadro ok.

Revisão das cenas 1 e 2 (revisor-agent):
- **Perseguidores na rua:** escala **1.5** (era 1.65: liam como gigantes; a copa do chapéu fica na altura do cabelo do Téo).
- **Cena 1:** o perseguidor-3 começa em x 1100 (a maleta não aparece na borda da janela no primeiro quadro) e para em 870;
  o perseguidor-2 para em 745 (inteiro no vão, com a maleta). A virada dos três para o lápis vai para `olhavam` −0.3
  (+0 / +0.05 / +0.09), `para: 1` em 0.25 s, mostrada num **inserto na janela** (`olhavam` −0.55 até `lugar` −0.55,
  `{835, 585, 2.7}`); depois volta ao plano de dentro. Plano de dentro: `{610, 980, 1.33}` → `{614, 985, 1.37}`
  (o Téo inteiro e a janela inteira). Close do lápis: `{920, 1405, 3.3}` → `{924, 1402, 3.5}`.
- **Cena 2:** porta do tamanho do Téo (**340 × 800**) e **já aberta** no primeiro quadro, com o Téo na frente do vão escuro
  (acabou de sair); ela bate sozinha em 0.85. Os três começam a andar em `O` (8.0), de x −520 / −770 / −1020, e param a
  **250 px** um do outro (três pares de pernas iguais). A aceleração é uma **emenda** (`emenda: true` na caminhada:
  sem freada na troca de ritmo, os passos seguem na mesma fase) no Téo e nos três. Plano aberto: `{800, 960, 0.85}` →
  `{2120, 975, 0.88}` (os três inteiros no canto esquerdo). Olhar para trás com `cabecaSegue 0.8` (a cabeça vira junto).
- **Cena 4:** na mão na boca os olhos ficam **arregalados** (`levantadas`, boca `fechada`) e o braço esquerdo da tela é
  desenhado na frente do rosto (`maoEsquerdaNaFrente`).

Marcha e câmera (pedido do diretor):
- **Marcha do Téo** (`marcha` no boneco, `src/components/boneco/marcha.ts`): um ciclo único de andar e correr, de lado,
  guiado pela velocidade. Cadência, passada, altura do pé, inclinação, balanço dos braços (em oposição às pernas), dobra
  do cotovelo, aceno da cabeça, cabelo para trás e achatar na pisada crescem com a velocidade; rosto (`virar`) e pupilas
  para o lado do movimento, voltando com mola ao parar. Numa emenda ele acelera continuamente (cena 2: `rampaSegundos 1.0`).
  Vale em todas as cenas do ep. 2 (o estilo de cada caminhada é ignorado). Laboratório: `TesteCorrida`.
- **Câmera que acompanha** (`seguir` na câmera/plano): pan lateral junto com o Téo, ele a ~1/3 da borda de trás, espaço
  livre na frente do rosto; quem vem atrás abre o quadro até 66%. Planos: cena 2 (os dois), cena 3 plano A, cena 5 plano A
  (vale quando o beco existir). Nas perseguições os três vêm 300 px atrás dele, 200 px um do outro, zoom ~0.72.

Corrida da fuga e efeitos de velocidade (pedido do diretor):
- **+4,5 s de corrida pura** na cena 2, depois de "Eles também" (sem fala): o timestamps provisório empurra tudo a partir
  de "Andar" em 4,5 s. Cenas: janela 0–7,45; fuga-casa 7,45–19,75; bicicleta –31,05; casca-de-banana –40,82;
  beco –52,71; vinheta –56,71 (1702 quadros).
- O Téo emenda andar → andar rápido → corrida (rampas de 1,0 s e 1,5 s), sem frear antes do corte. Os três correm mais
  devagar que ele e vão ficando para trás (300 px andando, ~600 px no fim), e na cena 3 continuam afastados.
- **Câmera:** um plano só, acompanhando; o zoom vem da velocidade dele (`seguir.zoomVelocidade`: 1,1 andando →
  0,62 correndo, média de 1,2 s), sempre com ele a ~1/3 da borda de trás.
- ~~Linhas de velocidade~~: removidas a pedido do diretor (o componente foi apagado).
- **Suor (cansaço)** (`src/components/efeitos/Suor.tsx`, reaproveitável, `suor` no boneco): gotinhas em lágrima, contorno
  grafite e miolo cor de papel, saindo da têmpora para trás da corrida, em arco com gravidade, girando e encolhendo até
  sumir (~0,35–0,55 s). A `intensidade` (0..1, chaves no tempo) controla quantas saem: na fuga começa em 0 quando ele
  dispara, 0,15 logo depois, 0,6 a 1,5 s do corte e 1 no corte. Perto do fim (2,2 s antes do corte) a expressão fica
  cansada: olhos semicerrados, sobrancelhas preocupadas, boca `ofegante` (nova: aberta e tensa), de lado, olhando para
  a frente.
- **Paralaxe:** a parede (tijolos) passa 0,6× mais rápido que o Téo a partir de "Eles também" (`paralaxe` da cena;
  `fundoDx` da Rua). A rua não tem postes; a paralaxe vale para os grupos de tijolos.
- **Sons reservados:** `passos-acelerando` e `vento` em "Eles também" (+0,3 s), até o corte.

Fuga com distância e SKATE no lugar da bicicleta (pedido do diretor; **substitui** tudo o que este documento
diz da bicicleta, da pose `pedalando` e de `pedaladas`, que foram removidos):
- **Narrações novas:** narr-4 = "Correr não adiantava. Então ele desenhou um skate. Um pedaço da ponta do lápis foi
  junto."; narr-5 = "Na segunda vez, ele pensou ainda menor. Uma casca de banana." Índices: 31 Correr … 46 junto,
  47 Na … 53 menor, 54 Uma (daí em diante iguais).
- **Cenas:** fuga-casa 7,45–22,4 (`Então` −0,45); skate 22,4–31,05 (`Na` −0,45); o resto não mudou.
- **Cena 2:** a corrida é um trecho só (acelera 1,8 s, corre, freia 1,8 s) e termina parada em x 5060
  (`Correr` −0,1). Os três correm mais devagar (a distância vai de ~360 a ~950 px, quase saindo do quadro) e depois
  seguem num trote cansado. Freando, ele olha para trás (`Correr` −1,1) e volta em `não`; o suor chega ao máximo na
  parada. Sons novos: `passos-desacelerando`, `ofegante`.
- **Cena 3 (`skate`):** o skate é riscado **em pé** na parede (desenho `skateEmPe`, escala 0,6, ao alcance do braço),
  de `Então` −0,1 a `lápis` −0,1; o lápis encolhe ao vivo de 185 a 150 (`lapis.encolherAte`) e volta à mão menor
  (`lapisNaMao.pausas/trocas`). Close do lápis em `Um` (zoom 2,9, centrado no lápis); o encolhimento acontece
  inteiro dentro do close (`lapis.encolherDesde` = `Um`). Magia em `junto` fim −0,2; o skate real sai em +0,1, cai
  girando (−90° → 0) em 0,35 s até o chão (x 5320), quica uma vez (0,3 s) e assenta. O contorno fica na parede
  (`contornoFica`). Ele pisa no skate (+0,75), pose `skate` (nova, de perfil: braço da frente esticado, o de trás para trás, joelhos para a frente, olhos
  abertos para a frente) e desliza para a direita (+1,25, caminhada
  `deslizar`: o corpo anda, as pernas ficam na pose). Os três vêm de longe e chegam à parede depois que ele saiu,
  param e olham o contorno.
- **Cena 4:** ele chega deslizando de skate e desce; lápis 150 → 140. Beco: lápis "pela metade" = 140.
- **Cena 4, a casca sendo riscada:** o skate para em x 6800 (a roda da frente quase no muro); o Téo desce e anda
  até 6130 (de `segunda` −0,15 a `menor` −0,4), agacha (pose nova `agachadoDesenha`: quadril baixo, tronco para a
  direita; `joelhosLado: -1` enquanto risca) e risca a casca NA FRENTE dele na calçada, à direita (x 6300, base
  y 1640, desenhada por cima dele: `naFrente`). A mão direita alcança sem cruzar o corpo. Plano C: o Téo agachado
  inteiro e a casca (zoom 1,6). O desenho `cascaBanana` foi refeito no formato clássico (em pé: pescoço com cabinho,
  abas caídas para os lados e para a frente). Logo depois do risco (`banana` −0,02) ela vira **casca REAL e AMARELA**
  (componente `BananaReal`, tokens novos `realAmarelo`, `realAmareloEscuro`, `realAmareloClaro`,
  `realAmareloDentro`), com estalo e um pulinho, sem vermelho mágico. Depois ele levanta e volta para x 6600, entre
  a casca e o skate.
- **Cena 4, a queda em cadeia (como dominós):** os três correm na faixa da FRENTE da calçada (y 1650, a da casca;
  `naFrente`: desenhados por cima do Téo), espaçados 220 px, de `vez` −0,45 até o ponto de cada um. O primeiro pisa
  na casca em `Funcionou` −1,45: escorrega (os pés deslizam 90 px, as pernas chutam 40°) e cai de costas em cima do
  segundo (+0,3), que cai em cima do terceiro (+0,6). O último deita no chão e os outros ficam inclinados,
  apoiados um no outro (−88°, −71°, −62°; `queda.chaves`, o corpo acelera entre chaves e as costas apoiam no
  chão). A casca escapa do pé e voa para a frente (`chutada`). Chapéus: o do primeiro sobe alto e cai de boca para
  baixo nos pés do Téo; os outros voam para trás. Maletas: escapam da mão, caem deitadas no chão da frente, junto
  ao meio-fio, e abrem (tampa erguida mostrando só o forro, risquinhos de estalo): o que tem dentro nunca aparece.
  Chapéus e maletas soltos são desenhados por cima da pilha.
- **Cena 4, a fuga (pedido do diretor):** ele desenha a casca e foge na hora: levanta em `banana` fim −0,15, corre
  de volta até o skate (x 6800, +0,65), sobe (pose `skate`) e desliza até o muro de obra (+0,75 a +2,3, x 7240; o
  skate anda nas duas montadas: `skate.monta` virou lista). Sem mão na boca nem sorrisinho: a câmera fica com os
  três. Plano D aberto a partir de `banana` fim (zoom 0,84 → 0,98, aproximando devagar da pilha): o Téo saindo de
  skate, os três chegando e o tombo em cadeia; "Funcionou. Até demais." sobre a pilha. Plano E (`demais` fim −0,05,
  ~1 s): o Téo parado de skate diante do muro, olha o muro e olha para trás; corta para o beco.
- **Muro de obra (`MuroObra`):** atravessado na calçada no fim da rua (x 7360, 420 × 364, base 1700): blocos de concreto desencontrados (fileira de cima
  incompleta), cavalete listrado na frente e um bloco solto. Só grafite.
- **Cena 5 (`beco`), cenário novo (`Beco` + `CenaBeco`):** vista de lado, como a rua. Ao fundo a parede comprida
  inteira de tijolos; à direita (x 900) a parede que fecha o beco, em perspectiva (`papelSombra`, fileiras fugindo
  para o ponto de fuga); chão com juntas em perspectiva; um cano na parede. O Téo entra correndo pela esquerda e para
  de costas para a parede do fundo (x 720). Os três entram devagar, em silêncio, em formação (uma faixa do chão para
  cada um, o do meio sem chapéu) e fecham o cerco: param a 300–600 px dele em `E` −0,7. Plano A aberto (zoom
  0,8 → 0,92), B close do lápis pela metade (140) na mão com os dois olhos (zoom 2,4; o lápis fica firme na mão, sem
girar), C o Téo e os três. Depois do close o lápis desce
  para o peito (`examinaPerto`) enquanto ele olha parede, lápis e eles; decide (olhos semicerrados) e levanta o
  lápis bem alto (`levantaMao`, `metade` fim +1,7); o preto corta no meio do gesto (+2,0), sem mostrar desenho.
- **Vinheta:** a mesma do Ep1; o lápis entra com 140 (comprimento do fim do episódio).
- **Marcha FLUIDA (aprovada):** o Téo anda e corre com o ciclo fluido (`marcha.fluido`, ver `CicloFluido` em
  `src/components/boneco/marcha.ts`) em fuga-casa, skate, casca-de-banana e beco: contínuo pela fase, sem quique por
  pisada, cadência em quadros inteiros (15 → 10 por passo), fase de voo na corrida, achatar 1,5% só correndo. A
  passada é limitada a 1,2× a velocidade de corrida (trechos mais rápidos, como a entrada no beco, não abrem as pernas
  em espacate). A vinheta continua com o ciclo antigo. A corrida de volta ao skate na cena 4 ficou 0,2 s mais longa
  (sobe no skate em `banana` fim +0,95).
- **Peças novas:** `src/desenhos/skate.ts` (`skate` e `skateEmPe`), `src/components/objetos/SkateReal.tsx`
  (vermelho real em três tons, rodas `grafiteEscuro` que giram pela distância, sombra chapada), pose `skate`,
  `Caminhada.deslizar`, `Desenho.lapis.encolherAte`, `Desenho.contornoFica`, CenaRua `desenhos` e `skate`.

Peças já implementadas: `Perseguidor` (`semente`, `caminhadas`, `maleta` com `solta`/`abreEm`, `chapeu`, `chapeuVoa`,
`queda`, `naFrente`), `perseguidores[]` no quarto e na rua, `Porta`, `MuroObra`, `Beco`/`CenaBeco`, `pacote` opcional na
rua, `Caminhada.emenda`, `Boneco.maoEsquerdaNaFrente`, `Boneco.joelhosLado`, poses `maoNaBoca` e `agachadoDesenha`,
`BananaReal` (com `chutada`). As seções por cena abaixo são o plano original (bicicleta); onde divergem, vale a lista
acima.

## Tabela-resumo

| # | Cena (`id`) | Início | Fim | Duração | Cenário | Ideia |
|---|---|---|---|---|---|---|
| 1 | `janela` | 0.00 | 7.45 (`lápis` fim +0.45) | 7.45 | quarto | eram três; todos olham para o lápis |
| 2 | `fuga-casa` | 7.45 | 15.25 (`Andar` −0.35) | 7.80 | rua (+ porta) | sai andando rápido; eles também, no mesmo passo |
| 3 | `bicicleta` | 15.25 | 26.55 (`Na` −0.45) | 11.30 | rua | desenho grande custa caro: 185 → 130 ao vivo; pedala e foge |
| 4 | `casca-de-banana` | 26.55 | 36.32 (`demais` fim +1.0) | 9.77 | rua (+ muro de obra) | desenho pequeno: 130 → 120; queda em cadeia |
| 5 | `beco` | 36.32 | 48.21 (`metade` fim +2.6) | 11.89 | beco (novo) | encurralado, lápis pela metade; levanta o lápis; preto |
| 6 | `vinheta` | 48.21 | 52.21 | 4.00 | vinheta | "anedotas" (igual ao ep1), `ativa` ligável |

Total: **48.2 s + 4 s de vinheta**.

**Continuidade do lápis:** 185 (cenas 1 e 2, e cena 3 até o risco) → **185 → 130 ao vivo durante o risco da bicicleta**
(termina em `bastante` −0.12, 23.41) → 130 → **130 → 120 ao vivo durante o risco da casca** (termina em `banana` −0.12, 30.22)
→ 120 até o fim ("pela metade": 120 de 220, sem uso depois da banana) → vinheta com 120.

---

## Cena 1: `janela` (0.00 a 7.45)

**Decisão:** a abertura e o corte para dentro são uma única cena `quarto` com três planos de câmera (como a cena 6 do ep1,
que também usava um plano na janela). Assim os perseguidores (que entraram andando) e o Téo (molas, quiques, olhar)
continuam sem reinício no corte. O plano A é **exatamente** o último enquadramento do ep1 (`{835, 575, 2.7}`, mesma janela,
mesmo vulto em `x 805, y 712, escala 0.42`, de frente); mesa, folha, janela, maçã mordida na mão e lápis 185 deitado
na mesa copiados da cena 6 do ep1.

- **Câmera:**
  - A (0 a 2.95): janela, `{835, 575, 2.7}` → `{838, 585, 2.8}`, deriva de close.
  - B (`três` fim −0.15, 2.95): dentro, aberto o bastante para a janela (os três) e o Téo, `{680, 980, 1.45}` → `{690, 990, 1.55}`.
  - C (`lápis` −0.25, 6.38): close no lápis deitado (o mesmo do ep1), `{900, 1380, 3.0}` → `{905, 1376, 3.25}`.

| Instante | O que acontece |
|---|---|
| 0 | plano A: o vulto (`perseguidor-1`) parado, de frente para a janela, com maleta |
| `outro` −0.1 +0.05 / +0.09 (0.69 / 0.73) | `perseguidor-2` entra pela esquerda (x 600 → 715), `perseguidor-3` pela direita (1020 → 895), andar calmo, cabeça virada para onde anda |
| `três` −0.45 (+atraso) (2.39 / 2.43) | os dois viram de frente (0.25 s) e param (`três` −0.4 +atraso: 2.44 / 2.48), antes de "três" |
| `três` fim −0.15 (2.95) | **corte** para dentro (plano B). Téo de costas para a janela rindo (quiques), maçã mordida na mão. Som `risada` |
| `E` −0.6 (3.40) | para de rir (boca sorriso); antecipação do olhar (desce para o outro lado) |
| `E` −0.45 (3.55) | vira a cabeça por cima do ombro para a janela (`cabecaSegue 0.5`) |
| `E` −0.4 (3.60) | **arregalado / levantadas / aberta** (susto, não dúvida) |
| `E` −0.3 (3.70) | pose `assustado` (mola elástica, antecipação 0.1); som `tum` |
| `E` −0.25 (3.75) | `sustos` 0.8: esticar/achatar leve, cabelo balança |
| `mesmo` −0.4 (+0 / +0.04 / +0.09) (5.24 / 5.29 / 5.33) | **os três viram a cabeça juntos para o lápis** (para 0.45, 0.2 s) |
| `lugar` −0.35 (5.69) | volta a `segurarMaca`; aberto / preocupadas / tensa |
| `lugar` −0.3 (5.74) | segue o olhar deles: olha o lápis na mesa `{0.8, 0.7}` |
| `lápis` −0.25 (6.38) | plano C: close no lápis (185) |

- **Téo:** `segurarMaca` → `assustado` → `segurarMaca`; quiques `0 → E −0.6`, ciclo 0.26 s, 5 px.
- **Perseguidores:** `rosto: null`, imóveis depois de parar; os três com maleta.
- **Sons:** `risada` (2.95), `tum` (3.70); resto em silêncio tenso.
- **Lápis:** 185 (na mesa).

---

## Cena 2: `fuga-casa` (7.45 a 15.25)

**Decisões:** (1) a pegada do lápis na mesa acontece no corte (elipse): o close da cena 1 termina no lápis e a cena 2
abre com a porta se abrindo e o Téo saindo **com o lápis na mão** — o objeto que todos querem fica visível o tempo todo.
(2) A "blusa" do roteiro ficou de fora: o corpo/figurino do Téo é fixo (HISTORIA.md, regra 3). (3) A aceleração é um
corte para um plano mais aberto, que mostra os três no canto esquerdo exatamente quando eles aceleram junto.

- **Cenário:** rua (a mesma rua, outro trecho, `rua-ep2`, alongada até x 7800) + **porta** da casa do Téo na parede
  (x 300, base 1480, 190×400) — peça nova.
- **Câmera:** acompanha o Téo em velocidade constante (`curva linear`), Téo à direita do centro:
  `{150, 1150, 1.15}` → `{980, 1150, 1.1}` (de 0.15 s até a aceleração). Plano em `rápido` −0.35 (11.72):
  `{880, 960, 1.0}` → `{2200, 975, 1.04}` linear (aproximação lenta, os três pelo canto do quadro).

| Instante | Téo | Perseguidores |
|---|---|---|
| 0 (7.45) | porta abre com tranco (0.15 s); Téo na soleira, lápis na mão. aberto / preocupadas / tensa | fora de quadro |
| 0.15 (7.60) | sai andando rápido, x 300 → 1130 (passo 52, braços 26°) | — |
| 0.85 (8.30) | porta bate sozinha atrás dele | — |
| `fez` (+atrasos) (8.48 / 8.53 / 8.57) | — | começam a andar (x −300/−460/−620 → 700/540/380), alcançando; o primeiro aparece no canto esquerdo ~8.7 (o público vê antes do Téo) |
| `sensata` −0.4 (9.89) | olha para trás por cima do ombro `{-0.95, -0.05}`; `−0.25` olhos **arregalados** | — |
| `faria` −0.15 (10.65) | olhos aberto, volta a olhar à frente | — |
| `rápido` −0.35 (11.72) | **acelera** (x 1130 → 2490, passo 66) — corte para o plano aberto | **aceleram junto** (+0.05 / +0.09): mesma velocidade, mesma cadência de passos (passo 48 × escala 1.65 = passo do Téo 66 × 1.2) |
| `Eles` −0.45 (12.15) | olha para trás de novo; `−0.25` **semicerrado / cética** (eles imitam o passo) | — |
| `também` fim +0.5 (13.87) | olha à frente; aberto / preocupadas | — |
| fim (15.25) | ainda andando (as caminhadas vão até `Andar` −0.1, depois do corte: ninguém freia na tela) | idem |

- **Sons:** `porta` (0), `porta-batendo` (0.85), `passos-rapidos` (0.15), `passos-sincronizados` (`fez`),
  `passos-acelerando` (11.72).
- **Lápis:** 185, na mão (`lapisNaMao`, escala 0.5, ponta a `comprimento×0.5 − 5` da mão).

---

## Cena 3: `bicicleta` (15.25 a 26.55)

**Decisões:** (1) a bicicleta é riscada **na parede**, em pé (plano 1), em tamanho de verdade em relação ao Téo
(~540 × 300 px): o Téo só alcança o chão agachado e o braço não cobre um desenho desse tamanho, então ele dá **um passo
para o lado** no meio do risco. (2) A ordem dos traços da bicicleta é da esquerda para a direita e o **último traço é o
guidão**, onde está o close do lápis encolhendo. (3) A bicicleta vira **objeto real** (regra da maçã): ferve em
`magico`, some da parede e cai na calçada já real (`realVermelho*` no quadro, pneus/selim em `grafiteEscuro` chapado,
sem contorno de lápis). (4) Os três aparecem em um inserto ("custa caro") e chegam tarde no fim; fora de quadro a
corrida deles é "trapaceada" (velocidade diferente onde ninguém vê).

- **Câmera (5 planos):**
  - A (0): corrida, `{2170, 960, 1.0}` → `{3200, 960, 1.0}` linear (Téo à direita, os três no canto esquerdo).
  - B (`Então` −0.45, 16.75): Téo e a parede, desenho inteiro no quadro, `{3800, 1080, 1.45}` → `{3810, 1070, 1.55}`.
  - C (`custa` −0.25, 21.36): inserto dos três trotando, `{2900, 1000, 1.3}` → `{3050, 1000, 1.3}` linear.
  - D (`o` −0.15, 22.22): **close do lápis** riscando o guidão e encolhendo, `{3960, 1030, 2.8}` → `{3965, 1025, 2.95}`
    (centro = guidão; acertar à geometria final do desenho).
  - E (`bastante` +0.1, 23.63): magia, salto, montar, pedalar; `{3850, 1000, 1.25}` → `{4000, 1000, 1.2}`.

| Instante | Téo | Desenho / bicicleta / lápis | Perseguidores |
|---|---|---|---|
| 0 (15.25) | correndo (x 2450 → 3500, passo 100, braços 40°, tronco 8°); aberto / preocupadas / tensa | lápis 185 na mão | correndo atrás, mesmo ritmo (x 1730/1600/1470 → 3005/2875/2745) |
| 0.35 / 0.85 | olhadela para trás e volta | — | — |
| `Então` −0.6 (16.60) | para (rampa 0.25) | — | param fora de quadro (`Então` −0.3) |
| `Então` −0.55 / −0.5 | **semicerrado / franzidas / tensa** (concentrado); pose `desenhando` | — | — |
| `Então` −0.4 (16.80) | — | o lápis sai da mão (`pausas`) e entra no risco (0.3 s) | — |
| `Então` −0.1 (17.10) | a mão direita segue a pegada do lápis (`maoDoTeo`) | **risco começa**: 6.31 s, pausas 0.15 s; o lápis encolhe **185 → 130 proporcional ao traço feito** | — |
| `Um` −0.5 a −0.1 (19.90–20.30) | passo para o lado (3500 → 3750) | segue riscando (roda da frente) | — |
| `custa` −0.45 (21.15) | — | — | trotam (2970 → 3270), vistos no plano C (21.36) |
| `o` −0.15 (22.22) | — | close: último traço (guidão) | — |
| `bastante` −0.12 (23.41) | — | **fim do risco: lápis = 130**; som `tic` | — |
| `bastante` fim −0.35 (23.71) | **arregalado / levantadas / aberta** | o lápis volta para a mão já com 130 (`trocas`) | — |
| `bastante` fim −0.3 (23.76) | pose `neutro` | — | — |
| `bastante` fim −0.25 (23.81) | `sustos` 0.5 (+0.05) | **vida**: vermelho entra (0.3 s), estalo, linha ferve | — |
| `bastante` fim +0.3 (24.36) | olha para baixo `{0.35, 0.6}` | desenho some; **bicicleta real** salta da parede para a calçada (x 3830, chão 1610), 0.5 s, pousa com achatamento (24.86, `toc`) | — |
| +0.75 (24.81) | aberto / levantadas / **sorriso** (alívio) | — | — |
| +0.85 a +1.1 (24.91–25.16) | passo até o selim (x 3790); pose `pedalando` em +1.0 (antecipação 0.15) | — | voltam a correr em +0.9 (24.96), entram no quadro ~25.1 |
| +1.35 (25.41) | **feliz / levantadas / sorriso** | — | — |
| +1.45 (25.51) | **pedala** (`pedaladas`, +2300 px, rampa 0.6) | `bicicleta.andar` igual; sai do quadro pela direita ~26.2 | correm atrás e ficam para trás (P1 ~4080 no fim) |
| `Na` −0.9 (26.10) | olhada para trás | — | — |

- **Sons:** `passos-corrida` (0), `lapis-riscando` (17.10, 6.31 s, mais longo que a maçã), `tic` (23.41), `estalo` (23.81),
  `toc` (24.86), `catraca` (25.51), `passos-corrida` dos três (24.96).
- **Lápis:** 185 → 130 (ao vivo, durante o risco).

---

## Cena 4: `casca-de-banana` (26.55 a 36.32)

**Decisões:** (1) toda a cena 4 está 1000 px mais à direita na rua que a 3, para que a posição dos perseguidores bata
com onde eles estavam no fim da cena 3. (2) A casca é riscada **no chão, rente ao pé esquerdo do Téo agachado**, na
faixa por onde os perseguidores correm (y 1525): o Téo agachado alcança ~y 1500 com a pegada, e o lápis completa o
resto. Ele usa a mão direita da tela cruzando à frente do corpo (sem espelhar o personagem; ver dúvida 2).
(3) A casca **fica desenho mágico** (vermelho chapado, linha fervendo) e não vira objeto real: é pequena e o tombo é a
graça; não existe token de amarelo "real" (ver dúvida 3). (4) Queda em cadeia de ~1.35 s (32.15 a ~33.5), antes de "Funcionou".

- **Cenário:** rua + **muro baixo de obra** (x 6900, 420 × 370, base no meio-fio 1700): peça nova. A bicicleta real
  freia até encostar a roda no muro (centro x 6620).
- **Câmera (4 planos):**
  - A (0): `{6500, 1000, 1.2}` → `{6480, 1000, 1.25}`: freia, desce, olha para trás.
  - B (`vez` −0.1, 27.65): os três vindo em fila, `{4600, 1000, 1.15}` → `{5200, 1000, 1.15}` linear.
  - C (`pequeno`, 28.81): **close da casca** sendo riscada e do lápis 130 → 120, `{6360, 1515, 3.0}` → `{6362, 1512, 3.15}`.
  - D (`banana` fim +0.15, 30.91): o tombo e a reação, `{6300, 1000, 1.2}` → `{6330, 990, 1.3}`.

| Instante | Téo | Desenho / lápis | Perseguidores |
|---|---|---|---|
| 0 (26.55) | pedalando, chegando (começou em −1.2: 5680 → 6580, rampa 0.5); feliz / levantadas / sorriso; som `freio` | lápis 130 na mão | — |
| `Na` −0.3 / −0.2 | olha o muro; aberto / levantadas / fechada | — | — |
| `Na` −0.15 (26.85) | **para no muro**; `sustos` 0.5 em −0.12 | — | — |
| `segunda` −0.2 (27.04) | desce (pose `neutro`); passo para a esquerda (−0.15 a `vez` −0.3: 6580 → 6420) | — | — |
| `vez` −0.45 (27.30) | — | — | correm em fila (4500/4370/4240 → 5500/5370/5240), +0.05 / +0.09 |
| `vez` −0.4 / −0.3 | olha para trás; **aberto / preocupadas / tensa** | — | vistos no plano B (27.65) |
| `pensou` −0.3 (28.05) | **semicerrado / franzidas / tensa** ("pensou pequeno") | — | — |
| `pequeno` −0.35 (28.46) | agacha (`agachado`), olha o chão `{-0.35, 0.85}` | — | — |
| `Uma` −0.8 (28.60) | — | o lápis sai da mão | — |
| `Uma` −0.55 (28.85) | — | **risco da casca: 1.37 s**, lápis **130 → 120** proporcional ao traço | — |
| `banana` −0.12 (30.22) | — | fim do risco (120) | — |
| `banana` −0.05 (30.29) | — | **vida**: vermelho (0.15 s), estalo, ferve; som `estalo` | — |
| `banana` fim −0.15 (30.61) | levanta (`neutro`); aberto / preocupadas / tensa (lápis já voltou à mão com 120 em 30.47) | — | — |
| `banana` fim a +0.45 (30.76–31.21) | recua (6420 → 6540) olhando para eles | — | disparam: 30.75 / 31.05 / 31.32 (fora do quadro no close), entram em D ~31.15 |
| `Funcionou` −1.6 (32.00) | **arregalado / levantadas / aberta** | — | — |
| `Funcionou` −1.45 (32.15) | `sustos` 0.4 (+0.05) | — | **perseguidor-1 pisa na casca e escorrega** (pés para a frente, cai de costas, 0.45 s); chapéu voa e **rola até os pés do Téo** (+170 px, 1.0 s); maleta abre (+0.2) |
| `Funcionou` −1.15 (32.45) | — | — | **perseguidor-2 tropeça** nele (cai de frente); chapéu rola para trás; maleta abre |
| `Funcionou` −0.88 (32.72) | — | — | **perseguidor-3 tropeça** (cai de frente); chapéu cai perto; maleta abre. Maletas abertas sem mostrar o conteúdo |
| `Funcionou` −0.75 (32.85) | olha o chapéu parando no pé dele | — | — |
| `Funcionou` −0.3 (33.30) | aberto / levantadas / fechada (pasmo) | — | pilha imóvel |
| `Até` −0.45 / −0.35 (34.15 / 34.25) | **mão na boca** (`maoNaBoca`, nova); aberto / preocupadas / fechada; olha a pilha | — | — |
| `demais` fim +0.05 / +0.15 (35.37 / 35.47) | tira a mão: **sorrisinho culpado** (semicerrado / preocupadas / sorriso), olhando para a câmera | — | — |

- **Sons:** `freio` (26.55), `lapis-riscando` (28.85, 1.37 s), `estalo` (30.29), `pisao` (32.15), `escorregao` (32.20),
  `maleta-abre` ×3 (32.35 / 32.65 / 32.92), `chapeu-rolando` (32.45), `baque` ×3 (32.55 / 32.85 / 33.12).
- **Lápis:** 130 → 120 (ao vivo, durante o risco).

---

## Cena 5: `beco` (36.32 a 48.21)

**Decisões:** (1) cenário novo `beco`, na mesma vista lateral da rua (parede de fundo com tijolos e, à direita, a
**parede de tijolos do fundo do beco** de cima a baixo, a partir de x 900). (2) Os três chegam **devagar** (~1 passo/s),
o primeiro **sem chapéu** (ficou nos pés do Téo na cena 4); maletas fechadas de novo. (3) "Pela metade" = **120** (nada
foi desenhado desde a banana; 120 de 220 é ~metade). (4) Corte para preto no meio do gesto de levantar o lápis; o
"tic" da ponta tocando a parede fica no último quadro, já no preto.

- **Câmera:**
  - A (0): aproximação lenta no Téo, `{420, 960, 1.0}` → `{520, 1000, 1.12}`; os três entram pela esquerda.
  - B (`E` −0.2, 43.40): **close do lápis na mão** (pose `examinaObjeto`), `{930, 960, 3.0}` → `{932, 955, 3.2}`
    (centro = mão direita; acertar no laboratório).
  - C (`metade` fim +0.2, 45.81): Téo decidindo, `{640, 1020, 1.35}` → `{660, 1000, 1.45}` (o primeiro perseguidor na borda).
  - Preto (`grafiteEscuro`) a partir de `metade` fim +2.0 (47.61).

| Instante | Téo | Perseguidores |
|---|---|---|
| 0 (36.32) | entra correndo (x 120 → 680, já em movimento); aberto / preocupadas / tensa | — |
| `Só` −1.1 (36.90) | **arregalado / levantadas / aberta** | — |
| `Só` −1.05 / −1.0 (36.95 / 37.00) | para colado na parede ("dá de cara"): `sustos` 1.0, cabelo balança; olha a parede alta `{0.85, -0.55}`; som `freada` | — |
| `Só` −0.6 (37.40) | — | começam a andar **devagar** (−300/−440/−580 → 300/160/20; +0.05/+0.09), entram no quadro ~38.0; som `passos-lentos` em 37.50 |
| `Só` −0.5 (37.50) | aberto / preocupadas / tensa | — |
| `que` −0.3 (37.94) | olha para eles | — |
| `não` −0.35 (38.89) | olha a parede de novo | — |
| `onde` −0.35 (39.94) | olha para eles | — |
| `correr` −0.55 a −0.15 (40.09–40.49) | pose `encurralado`; recua até quase encostar na parede (680 → 720) | — |
| `correr` fim +0.4 (41.46) | pose `examinaObjeto`: olha o lápis na mão `{0.55, -0.25}` (silêncio) | — |
| `E` −0.7 (+atrasos) (42.90…42.99) | — | param (x 300 / 160 / 20) |
| `E` −0.2 (43.40) | **close do lápis** (120): vira na mão −25° (`E` −0.1), +10° (`estava` −0.2), volta a 0° (`metade` −0.5); termina antes de "metade" | — |
| `metade` fim +0.2 (45.81) | plano C | — |
| +0.3 / +0.75 / +1.15 | olha a parede → o lápis → eles | — |
| +1.45 (47.06) | **semicerrado / franzidas / tensa** (decidindo) | — |
| +1.6 / +1.75 (47.21 / 47.36) | olha a parede; levanta o lápis (`ergueObjeto`, antecipação 0.12) | — |
| +2.0 (47.61) | **preto** | — |
| +2.55 (48.16) | som `tic`: a ponta do lápis toca a parede (no preto) | — |

- **Sons:** `passos-corrida` (0), `freada` (37.00), `passos-lentos` (37.50 até 42.9, depois silêncio), `tic` (48.16).
- **Lápis:** 120.

---

## Cena 6: `vinheta` (48.21 a 52.21)

Mesma vinheta "anedotas" do ep1 (config da `cena7` do gerador do ep1, copiada), `ativa: VINHETA_LIGADA`,
`TEO_NA_VINHETA`, `FONTE_VINHETA` no gerador. **Única diferença:** o lápis que escreve entra com **120** (o comprimento
do fim deste episódio; no ep1 era 185 pelo mesmo motivo). Para voltar a 185, troque `LAPIS_FIM_EP` no gerador.

---

## Dúvidas abertas

1. **Pegar o lápis na mesa fora de quadro** (corte do close da cena 1 para a porta, cena 2). Aprova a elipse, ou quer
   ver a mão pegando o lápis no close? (A mão do Téo na pose da cena 1 não alcança o lápis em x 1000: precisaria de
   um passo ou de outro enquadramento.)
2. **Casca de banana com a mão cruzando o corpo** (cena 4). Alternativa: `espelhar: true` no Téo durante a cena 4
   (a mão do lápis passa a ser a da esquerda da tela; custo: o cabelo fica penteado para o outro lado e o olhar `x`
   inverte). Fiquei com o cruzamento para manter o personagem igual em todas as cenas; conferir o alcance no laboratório.
3. **Casca de banana real ou mágica?** Proposta: fica desenho mágico (vermelho fervendo). Se preferir uma casca real
   amarela, é preciso criar tokens `realAmarelo*` em `paleta.ts` e uma `BananaReal`.
4. **Bicicleta real em vermelho**: quadro `realVermelho/Escuro/Claro` + reflexo `branco`; pneus, selim e guidão em
   `grafiteEscuro` chapado. Aprova o grafite nas partes pretas de uma bicicleta "real"?
5. **Maleta no vulto do ep1**: no ep1 o `perseguidor-1` não tinha maleta; aqui os três têm desde o primeiro quadro.
   O último plano do ep1 pode ser re-renderizado com `maleta: {}` para casar.

---

## Peças novas a implementar

Tudo abaixo aparece no `storyboard.json` gerado e **ainda não existe** nos tipos/componentes.

### Tipos de cena (`src/storyboard.ts`)

| Peça | Formato proposto | Cenas |
|---|---|---|
| `CenaQuartoStoryboard.perseguidores?` | `PerseguidorStoryboard[]` (ordem = ordem de desenho, primeiro atrás). `perseguidor` (singular) continua para o ep1 | 1 |
| `CenaRuaStoryboard.pacote` opcional | `pacote?: PacoteStoryboard` (o ep2 não tem pacote) | 2, 3, 4 |
| `CenaRuaStoryboard.perseguidores?` | `PerseguidorStoryboard[]`, desenhados entre a calçada e o Téo (atrás dele) | 2, 3, 4 |
| `CenaRuaStoryboard.porta?` | `PortaStoryboard` (abaixo) | 2 |
| `CenaRuaStoryboard.desenhos?` | `{ nome: NomeDesenho; config: DesenhoStoryboard; maoDoTeo: boolean }[]`. `maoDoTeo`: durante o risco a mão direita da tela do Téo segue a pegada (`estadoLapis().pegada`), como no quarto, e a cena desenha o lápis | 3, 4 |
| `CenaRuaStoryboard.bicicleta?` | `{ desenho: DesenhoStoryboard; real: RealStoryboard & { chao: {x, y} }; andar?: Pedalada[] }`. `chao` = onde a bicicleta real pousa (o desenho estava na parede). Camada: atrás do Téo | 3, 4 |
| `CenaRuaStoryboard.muros?` | `MuroObraStoryboard[]` (abaixo), na frente da calçada | 4 |
| `CenaBecoStoryboard` (novo `cenario: "beco"`) | `CenaBase & { cenario: "beco"; beco: BecoStoryboard; teo: BonecoStoryboard; perseguidores?: PerseguidorStoryboard[]; pretoEm?: number }` | 5 |

### Perseguidor (`src/components/personagens/Perseguidor.tsx`)

| Campo | Formato proposto | Cenas |
|---|---|---|
| `semente` | `string` (opcional para não quebrar o ep1; ruído/ids) | todas |
| `maleta?` | `{ abreEm?: number; abrirSegundos?: number }`. Presente = carrega a maleta preta (`grafiteEscuro`, alça, fecho `grafite`) na lateral, mesma para todos. Ao abrir, a tampa gira e o interior é só escuro chapado (nada aparece) | todas |
| `chapeu?` | `boolean`, padrão `true`; `false` = sem chapéu (cabeça lisa) | 5 |
| `caminhadas?` | `Caminhada[]` (o MESMO tipo do Boneco: `deX/paraX` somados a `x`, rampa, `passoPx` em px do perseguidor). Pernas alternam pela distância; `quiquePx` sobe o corpo; `troncoGraus` inclina; `bracosGraus` = balanço da maleta; `quadrilPx` sem uso. Reaproveitar `caminhadaNoTempo` | 1 (janela), 2, 3, 4, 5 |
| `queda?` | `{ em: number; tipo: "escorrega" \| "tropeca"; segundos: number; pouso: { limite, frequencia, amortecimento }; chapeu?: { voaPx: number; dx: number; segundos: number; voltas: number } }`. `escorrega`: pés vão para a frente (sentido da corrida) e cai de costas; `tropeca`: cai de frente. Termina deitado, com achatamento no pouso. O chapéu sai, sobe `voaPx`, rola `dx` girando `voltas` | 4 |

### Boneco (`src/components/boneco/Boneco.tsx`) e poses

| Peça | Formato proposto | Cenas |
|---|---|---|
| `pedaladas?` | `Pedalada[]` = `{ inicio, fim, deX, paraX, rampaSegundos, avancoPorVoltaPx, raioPedalPx }`. Desloca o boneco como `caminhadas` (o trecho mais recente que já começou, entre caminhadas e pedaladas, define o deslocamento); os pés giram em círculo (raio em px do boneco), uma volta a cada `avancoPorVoltaPx` (palco). `bicicleta.andar` usa o mesmo tipo e os mesmos valores (rodas e pedal sincronizados) | 3, 4 |
| `lapisNaMao.pausas?` | `{ de: number; ate: number }[]`: intervalos sem lápis na mão (o lápis está no risco do `Desenho`) | 3, 4 |
| `lapisNaMao.trocas?` | `{ em: number; comprimento: number; deslocamento: {x, y} }[]`: a partir de `em`, o lápis na mão tem outro comprimento (volta do risco já menor) | 3, 4 |
| pose `pedalando` | sentado no selim, mãos à frente no guidão (direita da tela), pernas dobradas; proposta: `quadrilX 0, quadrilY -10, peEX -10, peEY 0, peDX 10, peDY 0, tronco 10, cabeca -4, ombroE 70, cotoveloE 20, ombroD 80, cotoveloD 10` (acertar no laboratório com a bicicleta) | 3, 4 |
| pose `maoNaBoca` | mão esquerda da tela na boca (como no `assustado`), direita baixa com o lápis: `quadrilX 0, quadrilY 4, peEX -40, peEY 0, peDX 40, peDY 0, tronco -2, cabeca 6, ombroE -38, cotoveloE -122, ombroD 14, cotoveloD -6` | 4 |

### Desenho (`src/components/traco/Desenho.tsx`) e catálogo

| Peça | Formato proposto | Cenas |
|---|---|---|
| `lapis.encolherAte?` | `number`: comprimento no fim do risco; durante o risco o comprimento vai de `comprimento` a `encolherAte` **proporcional ao traço já riscado** (o lápis encolhe enquanto desenha) | 3, 4 |
| `lapis.fora: "mao"` | novo valor: fora da janela do risco (± `entradaSegundos`) o Desenho não desenha o lápis; ele está na mão do personagem (`lapisNaMao.pausas` cobre exatamente essa janela) | 3, 4 |
| desenho `bicicleta` (`src/desenhos/`) | origem no chão, no meio do entre-eixos; ~900 × 500 unidades (rodas raio ~160 com centros em x ±280, y −160; selim ~(−120, −420); guidão ~(+230, −470)). Traços da esquerda para a direita: roda de trás, quadro, selim, roda da frente, garfo, **guidão por último**. `preencher` no quadro (e rodas como anel), `centroCor` no quadro | 3 |
| desenho `cascaBanana` | casca aberta deitada, três pontas, ~240 × 120 unidades, origem no centro, 3-4 traços, `preencher` | 4 |
| `BicicletaReal` (`src/components/objetos/`) | `RealStoryboard & { chao }` + `andar: Pedalada[]`. Volume chapado em 3 tons (`realVermelhoEscuro/realVermelho/realVermelhoClaro`) no quadro, reflexo `branco`, pneus/selim/guidão em `grafiteEscuro`, sombra chapada `papelSombra`; sem contorno de lápis, sem fervura. Sai da parede: o desenho some e ela cai até `chao` em `saltoSegundos`, pousa com achatamento (`levantar 0`: já está de pé). Rodas e pedivela giram pelo `andar` | 3, 4 |

### Cenários

| Peça | Formato proposto | Cenas |
|---|---|---|
| `Porta` (`cenarios/Porta.tsx`) | `PortaStoryboard = { semente; x (centro); baseY; largura; altura; abrir?: { em; segundos }; fechar?: { em; segundos }; traco: EstiloLinha }`. Batente e folha em grafite; aberta = vão `grafiteEscuro` e a folha girada (estreita) | 2 |
| `MuroObra` (`cenarios/MuroObra.tsx`) | `MuroObraStoryboard = { semente; x (esquerda); largura; baseY; altura; traco }`. Blocos a lápis e um cavalete listrado em grafite (sem cor) | 4 |
| `Beco` (`cenarios/Beco.tsx`) | `BecoStoryboard = { semente; paredeBaseY; esquerda; direita; entradaX; fundoX; tijolo: { larguraPx, alturaPx }; tijolos: {x, y}[]; traco }`. Parede lateral como a da rua (grupos de tijolos), chão sem meio-fio, à esquerda de `entradaX` a luz da rua (`papel`), a partir de `fundoX` a parede do fundo **toda de tijolos** até o topo do quadro | 5 |

### Sem mudança

Câmera (`planos`, `curva`), `sons`, `pretoEm` (já existe no quarto; no beco entra pelo tipo novo), `lapisMesa`, `maca`,
vinheta: tudo com campos existentes.
