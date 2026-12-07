# Ep4: storyboard (decisões)

> O retrato atual do episódio fica em `resumo-ep4.md`; os números exatos no `storyboard.json`.

### Começo (pedido do diretor)
- Começa exatamente do fim do Ep3: mesma câmera do plano do buraco, o Téo dentro (só os olhos), o sorriso no fundo
  (some numa falha de luz em 0,9 s), as luzes falhando cada vez menos até acalmar.
- Ele sai do buraco: plano de frente (`teoDeFrente`) com `teoZ` de 5,2 para 3,3 m e `teoBuraco` (aparece pela
  abertura, saindo do escuro); depois, mesma câmera, de lado: levanta, olha para os lados e vai embora.
- Motor: `olhos.ate` (os olhos somem quando ele sai); a saída do buraco usa a chave mais funda de `teoZ`.

### As setas
- Setas **riscadas a lápis** (como o X): `marcas[].forma = "seta"`, `sentido` ao longo da face; `idade` deixa
  umas mais velhas e apagadas. `HISTORIA.md`: nas salas, os únicos traços de lápis são X e setas que alguém deixou.
- Blocos fixos no lugar das cópias do padrão para pôr as setas (cada bloco fixo substitui a cópia no mesmo lugar).
- Planos: de lado (a primeira seta) → câmera de jogo atrás dele, colada à parede da esquerda (as setas passando),
  com ele no terço direito → de lado (seta mais velha).
- Narração provisória (3 trechos) em `timestamps.json`.

### Ajustes do diretor (2)
- Saída do buraco: ele estava deslizando; agora sai **engatinhando** (`teo.engatinhar`: de quatro, tronco em escorço,
  mão e joelho opostos alternando a cada 0,4 s; `teoZ` com uma chave por passo de mão, o corpo avança no passo).
  A cena 1 ganhou 0,6 s; a narr-3 foi para 18,1 s.
- Câmera de jogo com **curvas**: o plano usa `trajeto` (pontos no chão, quinas arredondadas) e `cameraJogo` (atrás
  dele, virando 0,9 m depois dele). Caminho: reto junto à parede → esquerda no vão (seta "←" na face da parede da
  quina) → direita no corredor de cima (seta "→" num pilar, bloco fixo). O plano foi para 12 s e a cena para 24,8 s;
  ele anda um pouco mais rápido nesse trecho (0,9 m/s).

### Ajustes da revisão
- Emenda com o Ep3: os olhos usam a mesma semente do Ep3 com `de = -5,1` (continuam a piscada/olhar de onde pararam);
  a primeira falha de luz começa em 0,3 s (o frame 0 é igual ao último quadro do Ep3, salvo ~2 px de deriva da câmera,
  que usa o tempo do episódio).
- Saída do buraco: os olhos ficam até 9,45 s (cruzam com ele saindo do escuro); o suor só aparece depois que ele sai.
- A seta do último plano (bloco 4) ficou velha (idade 0,5, com borrão) e mais alta (v 2,05) para a cabeça não cobrir.

### Ajustes da revisão (2)
- Engatinhar refeito: de frente, de quatro, aparecem só a cabeça baixa, a linha dos ombros e os braços até o chão
  (o tronco vai para o fundo em escorço; as pernas somem atrás do corpo). A mão que sobe sai por fora e vai à frente.
  Ele levanta direto para o neutro (chave em 11,5 s escondida pelo engatinhar; rampa de 0,35 s).
- Câmera de jogo: `ladoM -0,75` (ele no terço direito, as setas à esquerda dele) e `atrasoM 1,6` (dá para ver ele
  entrar na curva antes da câmera). A seta do pilar subiu para v 2,0 (a cabeça não cobre).

### Ajustes da revisão (3)
- Engatinhar: a cabeça desce até a linha dos ombros (`CABECA_BAIXA_ENGATINHANDO`) e ele olha para baixo; as pernas
  ficam escondidas inteiras (sem transparência) até o peso cair abaixo de 0,85, quando ele já está levantando.
- Câmera de jogo: agora vem 2,2 m atrás dele PELO trajeto (não corta quina), olhando a direção do trajeto 0,6 m à
  frente dela (`cameraJogo.olharFrenteM`); na curva ele sai de lado na tela antes de a câmera virar. `ladoM -0,3`.

### Ajustes da revisão (4)
- Giro da curva contínuo: a direção no trajeto é a diferença central (±0,25 m) e a curva tem 48 amostras (antes o
  yaw saltava 5–7° a cada 4–5 frames).
- O plano de jogo ganhou 2 s (a câmera completa a curva da direita antes do corte); a cena foi para 26,8 s.
- Pernas reaparecem só abaixo de 0,4 de peso do engatinhar; ele olha para baixo engatinhando (olhar y 0,9).
- As "lascas" claras entre braço e tronco de pé são a folga cor de papel do estilo (não é erro).

### Continuidade do corte buraco → setas (diretor)
- Ele cortava no meio do quadro. Agora a câmera do último plano do buraco fica parada (`acompanhar 0`), ele anda a
  0,75 m/s e sai pela direita (~15,3 s); o corte vem 0,3 s depois (cena 1 com 15,6 s). Na cena das setas ele entra
  pela esquerda. narr-3 foi para 19,6 s.

### Desempenho (diretor: o preview caía para 10–14 fps na câmera de jogo)
- `SalasOliva`: blocos fora do quadro não são desenhados; faixas do papel de parede num path só por face e só a menos
  de 8 m; sombras do pé da parede em pedaços de 4 m além de 8 m; granulado VHS calculado em meia resolução.
  No frame 800: de ~3400 para ~1750 elementos SVG e de 311 para 127 degradês, imagem igual.

---

## PLANO: continuação até ~70 s (SUBSTITUÍDO — o diretor simplificou, ver "Cena 3: o contorno azul" abaixo)

> As cenas `setas-novas`, `corrida-setas` e `piscinas` e as falas 4, 5 e 7 deste plano ficaram GUARDADAS como ideia
> (saíram do `storyboard.json` e do `timestamps.json`). Só a fala 6 entrou (agora é a narr-4).

> As cenas 3 a 6 já estão no `storyboard.json` com `"ativa": false` (não entram no vídeo) e um campo `plano` com a
> descrição. A narração 4–7 já está nos `timestamps.json` (tempos provisórios). Total: **70,6 s + 4 s de vinheta**.
> Lápis: 25, sem ponta, o episódio todo; ele não desenha nada.

| # | Cena (`id`) | Início | Fim | Dur. | Narração | Ideia |
|---|---|---|---|---|---|---|
| 1 | `buraco` | 0,0 | 15,6 | 15,6 | 1, 2 | (pronta) |
| 2 | `setas` | 15,6 | 42,4 | 26,8 | 3 | (pronta) |
| 3 | `setas-novas` | 42,4 | 50,6 | 8,2 | 4 (43,0), 5 (46,2) | setas mais escuras e frescas; ele fica inquieto; o sorriso aparece e some nas falhas, cada vez mais perto |
| 4 | `corrida-setas` | 50,6 | 56,6 | 6,0 | — | corrida pelas curvas (câmera de jogo); contraplano: o sorriso vem atrás sem pressa |
| 5 | `contorno-azul` | 56,6 | 65,6 | 9,0 | 6 (57,2) | a última seta aponta para uma parede lisa com um retângulo azul contornado; a mão atravessa; ele entra de olhos fechados; o sorriso chega ao fim do corredor |
| 6 | `piscinas` | 65,6 | 70,6 | 5,0 | 7 (66,0) | do outro lado: claro, silencioso, azulejo branco e água (gancho) |
| — | `vinheta` | 70,6 | 74,6 | 4,0 | — | "anedotas", lápis 25 sem ponta |

Narração nova:
4. "As setas ficavam cada vez mais novas." (43,0 → 45,8 s)
5. "Alguém tinha passado por ali. Não fazia muito tempo." (46,2 → 50,6 s)
6. "No fim do caminho, só uma parede. E um contorno azul." (57,2 → 62,0 s)
7. "Às vezes, a saída não parece uma saída." (66,0 → 69,1 s)

### Cena a cena
- **3, setas-novas:** de lado. As setas de cada sala estão mais escuras/nítidas (idade caindo até 0, traço mais
  grosso, pozinho de grafite no rodapé embaixo da seta). Ele para numa seta fresca, passa o dedo e o dedo sai sujo
  de grafite (narr-5: "não fazia muito tempo"). Inquieto, olha para trás. Ao fundo, numa falha de luz, o sorriso
  aparece e some; na falha seguinte, mais perto.
- **4, corrida-setas:** câmera de jogo atrás dele correndo (trajeto com 2–3 curvas, setas frescas nas quinas).
  Contraplano curto (câmera na frente, ele correndo de frente para ela): no fundo do corredor, o sorriso vem atrás
  sem pressa, mais perto a cada vez. Sem fala.
- **5, contorno-azul:** a última seta aponta para uma parede lisa (corredor sem saída) com um retângulo azul só
  contornado, traço à mão, sem batente nem maçaneta (ref. `noclip-porta-referencia.png`, sem o texto). Ele hesita,
  encosta a mão: a mão entra na parede (some dentro dela). Olha para trás: o sorriso chega ao fim do corredor. Ele
  fecha os olhos e atravessa; o corpo some no retângulo. O sorriso para; corte.
- **6, piscinas:** claro, silencioso: azulejo branco, água parada, luz difusa (poolrooms). Ele abre os olhos na borda
  da água e olha em volta. Corte para a vinheta.

### O que precisa ser criado
**Motor das salas (`SalasOliva` / `CenaSalas`)**
1. **Seta fresca:** `idade` 0 já existe; falta o "fresco" (traço mais grosso e escuro, pozinho de grafite no chão
   embaixo da seta).
2. **Sorriso que se move:** hoje o sorriso é fixo (`de`/`ate`). Falta posição por chaves (x, z ao longo do tempo) e
   aparecer só nas falhas de luz (ligado às `piscadas`).
3. **Contorno azul na parede:** nova `marca` `forma: "contorno"` (retângulo à mão, 4 traços que passam um pouco das
   quinas, como na referência).
4. **Atravessar a parede:** o Téo recortado pelo plano da parede (o que passa para dentro some), igual ao recorte
   do buraco mas pela face inteira; primeiro só a mão, depois o corpo.
5. **Corrida de costas na câmera de jogo** (com trajeto e curvas) e **contraplano de frente** correndo: já existem
   peças (corrida de frente do Ep3, trajeto), falta montar e conferir.

**Personagem (`Boneco`)**
6. Pose/gesto de **tocar a parede com a mão** (braço esticado para a frente, de lado) e de **passar o dedo** na seta.
7. Dedo sujo de grafite (manchinha na ponta da mão).

**Cenário novo**
8. **`piscinas` (poolrooms):** cenário novo (pode reaproveitar o motor 3D das salas com outro "tema"): paredes e chão
   de azulejo branco com rejunte, piso com água parada (reflexo/ondulação lenta com `noise2D`), luz clara e difusa,
   sem névoa escura, sem VHS (ou VHS bem mais leve). Componente novo em `src/components/cenarios/` + `CenaPiscinas`.

**Paleta e regras**
9. Tokens novos em `src/estilo/paleta.ts`: azul do contorno; azulejo branco, rejunte, água, sombra clara das piscinas.
10. `HISTORIA.md`: exceção nova — o contorno azul (único azul do episódio) e as regras visuais das piscinas.

**Áudio:** sons novos só anotados (gota d'água com eco, silêncio total, zumbido baixo ao atravessar).

### Decisões para o diretor
- **A água das piscinas é azulada?** O pedido diz que o retângulo é o único azul do episódio. Proposta: água
  quase incolor (branco-esverdeado/cinza claro, com brilho), sem azul; assim o contorno continua o único azul.
- **Seta "mais velha" no fim da cena 2:** hoje o último plano da cena 2 mostra uma seta mais velha, o contrário de
  "cada vez mais novas". Proposta: trocar por uma seta mais nova que as anteriores.
- **O sorriso:** lembra o "Smiler" das histórias das Backrooms (alerta da revisão do Ep3). Aqui ele ganha mais tela
  (persegue o Téo); se quiser se afastar da referência, é a hora de mudar o desenho.


## Cena 3: o contorno azul (pedido do diretor: "ele segue as setas até achar a porta com as fitas azuis e passa
## por ela com noclip; só até aí por enquanto")
- `contorno-azul`, 42,4–55,0 s (12,6 s). narr-4 "No fim do caminho, só uma parede. E um contorno azul." em 43,0 s.
- **Plano A (0–6 s), câmera de jogo atrás dele:** corredor sem saída entre duas paredes; a última seta (fresca, na
  parede da esquerda) aponta para a frente; no fim, uma parede lisa com um retângulo de **fita azul** colada (só o
  contorno, sem batente nem maçaneta; o topo passa um pouco dos lados). Ele anda até ela e para.
- **Plano B (6–12,6 s), de lado, colado à parede:** ele olha o contorno, desconfia, encosta a mão (pose nova
  `tocaParede`): a mão entra na parede. Susto. Fecha os olhos e atravessa andando, com o braço esticado; some
  dentro da parede. Fica o corredor vazio ~1,6 s; corte para a vinheta.
- Motor: `marcas[].forma = "contorno"` (tiras de fita no plano da face, `larguraM`/`alturaM`/`fitaM`); plano
  `teoAtravessa` (o Téo é recortado pelo plano da parede e desenhado por cima do cenário: o que passa some).
- Paleta: `salasOlivaFitaAzul` (o único azul do episódio). `HISTORIA.md`: exceção do contorno azul anotada.

## Portal (teste no laboratório, AGUARDANDO APROVAÇÃO; ainda não ligado no Ep4)
- Versões descartadas (pelo usuário): (1) furo no formato do contorno visto de frente/3/4, com zoom até o furo
  passar das bordas; (2) câmera atrás dele atravessando junto (interrompida antes de render).
- **Versão atual, de PERFIL** (a cena de referência): um plano contínuo, sem corte. A parede do noclip é vista de
  lado, como uma **faixa vertical fina**: à esquerda A (salas amarelas, com VHS), à direita B (piscinas, sem VHS).
  Composição `TestePortal` (pasta `laboratorio`), `public/laboratorio/portal/storyboard.json`, 17,6 s.
- Como funciona (`src/cenas/CenaPortal.tsx`): os dois mundos com a MESMA câmera; a reta da ponta da parede (na
  profundidade em que ele anda) divide a tela; cada mundo é recortado pelo seu lado. O Téo é desenhado duas vezes,
  cada cópia recortada por um lado: a parte que passou fica em B (sem VHS); as duas cópias vão por cima da faixa (ela não corta o rosto). A mão
  passa primeiro, depois o rosto, o corpo e a perna. A parede não tem profundidade desenhada (de lado ela virava um
  bloco grande em perspectiva): é só a faixa. A fita azul é um fio fino na borda da faixa, do chão a 2,05 m.
- Roteiro: ele entra andando da esquerda, a câmera acompanhando de lado; para diante da faixa e estranha (3,9–6,6 s);
  estica a mão e ela passa para B (~7,0); susto, puxa a mão, olha para ela; tenta de novo (9,7); fecha
  os olhos (10,6) e entra (11,6). O sorriso aparece no fundo de A (11,6) e é coberto quando a faixa passa por ele
  (~14,5). A câmera cruza a faixa junto; a faixa sai pela esquerda (~16,7) e sobra só B, com a câmera ainda andando.
  Do lado de B ele abre os olhos e olha em volta.
- Encaixe com a cena seguinte: o último quadro é só `PiscinasOliva` com a câmera da última chave; a cena das piscinas
  deve começar com a mesma câmera (ver a última chave de `cameraChaves`).
- Sons anotados: passos, zumbido quando a mão passa, eco de água do lado de B.
- **Ajuste do usuário (aprovou a ideia do perfil):** a sala nova só aparece quando ele passa o corpo inteiro. Até lá,
  do outro lado da faixa continuam as salas amarelas e a parte dele que passou some dentro da parede. A travessia é
  bem lenta, em passos curtos (11,6–17,4 s, suspense); por um instante ele some de vez; aí as piscinas aparecem
  daquele lado (`revelaB`, 17,3–18,1 s) já com ele inteiro, e ele abre os olhos. A cena tem agora 21,6 s.
- **Câmera (pedido do usuário):** enquanto ele chega na parede a câmera fica para trás (sem voltar), e a faixa fica na
  borda direita do quadro: o outro lado nunca aparece enquanto ele atravessa (a parte que passa some na borda). A
  câmera deriva devagar, nunca parada. Quando o corpo inteiro passou (~16,6 s), B entra do outro lado (0,2 s, só a
  tira da borda) e a câmera atravessa a faixa (16,6–19,4) e mostra o lado novo, já com ele lá; segue com ele até a
  faixa sair pela esquerda.
- **Câmera, versão final pedida:** (1) as salas + a faixa colada na borda direita, como se a câmera estivesse no meio
  da parede (o outro lado não aparece); (2) quando ele passa inteiro (16,6 s), a câmera anda rápido (0,8 s) e joga a
  faixa da borda direita para a esquerda, mostrando a sala nova; (3) a faixa na borda esquerda + a sala nova, e a
  câmera segue andando com ele (a faixa sai do quadro no fim).
- **Parede grossa (pedido do usuário):** 0,8 m, como se a câmera estivesse dentro dela. Desenhada de lado: o miolo
  (mais escuro) e as duas faces claras. Ele some ao entrar na face de A (dentro da parede não aparece); com ele todo
  dentro (16,6 s) a câmera joga a parede da borda direita para a esquerda (0,8 s) e ele sai pela face de B, já na sala
  nova; a câmera segue com ele. Cena com 21,8 s.
- **Parede escura e desfocada (pedido do usuário):** um escuro por cima (`faixa.escuro` 0,45) e desfoque horizontal
  (`faixa.desfoque` 0,12 da largura), desenhada por cima do Téo, como algo perto da câmera e fora de foco.


## Portal aplicado no episódio (06/12/2026, pedido do diretor: "gostei, aplica na cena")
- A cena 3 `contorno-azul` ficou só com o plano A (câmera de jogo), 5,0 s, cortando com ele ainda andando (o plano B
  antigo, de lado com `teoAtravessa`, saiu).
- Cena nova `portal` logo depois: cópia do `TestePortal` (`public/laboratorio/portal/storyboard.json`), 21,8 s.
  O teste do laboratório continua lá, separado.
- Tempos: contorno-azul 42,4–47,4; portal 47,4–69,2; vinheta 69,2–73,2. narr-4 continua em 43,0 s.
- Emenda: no Ep4 a primeira caminhada do portal começa em -0,6 s (deX -175), para ele já entrar andando no corte (no laboratório ele começava parado).

## A mão volta antes do portal (06/12/2026, pedido do diretor: "põe a cena da mão e depois a que ele atravessa, com sentido de continuação")
- `contorno-azul` voltou com o plano B (a mão entra na parede, susto), agora até 9,4 s: depois do susto ele puxa a mão
  (`neutro` 8,2) e olha para ela (`examinaObjeto` 8,75, olhar 0,6/-0,2). O fechar de olhos e a entrada saíram daqui.
- Câmera do plano B espelhada (x 140,85, yaw -90): a parede fica à direita dele, como no portal (antes invertia o lado no corte).
- `portal` agora começa no 9,05 s do teste (todos os tempos -9,05; câmera, suor e olhar interpolados no ponto de corte):
  ele já está parado na parede, olhando a mão; tenta de novo, fecha os olhos e atravessa. Dura 12,75 s.
- Tempos: contorno-azul 42,4–51,8; portal 51,8–64,55; vinheta 64,55–68,55.

## v2: volta ao mundo real (06/12/2026, roteiro v2 aprovado: "cria assim para vermos")
- `portal` cortado em 8,3 s: ele some na parede, fica o salão vazio com o sorriso; sem piscinas (`revelaB` só 0).
- Cenário novo `laboratorio` (`CenaLaboratorio`, tipo `CenaLaboratorioStoryboard`): serve para o laboratório (`lab`,
  `Laboratorio`) e para a sala do vidro (`sala`, `SalaVidro`). Peças novas: `Cientista`, poses `tchauzinho`,
  `seguraMarteloPesado`, `seguraMarteloAlto`, `marretada`, `seguraLapisNovo`, bocas `sorrisoAmarelo`/`sorrisao`,
  desenho `martelo` (traço cego), `MarteloReal`, `Bam`, `impacto` (congela + tremida), tokens `hq*`.
- Cenas `laboratorio` (10,6 s) e `vidro` (21,2 s). Narração nova narr-5/6/7 nos timestamps (provisórios).
- Vinheta: lápis 220.

## v3: a sala de experimentos (06/12/2026, pedido do diretor)
- "laboratorio" saiu; entram 5 planos `lab-saida`, `lab-controle`, `lab-encarada`, `lab-oi`, `lab-fuga` (60,1–76,5 s),
  todos `cenario: "laboratorio"` com `camara` (CamaraTeste) ou `controle` (SalaControle). Gerador:
  scratchpad `cenas-lab2.js`.
- `CenaLaboratorio`: `cientistas[].atrasDoVidro`, `perseguidores[].atrasDoVidro`, `teoAtrasDoVidro` (recortados pela janela,
  entre o fundo e o vidro). `Cientista.deCostas` novo.
- Narração: narr-5 64,6 s; narr-5b "Oi." 71,1 s; narr-6/7 +5,8 s. vidro 76,5–97,7; vinheta 97,7–101,7.

## Portal no mesmo mundo do contorno + câmera passando pela parede (06/12/2026, pedido do diretor)
Problema 1 ("parede 1.png" x "parede 2.png"): o portal vinha de um teste em outro lugar do mundo (outras salas, a
parede como faixa escura de perfil), então o fundo mudava no corte. Agora o portal CONTINUA o plano B do contorno-azul.
- `portal.salas` = cópia das `salas` do contorno (semente, blocos, padrão, luzes, marcas). O `sorriso` saiu: nesse lugar
  ele ficaria atrás da parede da seta (bloco 1) e o corredor é fechado. `nevoa.exata: true` (ver abaixo).
- Coordenadas do teste (P) para as do contorno (B): `x_B = 139,1 - (z_P - 6)`, `z_B = x_P - 90,6`, yaw P 0 = yaw B -90.
  As `piscinas` (não aparecem, `revelaB` 0) também foram convertidas.
- `trajeto` (139,1; 3) → (139,1; 12), o mesmo do contorno: em dx 2179 (fim da caminhada do contorno) ele está em z 8,55.
- `faixa`: `eixo: "z"` (novo; travessia ao longo de z), plano z 9,4, espessura 0,8 → face de A em z 9,0 (a face
  "frente" do bloco 2, com a fita), cruzamento em x 139,1; `desenhar: false` (novo: a parede de verdade já vem das salas).
  O recorte dele é a meia-tela do lado de A da reta da face projetada (como `teoAtravessa` em CenaSalas).
- `teoSomeEm: 6,4` (novo): depois disso ele já entrou inteiro e não é desenhado (a câmera pode virar para a parede).
- O Téo do portal = a história do Téo do contorno com os tempos -9,4 (poses, caminhada 0→2179, susto, expressões, olhar,
  `teoDeCostas` -9,4 a -3,4) + o que é do portal (tocaParede 0,65, olhos fechados 1,55, caminhada 2179→2552 de 2,55 a
  7,55). Assim o estado em t 0 é o do fim do contorno. `molaAcompanhamento: "pesada"` do portal ficou.
- Relógios continuados (novos, opcionais): `suor.relogioSegundos` 9,4 (mesma semente do contorno: as mesmas gotas no ar),
  `vhs.relogioSegundos` 9,4 (a faixa do VHS no mesmo lugar), `luzes.zumbido.relogioSegundos` 9,4 (as mesmas falhas).
- `camera` (Camera2D) = a do contorno, mesma semente `camera-contorno-ep4`: a deriva usa o tempo do episódio, então
  continua no corte. CenaPortal agora tem Camera2D (antes não tinha deriva nenhuma); o VHS fica fora dela.
- Conferido: 1553 (último do contorno) x 1554 (primeiro do portal): diferença do tamanho de um quadro de movimento
  dentro do próprio contorno (1552→1553).

Câmera do portal (`cameraChaves`, olho 1,05, pitch 0, centro 540/960):

| em | x | z | yaw | foco | o quê |
|---|---|---|---|---|---|
| 0 | 140,85 | 8,00 | -90 | 650 | = câmera do plano B do contorno |
| 2,55 | 140,83 | 8,02 | -90 | 652 | quase parada enquanto ele decide (começa a andar) |
| 6,6 | 140,58 | 8,28 | -90 | 664 | aproximação longa, para perto e um pouco para a parede, junto com ele (some em ~6,3) |
| 8,3 | 139,10 | 8,45 | 0 | 650 | virou para a parede, a 0,55 m da face, no meio do contorno: só parede amarela; corte |

O yaw fica exatamente -90 até 6,6 s; o giro (90°) é de 6,6 a 8,3 s e chega andando no corte. Som `silencio` passou de
7,6 para 6,4 s (quando ele some).

**Achado (SalasOliva, `nevoaPoligono`):** o degradê de escuro do chão e do teto tem o sinal do componente vertical
trocado. Com a câmera alinhada a um eixo e pitch 0 o quadro sai igual ao certo, mas fora disso o teto e o chão
clareiam: qualquer giro saindo de -90 fazia o teto PULAR de escuro para claro. Correção opcional `nevoa.exata` (só no
portal). Não liguei nas outras cenas porque muda planos aprovados (ex.: Ep3 `vagando` yaw 35/28 e Ep4 `setas` câmera
de jogo com pitch -10 ficam bem mais escuros com o cálculo certo). Decisão do diretor.

Problema 2 (corte seco portal → laboratório): a câmera passa pela parede.
- Fim do portal: a câmera vira e encosta na face amarela (acima).
- `lab-saida.camera`: `de` {x -33, y 1130, zoom 1,3} (a tela inteira dentro da parede monitorada, entre a borda esquerda
  dela em -460 e a faixa de listras da quina em 394) → `para` {x 700, y 1130, zoom 1,1} (o enquadramento de antes),
  `inicioSegundos` 0, `fimSegundos` 1,9, `curva: "desacelera"` (nova na Camera2D: já sai andando, como quem vem do
  corte, e chega devagar). A quina listrada entra pela direita logo no início e passa para a esquerda enquanto a mão e
  depois o corpo dele saem da parede; o movimento acaba em 1,9 s, antes de ele abrir os olhos (2,0). Deriva igual.
- Nenhuma duração mudou (portal 8,3 s, lab-saida 4,4 s). Não há palavra entre 47,7 e 64,6 s (cena sem fala), então
  os instantes são segundos da cena; o corte para o lab-controle continua 0,1 s antes de "O" (palavra 30).

- Ajuste (07/12/2026): no portal, a partir de 3,6 s, pose nova `atravessaParede` (os dois bracos esticados para a frente, sonambulo de olhos fechados): nenhum braco fica para fora quando o corpo ja entrou. `teoSomeEm` 6,4 -> 5,9 (sem a lasquinha de contorno na parede).

## Portal v2: a câmera passa a parede JUNTO com o Téo, de lado (07/12/2026, pedido do diretor)
"Ao invés da câmera dar um zoom na porta, ela só vai pro lado e muda o cenário junto com ele saindo do outro lado."
Saiu a virada/aproximação do fim do portal e a abertura "de dentro da parede" do lab-saida.
- **Como é agora:** a câmera das salas fica de lado (yaw -90, x 140,85, foco 650, olho 1,05: distância até ele
  constante, a escala não muda) e só anda em +z (truck). A reta da face (z 9, na profundidade dele) é a costura: do
  lado A as salas (com VHS), do lado B a cena **lab-saida** (papel e grafite limpo). Ele atravessa sem degrau nem
  duplicação: do lado A é o Téo das salas, do lado B o Téo do próprio lab-saida (recortado na face de saída, que é a
  mesma reta).
- **Tempos do portal:** 0–2,55 igual (1553/1554 continua o mesmo quadro). `ladoB.aparece` 3,4 s (0,6 s): a parede à
  direita da reta vira o laboratório quando as mãos dele chegam nela. Ele cruza de ~3,6 a ~7,2 s.
  `ladoB.cobreTudo` 7,4 s (0,5 s): com ele inteiro do outro lado, o que sobrava das salas dissolve na parede
  monitorada do laboratório (a quina listrada fica onde estava a costura). 7,9–8,3 só laboratório.
- **Chaves da câmera (portal):** 0 → z 8,00; 2,55 → z 8,02; 8,3 → z 9,55 (x 140,85, yaw -90, pitch 0, foco 650,
  olho 1,05 em todas). Chega andando no corte (0,266 m/s).
- **Câmera 2D do lab B dentro do portal:** calculada a cada quadro: zoom = escala do Téo (650/687 = 0,9461), a face
  da `paredeTeste` (440) na reta e o pé dele (y 1610) na altura do pé das salas; deriva 0 (a deriva é a do portal,
  por fora). O lab é desenhado no tempo dele (quadro − 249, negativo durante o portal) com `TempoDeslocado`.
- **lab-saida.camera:** `de` {655,91; 1197,8; 0,9461} (= o último quadro do portal), `para` {718,59; 1197,8; 0,9461},
  0 a 1,2 s, `curva: "desacelera"` (sai com a velocidade do truck do portal, 104 px/s, e para). Deriva = a do portal:
  semente `camera-contorno-ep4`, 3/0,9461 = 3,17 px (aqui dentro do zoom), 0,12°, 7 s. Sem mudança de zoom.
- **O Téo é um só:** a história dele está no relógio do portal (contorno −9,4 → portal → lab +8,3); o lab-saida usa a
  mesma com os tempos −8,3 e `x` = −1915,43 (= faceX + (3 − 9)·392,57; x no lab = dx + isso). Caminhada 2,55 → 9,2
  (lab 0,9), dx 2179 → 2525,43 (para em x 610 no lab, onde as cenas seguintes o pegam). Braços (`atravessaParede` 3,6)
  até lab 1,75 (`neutro`); olhos fechados até lab 2,0; olhar, susto 3,35, suor 3,45 e expressões do lab como antes.
  `teoSomeEm` saiu (ele não some mais). Suor com o mesmo relógio (semente do contorno, `relogioSegundos` 17,7 no lab).
- **Cientistas:** a virada inicial (`viradas` em 0, 0,01 s) passou para −20 s: já estão virados enquanto aparecem
  pelo lado B, nada muda no corte.
- Conferido: 1553/1554 (diferença de um quadro de movimento); 1802/1803 com a mesma diferença que 1801/1802.
- **Durações iguais:** portal 8,3 s, lab-saida 4,4 s. Nenhum timestamp muda.
- **Código:** `CenaPortal` (`ladoB`: a cena B desenhada dentro, VHS só do lado A), `storyboard.ts` (`ladoB`,
  `ladoBResolvido` anexado ao carregar), `CenaLaboratorio` (`soMundo`), `Camera2D` (`useTransformCamera2D`, para o
  recorte do VHS ficar na mesma câmera), `animacao/TempoDeslocado.tsx` (tempo atrasado, inclusive negativo; usa
  `Internals.SequenceContext` do Remotion: o `<Freeze>` prende o relógio em >= 0).
- **Acabamento (revisor, 07/12/2026):** a emenda do Téo na linha (fio de 1 px e tom diferente entre os lados) foi corrigida. Com o lado B aberto, o Téo das salas é desenhado de novo por cima do VHS, opaco até 3 px depois da linha e sumindo até 12 px num degradê sobre o Téo do lab. A cópia de baixo passa 1,5 px da linha. `ladoB.aparece` foi de 3,4 para 2,55 s (quando ele começa a andar): a mão está dentro da parede desde ~0,7 s, que é a continuação do susto do contorno, então não dava para abrir o lado B no instante exato em que ela cruza sem mudar o começo. Cortes 1553/1554 e 1802/1803 iguais.

- Desempenho (07/12/2026): a travessia do portal ficou mais leve. (1) A mascara da emenda do Teo tinha 12000x12000 px; agora e so a caixa dele. (2) O granulado do VHS deixou de ser um feTurbulence recalculado a cada quadro e passou a ser a textura `public/texturas/grao-vhs.png` (gerada uma vez com semente, sem emenda), deslocada por `random(quadro)`. (3) Com o lado B opaco, as salas so sao desenhadas do lado A (+4 px). Tempo por quadro sem GPU: contorno 923 -> 605 ms, travessia 1419 -> 934 ms; com GPU, travessia 88 -> 79 ms.

## Decisão (07/12/2026): avanço rápido nas setas
Pedido do diretor: o Téo andava ~30 s nas salas só seguindo setas. A parte de seguir as setas (6,8 a 26,8 s do conteúdo da cena `setas`) passou a 2x com efeito de fita VHS adiantando (`avancoRapido`). A cena caiu de 26,8 s para 16,8 s na tela; os tempos provisórios da narração a partir da narr-4 recuaram 10 s. O portal e o resto ficam iguais.
