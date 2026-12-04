# Storyboard, Episódio 1: "O pacote" (APROVADO)

> **Decisões do usuário na aprovação:** (1) o lápis encolhe AO VIVO no close da cena 5, em "menor";
> (2) mantém o inserto da mordida (REVISADO: por dentro é maçã de verdade, ver "Revisão da cena 5" no fim); (3) o vulto aparece
> SÓ no corte para a janela (não fica pequeno no fundo do plano A da cena 6); (4) tela preta final
> em `grafiteEscuro`; mantém o olhar para a câmera em "Esse é o Téo". Cena 4: a maçã é a VERMELHA
> do laboratório (brilho, folha verde); o vermelho é a cor viva da magia (`magico` = vermelho).

> Base: `roteiro-ep1.md` (versão 2) e `public/episodios/ep1/timestamps.json`
> (**PROVISÓRIO**, estimado do roteiro). Todos os instantes abaixo são referências
> a palavras (índice 0-based em `palavras`, sempre com `texto`); os segundos
> entre parênteses são o valor resolvido HOJE e vão mudar quando entrar o áudio real.
> Fim de cena = referência ABSOLUTA (`fim`); a cena seguinte começa onde a
> anterior termina.
>
> Convenções:
> - Câmera: `x`, `y` = ponto do palco (1080x1920) no centro do quadro; `zoom` 1 = palco inteiro.
>   Deriva padrão (salvo indicação): `amplitudePx 4, grausMax 0.2, cicloSegundos 6`.
> - Expressão = olhos / sobrancelhas / boca. Olhar = `{x, y}` de -1 a 1 (y positivo = para baixo).
> - Troca de expressão: `trocaSegundos 0.12` (cerca de 4 quadros), sempre antes da palavra.
> - Sementes fixas: Téo `"teo"`; perseguidor `"perseguidor-1"`; desenho da maçã `"maca-ep1"`;
>   câmera = id da cena.
> - Cores só por token: mundo em `papel`/`papelSombra`/`grafite*`; `magico` só no
>   instante da magia; `real*` só na maçã de verdade.
> - Terço inferior do quadro fica reservado para a legenda: nada importante ali.

---

## Cena 1: `rua` (A rua)

- **Início:** 0.00 s (início do episódio)
- **Fim:** `{ "palavra": 12, "texto": "existir", "borda": "fim", "depois": 0.2 }` (4.00 s)
- **Duração:** 4.00 s
- **Cenário (novo):** rua. Parede ao fundo (y 450 a 1480, poucas linhas de tijolo
  em `grafiteClaro`), calçada (1480 a 1700), meio-fio e um pedaço de rua embaixo.
  Objeto: **pacote** de papel pardo (`papelSombra`, contorno `grafite`) encostado
  na base da parede, x 820, base y 1495. Já está ali desde o primeiro quadro, para
  o olho do espectador ir até ele no "achou".
- **Título:** nenhum (removido a pedido do usuário; a cena abre sem nada na tela).
- **Téo** (`semente "teo"`, pés y 1600, escala 1.2, cabelo `CABELO_PADRAO`,
  idle de respiração/balanço do laboratório):

| # | Instante | Ação / pose | Expressão | Olhar |
|---|---|---|---|---|
| 1 | 0 (início) | anda da esquerda para a direita, x 180 → 560; poses `passoA`/`passoB` alternadas a cada 0.3 s + quiques (ciclo 0.3 s, 6 px) | aberto / neutras / fechada | `{0.6, 0.1}` (para onde anda) |
| 2 | `{3 "Téo", antes 0.3}` (0.56) | continua andando | (igual) | olha para a câmera `{0, 0}` (toque de humor: "esse sou eu") |
| 3 | `{4 "Hoje", antes 0.15}` (1.26) | continua andando | (igual) | volta para o caminho `{0.6, 0.1}` |
| 4 | `{6 "achou", antes 0.5}` (1.40) | para: pose `neutro` (antecipação 0.1, mola `pesada`); quiques terminam aqui | (igual) | (igual) |
| 5 | `{6 "achou", antes 0.35}` (1.55) | parado | aberto / **levantadas** / fechada | — |
| 6 | `{6 "achou", antes 0.3}` (1.60) | cabeça inclina para o chão (`cabecaSegue 0.5`) | — | chão, no pacote `{0.7, 0.85}` |

- **Câmera:** de `{x 520, y 1050, zoom 1.0}` para `{x 640, y 1220, zoom 1.18}`, a cena
  toda (aproximação lenta que termina puxando para o pacote). Sem cortes internos.
- **Lápis:** não aparece (está dentro do pacote).
- **Som (nota):** passos leves, ambiente de rua quase vazio.

---

## Cena 2: `pacote` (O pacote) — REVISADA

> Roteiro mudou: a narração termina em "O Téo estranhou." e o Téo NÃO sorri. Índices novos:
> 18 Dentro, 19 só, 21 lápis, 22 O, 23 Téo, 24 estranhou (há uma pausa da narração antes de
> "O Téo estranhou.", tempo para a reação). Índices das cenas 3 a 6 caíram 3 (já corrigidos abaixo).

- **Início:** 4.00 s · **Fim:** `{24 "estranhou", borda fim, depois 0.5}` (9.00 s) · entra com dissolver 0.3 s.
- **Cenário:** rua; pacote x 700, base y 1500. Abre em `{18 "Dentro", antes 0.5}` (0.4 s).

| # | Instante | Ação / pose | Expressão | Olhar |
|---|---|---|---|---|
| 1 | 0 | `agachado` junto ao pacote | aberto / levantadas / fechada | pacote |
| 2 | `{15 "jogado", antes 0.3}` | — | sobrancelhas **cetica** | (igual) |
| 3 | `{18 "Dentro", antes 0.05}` | recolhe as mãos (`agachadoOlha`), pacote aberto | — | — |
| 4 | `{21 "lápis", antes 0.2}` | (close) | aberto / levantadas | — |
| 5 | `{21 "lápis", borda fim, depois 0.1}` | corte p/ plano C; a mão vai até o lápis (`alcances`) | — | — |
| 6 | `{22 "O", antes 0.55}` | **pega** o lápis (sai do pacote exatamente como estava) | **semicerrado / cetica / tensa** | — |
| 7 | `{22 "O", antes 0.5}` | fica de pé examinando o lápis (`examinaObjeto`, cabeça inclinada) | — | **o lápis** `{0.55, -0.25}` (em −0.45) |
| 8 | `{22 "O", antes 0.3}` | — | — | **o pacote vazio** `{0.8, 0.85}` |
| 9 | `{22 "O", antes 0.08}` | — | olhos abrem (procurando, em −0.05) | **a rua**, um lado `{-0.95, 0}` |
| 10 | `{23 "Téo", antes 0.03}` | — | — | **a rua**, o outro lado `{0.95, -0.05}` |
| 11 | `{24 "estranhou", antes 0.1}` | **pico da dúvida**: `duvidaMax` (cabeça bem inclinada, corpo recua) | semicerrado / cetica / tensa | de volta ao lápis `{0.5, -0.25}` |

- **Câmera:** plano A `{650, 1310, 1.32}` → `{690, 1372, 1.55}`; plano B (close do lápis) em
  `{19 "só", antes 0.2}`, `{812, 1385, 4.0}` → `{814, 1380, 4.2}`; plano C em
  `{21 "lápis", borda fim, depois 0.1}`, `{600, 1190, 1.42}` → `{590, 1150, 1.55}`
  (Téo de pé + pacote vazio no quadro).
- **Lápis:** 220. **Sem susto** na cena (o de antes caía dentro do close). Nenhum sorriso.
- **Boca tensa** foi redesenhada (linha apertada, cantos para baixo): antes parecia boca aberta.

---

## Cena 3: `rabisco` (O rabisco)

- **Início:** 9.00 s
- **Fim:** `{ "palavra": 33, "texto": "E", "antes": 2.0 }` (17.00 s). Ancorado em "E"
  para que a pausa sem fala (12 a 19 s) acompanhe o áudio real.
- **Duração:** 8.00 s
- **Cenário:** quarto do Téo, igual ao laboratório `TesteMesa`: `Mesa` (tampoTrasY 1250,
  tampoFrenteY 1410, esquerda 40, direita 1040, recuoTras 40, chaoY 2400, bordaPx 14),
  `Folha` (cx 655, cy 1330, largura 330, profundidade 300, plano 0.42, giro -4).
  Novo: parede de fundo com uma **janela** (alto, à direita, por volta de x 830, y 560)
  mostrando a rua do outro lado, VAZIA nesta cena (planta a janela para a cena 6).
- **Desenho:** `Desenho` "maca", `semente "maca-ep1"`, x 650, y 1318, escala 0.6, plano 0.42,
  traço como no laboratório. `risco.inicio = {27 "rabiscou", antes 0.3}` (9.63),
  `duracao 7.0`, `pausaEntreTracos 0.2`: o último traço só fecha cerca de 0.2 s DEPOIS
  do corte para a cena 4 (ajustar a duração ao número de traços da maçã).
  `PontaLapis` acompanhando a ponta; `lapis.entradaSegundos 0.35`, `fora "fica"`.
  A vida (laranja, estalo) não acontece nesta cena.
- **Téo** (x 470, y 1700, escala 1.35, pose `sentadoMesa`, mão direita na pegada do lápis):

| # | Instante | Ação / pose | Expressão | Olhar |
|---|---|---|---|---|
| 1 | 0 (início) | `sentadoMesa`, lápis entra na mão | aberto / neutras / fechada | folha `{0.5, 0.75}` |
| 2 | `{27 "rabiscou", antes 0.5}` (9.43) | começa a riscar (9.63) | **semicerrado** / neutras / **sorriso** (concentrado) | segue a ponta do lápis (ver peças novas; sem isso, chaves a cada ~1 s em volta de `{0.5, 0.75}`) |
| 3 | `{30 "Só", antes 0.3}` (10.93) | risca | semicerrado / **cetica** / sorriso ("só pra testar") | (segue a ponta) |
| 4 | `{32 "testar", borda fim, depois 0.4}` (12.40) | risca em silêncio até o fim | semicerrado / neutras / sorriso | (segue a ponta) |

- **Câmera:** de `{560, 1150, 1.12}` para `{650, 1300, 1.7}`, a cena toda (aproximação
  longa sobre o desenho; no fim o quadro está fechado na folha). Deriva
  `amplitudePx 3, grausMax 0.15, cicloSegundos 7`. Sem cortes internos.
- **Lápis:** comprimento **220** (antes do uso).
- **Som (nota):** lápis riscando acompanha cada traço (9.63 até o fim), pausas
  entre traços em silêncio.

---

## Cena 4: `maca-real` (A maçã vira real)

- **Início:** 17.00 s
- **Fim:** `{ "palavra": 38, "texto": "Por", "antes": 0.6 }` (22.00 s)
- **Duração:** 5.00 s
- **Cenário:** o mesmo quarto (Mesa, Folha, janela vazia). Corte para um plano MAIS
  ABERTO que o fim da cena 3, para caber o Téo reagindo.
- **Desenho:** a mesma configuração da cena 3 (mesma referência de `risco.inicio`, que
  aqui resolve para um valor negativo: o desenho continua de onde estava e o último
  traço fecha logo após o corte).
  - `vida.em = {33 "E", antes 1.55}` (17.45): laranja entra (`entradaCorSegundos 0.2`),
    linha ferve, estalo (valores do laboratório).
  - `someEm = {33 "E", antes 0.75}` (18.25).
- **Maçã real:** `MacaReal`, `real.em = {33 "E", antes 0.75}` (18.25), `saltoSegundos 0.6`,
  `alturaPx 90`, `levantar 0.45`, `esticar 0.12`, pouso do laboratório. Pousa em 18.85,
  antes de "E".
- **Téo** (mesma posição, `sentadoMesa`):

| # | Instante | Ação / pose | Expressão | Olhar |
|---|---|---|---|---|
| 1 | 0 (início) | `sentadoMesa`, lápis ainda na mão | semicerrado / neutras / sorriso | folha `{0.5, 0.75}` |
| 2 | `{33 "E", antes 1.65}` (17.35) | — | **arregalado / levantadas / aberta** | (igual) |
| 3 | `{33 "E", antes 1.4}` (17.60) | pulo na cadeira: `sustos` intensidade 1.0 (esticar/achatar, cabelo balança) | — | — |
| 4 | `{33 "E", antes 0.8}` (18.20) | — | — | acompanha o salto `{0.4, 0.2}` |
| 5 | `{33 "E", antes 0.1}` (18.90) | — | — | maçã pousada `{0.45, 0.45}` |
| 6 | `{37 "real", antes 0.4}` (19.85) | — | aberto / levantadas / fechada (pasmo) | (igual) |
| 7 | `{38 "Por", antes 1.4}` (21.20) | — | aberto / levantadas / **sorriso** (começa a gostar) | (igual) |

- **Câmera:** de `{600, 1210, 1.3}` para `{625, 1235, 1.45}`, a cena toda. Sem cortes internos.
- **Lápis:** comprimento **220** (o encolhimento só é mostrado na cena 5, ver dúvida 1).
- **Som (nota):** estalo curto e agudo em 17.60; silêncio; "toc" suave da maçã na mesa em 18.85.

---

## Cena 5: `mordida` (A mordida)

- **Início:** 22.00 s
- **Fim:** `{ "palavra": 60, "texto": "O", "antes": 0.3 }` (31.00 s)
- **Duração:** 9.00 s
- **Cenário:** o mesmo quarto. A folha agora está vazia (o desenho virou a maçã).
  O lápis está deitado na mesa, à direita da folha (por volta de x 880, y 1360).
- **Maçã:** passa a seguir a mão direita do Téo a partir de `{38 "Por", antes 0.5}` (22.10);
  ganha a **mordida** em `{41 "Por", antes 0.2}` (24.05): buraco com borda
  `realVermelhoEscuro` e interior liso em `papel` (sem miolo, sem sementes, sem contorno).
- **Téo:**

| # | Instante | Ação / pose | Expressão | Olhar |
|---|---|---|---|---|
| 1 | 0 (início) | `sentadoMesa` | aberto / levantadas / sorriso | maçã na mesa `{0.45, 0.45}` |
| 2 | `{38 "Por", antes 0.5}` (22.10) | pega a maçã e leva à altura do rosto: pose `segurarMaca` (nova), antecipação 0.1 | — | sobe com a maçã `{0.3, 0.0}` |
| 3 | `{40 "perfeita", antes 0.3}` (23.08) | cheira (maçã perto do nariz) | **fechado** / levantadas / sorriso | — |
| 4 | `{41 "Por", antes 0.45}` (23.80) | — | feliz / levantadas / **aberta** | — |
| 5 | `{41 "Por", antes 0.4}` (23.85) | morde: pose `morderMaca` (nova) | — | — |
| 6 | `{41 "Por", antes 0.2}` (24.05) | mordida (maçã ganha o buraco); mastiga | feliz / levantadas / sorriso | — |
| 7 | `{42 "dentro", antes 0.35}` (24.19) | afasta a maçã para olhar: volta a `segurarMaca` | — | no buraco `{0.3, 0.1}` |
| 8 | `{42 "dentro", antes 0.2}` (24.34) | para de mastigar | aberto / **preocupadas** / fechada | (igual) |
| 9 | `{44 "papel", antes 0.3}` (25.07) | (durante o inserto) | aberto / preocupadas / **tensa** | (igual) |
| 10 | `{46 "lápis", antes 0.3}` (25.97) | cabeça vira para o lápis na mesa (`cabecaSegue 0.4`) | — | lápis `{0.8, 0.7}` |
| 11 | `{52 "traço", antes 0.4}` (27.39) | — | **semicerrado** / neutras / fechada (entendendo) | (igual) |

- **Câmera (4 planos, cortes internos):**
  - Plano A, 0 até `{42 "dentro", borda fim}` (24.95): de `{590, 1130, 1.4}` para `{575, 1100, 1.5}`.
  - Plano B, **inserto da maçã mordida**, 24.95 até `{44 "papel", borda fim, depois 0.15}` (25.88):
    close no buraco (centro = posição da maçã na pose `segurarMaca`, aprox. `{610, 1020}`),
    zoom 3.0 para 3.2, deriva `amplitudePx 2`.
  - Plano C, 25.88 até `{54 "E", antes 0.15}` (28.59): de `{590, 1130, 1.5}` para `{585, 1120, 1.56}`.
  - Plano D, **close no lápis** na mesa, 28.59 até o fim: de `{880, 1360, 3.0}` para `{885, 1352, 3.25}`.
- **Lápis:** **220** nos planos A a C; no plano D encolhe para **185** em
  `{59 "menor", antes 0.35}` (29.89), em 0.25 s com um pequeno achatamento,
  terminando antes de "menor" (proposta; ver dúvida 1).
- **Som (nota):** "snif" curto em 23.08; mordida crocante em 24.05; mastigar baixinho
  até 24.3; silêncio no inserto; "tic" seco de madeira no encolher (29.89).

---

## Cena 6: `vulto` (O vulto)

- **Início:** 31.00 s
- **Fim:** `{ "palavra": 74, "texto": "lápis", "borda": "fim", "depois": 0.4 }` (36.00 s)
- **Duração:** 5.00 s
- **Cenário:** o mesmo quarto; a **janela** do fundo agora mostra, do outro lado da
  rua, o **perseguidor** parado (recortado pela moldura). Ele já está lá desde o
  primeiro quadro, minúsculo no fundo do plano A (quem reparar, vê antes do Téo).
- **Téo:**

| # | Instante | Ação / pose | Expressão | Olhar |
|---|---|---|---|---|
| 1 | 0 (início) | `segurarMaca`, maçã mordida na mão; rindo: quiques de 0.1 s da cena até `{64 "não"}` (32.18), ciclo 0.26 s, 5 px | feliz / levantadas / **aberta** | maçã `{0.3, 0.1}` |
| 2 | `{64 "não", antes 0.3}` (31.88) | para de rir, satisfeito | feliz / levantadas / sorriso | (igual) — de costas para a janela, não vê nada |

- **Perseguidor** (`semente "perseguidor-1"`, Boneco com figurino sobretudo + chapéu,
  `rosto: null`, `cabelo: null`, idle com amplitudes 0, sem quiques, sem sustos; escala
  aprox. 0.5, de pé na calçada do outro lado, dentro da janela):

| # | Instante | Ação |
|---|---|---|
| 1 | 0 (início) | pose `neutro`, imóvel, de frente para a janela |
| 2 | `{72 "olho", antes 0.35}` (34.24) | vira a cabeça (0.25 s, termina antes de "olho"); sem rosto, a virada se lê pela aba do chapéu e pela gola |

- **Câmera (3 planos, cortes internos):**
  - Plano A, Téo, 0 até `{68 "alguém", antes 0.25}` (32.90): de `{600, 1200, 1.35}` para `{610, 1190, 1.42}`.
  - Plano B, janela, 32.90 até `{74 "lápis"}` (35.27): de `{830, 560, 2.4}` para `{835, 575, 2.7}`
    (aproximação lenta na janela).
  - Plano C, **corte para preto**, 35.27 até o fim: tela cheia escura (a palavra "lápis"
    é ouvida no preto). Câmera irrelevante.
- **Lápis:** **185**, deitado na mesa no plano A.
- **Som (nota):** risada curta e abafada do Téo no início; ambiente cai no plano B;
  estalo seco da **ponta do lápis quebrando** no último quadro (35.97).

---

## Tabela-resumo

| Cena | Início | Fim | Cenário | Ideia |
|---|---|---|---|---|
| `rua` | 0.00 | 4.00 (`existir` fim +0.2) | rua: parede, calçada, pacote | Téo anda, olha para a câmera e nota o pacote |
| `pacote` | 4.00 | 9.00 (`estranhou` fim +0.5) | rua + pacote; close no lápis | desconfia, abre, acha só um lápis, estranha (procura quem deixou) |
| `rabisco` | 9.00 | 17.00 (`E` -2.0) | quarto: mesa, folha, janela vazia | rabisca a maçã, concentrado, em silêncio |
| `maca-real` | 17.00 | 22.00 (`Por` -0.6) | quarto | magia: laranja, estalo, a maçã salta real; Téo pula |
| `mordida` | 22.00 | 31.00 (`O` -0.3) | quarto; inserto da maçã; close no lápis | por fora perfeita, por dentro papel; o lápis encolhe |
| `vulto` | 31.00 | 36.00 (`lápis` fim +0.4) | quarto + janela com o perseguidor; preto | Téo ri, alguém observa e vira a cabeça; preto |

Continuidade do lápis: 220 (cenas 2, 3, 4 e 5 até o plano C) → 185 (cena 5 plano D em diante, e cena 6).

---

## Poses/peças novas necessárias

**Storyboard / câmera**
1. Tipos de cena novos em `src/storyboard.ts` (união `CenaStoryboard`): rua e quarto/mesa
   (hoje só existe `"papel"`).
2. Cortes internos: lista de planos na câmera (`{em, de, para}` por plano), já que
   `CameraStoryboard` só tem um `de`/`para` por cena. Alternativa: quebrar cada plano
   em sub-cena, mas isso reinicia as molas do Téo no corte.
3. Confirmar que `Desenho` aceita `risco.inicio` negativo (desenho continua da cena 3 na 4).

**Poses** (`src/components/boneco/poses.ts`)
4. `passoA` e `passoB` (ciclo de andar) + deslocamento horizontal do boneco no tempo
   (campo novo, ex. trajeto `x` de/para com início e fim), cena 1.
5. `agachado` (abaixado, braços para a frente, mãos no pacote), cena 2.
6. `segurarMaca` (mão direita com a maçã à altura do rosto), cenas 5 e 6.
7. `morderMaca` (maçã encostada na boca, cabeça um pouco à frente), cena 5.

**Objetos e cenários**
8. Cenário Rua: parede, calçada, meio-fio (grafite, poucos traços).
9. Pacote: papel pardo em `papelSombra` (não há token "pardo"; o mundo comum fica em
   papel/grafite), abas que abrem com rasgo num instante do storyboard, lápis dentro.
10. Lápis preso à mão do Boneco (o inverso do IK do laboratório: o lápis segue a mão), cena 2.
11. Lápis solto deitado na mesa (`PontaLapis` no plano da mesa) + encolher animado
    (comprimento de/para num instante, com achatamento), cena 5.
12. `MacaReal`: seguir a mão do Téo + estado "mordida" (borda `realVermelhoEscuro`,
    interior `papel`).
13. Quarto: parede de fundo com janela (moldura grafite, rua do outro lado), com recorte
    (clipPath) para o vulto.
14. Perseguidor: figurino sobretudo + chapéu sobre o mesmo Boneco (`rosto: null`) e
    "virar a cabeça" sem rosto (aba do chapéu e gola trocam de lado).
15. Título "O Lápis · Ep. 1" com fade, cena 1.
16. Corte para preto (tela cheia), cena 6.
17. Opcional: olhar que segue um alvo (a ponta do lápis), cena 3. Sem isso, chaves de olhar à mão.
18. Efeitos sonoros: não há sistema de SFX no projeto; os sons acima são só notas.

---

## Dúvidas abertas

1. **Encolher do lápis:** mostrar ao vivo no close da cena 5, exatamente em "menor"
   (220 → 185, proposta), ou o lápis já aparece menor no corte, sem animação
   (o encolhimento teria acontecido fora de quadro durante a magia)?
2. **Inserto da maçã mordida** (close de ~0.9 s no buraco branco, em "dentro... papel"):
   aprova o corte, ou prefere só uma aproximação de câmera no Téo segurando a maçã?
3. **Vulto na janela do quarto:** proposta é a janela ficar no fundo do quarto desde a
   cena 3 (vazia) e o perseguidor já estar lá, pequeno, no plano do Téo rindo na cena 6.
   Aprova, ou prefere que ele só apareça no corte para a janela?
4. **Corte para preto:** usar `grafiteEscuro` em tela cheia ou criar um token `preto`
   novo em `paleta.ts`?

---

## Ajustes na implementação (cenas 1 e 2)

Valores de verdade estão em `storyboard.json`; aqui só o que mudou em relação ao rascunho.

- **Cena 1:** o Téo anda de x 250 a x 520 (caminhada com pés plantados) e, a partir de
  `{12 "existir", antes 0.15}`, já começa a se agachar no mesmo lugar onde a cena 2 começa
  (pedido do usuário: transição mais suave). Câmera termina em `{650, 1310, 1.32}`.
- **Cena 2:** entra com `transicao: dissolver 0.3 s` e começa no MESMO enquadramento em que a
  cena 1 termina. As duas cenas usam a mesma semente de deriva de câmera (`camera-rua-ep1`), que
  agora corre no tempo do episódio (continua através do corte).
- **Pacote:** x 700, base y 1500 (era 820/1495). Lápis dentro com escala 0.6, ângulo 82.
- **Close do lápis (plano B):** `{812, 1385}`, zoom 4.0 → 4.2. Depois da abertura o Téo recolhe as
  mãos (pose `agachadoOlha`) para não cobrir o close.
- **Pegar o lápis:** a mão direita vai até o lápis no pacote (`alcances`, a partir de `"O"` −0.1),
  pega exatamente como ele estava (mesmo ângulo) e o alinha na mão enquanto se levanta
  (pose `ergueObjeto`, nova).
- **Cor viva:** `magico` agora é vermelho (decisão do usuário); onde o rascunho diz "laranja",
  leia vermelho.

---

## Ajustes na implementação (cenas 2 a 6) — tempos com +2 s

Fonte da verdade: `storyboard.json`, gerado por `scripts/gera-storyboard-ep1.js` (rodar de novo
quando o `timestamps.json` real chegar; tudo é ancorado em palavras).

- **Cena 2** ganhou ~2 s SEM fala depois de "estranhou" (fim = `estranhou` fim +2.5): examina o lápis
  de perto girando-o na mão (`examinaPerto`, `lapisNaMao.giros`), olha o pacote vazio, a rua de um
  lado e do outro, coça a cabeça (`cocaCabecaA/B`) e termina em `duvidaMax`. Nenhum sorriso.
  As palavras depois de "estranhou" começam 2 s mais tarde: os tempos abaixo de cenas 3 a 6 somam +2 s
  aos da tabela acima (cena 3: 11–19 s; cena 4: 19–24 s; cena 5: 24–33 s; cena 6: 33–38 s).
- **Cenário `quarto`** (`CenaQuarto`): parede, `Janela` (x 830, y 560, 300×400, rua lá fora),
  mesa e folha do laboratório. Camadas: corpo do Téo → mesa → folha → desenho → lápis → maçã → braços.
- **Cena 3:** a duração do risco é calculada pelo gerador: começa em `rabiscou` −0.3 e o último
  traço fecha em `E` −1.75 (logo depois do corte para a cena 4).
- **Cena 4:** mesma config do desenho; magia vermelha em `E` −1.55, maçã real sai do papel em `E` −0.75.
- **Cena 5:** a mão pega a maçã por baixo (`alcances` para o pé da maçã); a maçã passa para a mão
  (`maca.naMao`, desenhada pela cena via `Boneco.objetoNaMaoD`). Para morder, um segundo alcance leva a
  maçã até a boca. Mordida em `{41 "Por", antes 0.2}`: três cortes na borda esquerda, polpa em
  `branco` liso com linha de casca `realVermelhoEscuro` (`MacaForma`). Inserto centrado na maçã.
  Lápis deitado na mesa (`LapisMesa`, ponta em x 1000, y 1385), encolhe 220 → 185 em "menor" −0.35.
- **Cena 6:** o vulto (`Perseguidor`: sobretudo, chapéu, sem rosto) só aparece no corte para a
  janela (`desde` = `alguém` −0.25) e vira a cabeça em `olho` −0.35. Tela `grafiteEscuro` a partir de
  "lápis" (74).
- **Paleta:** novo `MASCARA` em `paleta.ts` (branco/preto puros só para a máscara SVG da mordida).

---

## Revisão da cena 5 (`mordida`): a maçã é real por dentro

> Roteiro atualizado: a maçã é 100% real, também por dentro. Narração nova da cena:
> "Real. Doce. Crocante. Mas tudo tem um preço. O lápis ficou um pouco menor." (14 palavras
> no lugar de 22). Índices: 38 Real, 39 Doce, 40 Crocante, 41 Mas, 45 preço, 46 O, 47 lápis,
> 51 menor; a cena 6 desceu 8 índices (52 O, 56 não, 60 alguém, 61 também, 64 olho, 66 lápis),
> tempos da cena 6 iguais. `timestamps.json` provisório refeito; fim da cena 4 agora é
> `{37 "real", borda fim, depois 1.4}` (24.00 s, igual a antes).

- **Mordida** (`MacaForma`): sem buraco transparente. Dentro do contorno da maçã: linha de casca
  `realVermelhoEscuro` nos dentes, sombra de profundidade `realPolpaSombra`, polpa `realPolpa`
  (creme mais amarelado que o papel), miolo `realMiolo` e duas sementes `realSemente`.
- **Atuação** (sem fala até "Real", 24.00 a 26.95): pega (`Real` −2.85), cheira (−1.87), abre a boca
  (−1.15), morde (−0.9) e afasta a maçã (−0.76) mastigando com olhos **arregalados** (boca
  alterna `mastiga`/`fechada` a cada 0.17 s, boca nova `mastiga`).
- **Planos:** A Téo (0 a `Real` −0.1) · B inserto da mordida com polpa, miolo e sementes
  (até `Real` fim +0.25) · C Téo com **sorriso de prazer** antes de "Doce" (olhos `feliz`,
  mastigando com `sorriso`), olhos fechados em "Crocante"; logo depois abre os olhos e olha para
  cima, sorrindo, e o **balão de pensamento** (casa, estrela, foguete, pipa) aparece em
  `Crocante` fim −0.1 e fica até o corte para o lápis (ironia com "Mas tudo tem um preço") · D close do lápis (`O` −0.15), encolhe 220 → 185 ao vivo em `menor` −0.35 ·
  E de volta ao Téo (`menor` fim +0.1), já **preocupado** (preocupadas/tensa, olhando o lápis; a troca acontece em `menor` fim −0.2, fora de quadro, durante o close) até o fim (33.00).
- **Saiu:** a reação de "é papel". O olhar volta para o lápis no corte do plano E, já preocupado.

---

## "?" de dúvida (cenas 1 e 2)

Componente reutilizável `Interrogacao` (`src/components/balao/Interrogacao.tsx`), lista
`interrogacoes` na cena de rua. Traço do mundo (`LinhaLapis` em `grafiteEscuro`, parado, sem
fervura, sem cor viva). Surge com mola com overshoot (`damping 8, stiffness 220, mass 0.6`) e
estalo de esticar/achatar com pivô na base; balança amortecido (9°, 1.6 Hz); fica 1.0 s e some
encolhendo em 0.18 s. Inclinação de repouso 8°.

| Cena | Gatilho (`em`) | Onde (base, palco) | Escala |
|---|---|---|---|
| `rua` | `{6 "achou", antes 0.3}` (1.60 s), junto com o olhar para a caixa | x 650, y 800, à direita do cabelo | 0.9 |
| `pacote` | `{24 "estranhou", borda fim, depois 0.95}` (9.45 s), quando olha o pacote vazio e procura na rua | x 640, y 800 | 0.75 |

**Som reservado:** `sons: [{ em, nome: "plim" }]` nas duas cenas, no mesmo instante do "?". O
projeto ainda não tem sistema de efeitos sonoros: o campo `sons` (em `CenaBase`) só reserva o
instante, amarrado à palavra, para a mixagem.

---

## Revisão do começo (versão ~49 s): cena 1 longa e narração nova das cenas 1 e 2

> Roteiro atualizado: "Esse é o Téo." / "Numa manhã qualquer, enquanto andava pela rua, ele avistou
> um pacote jogado na calçada." / "Curioso, resolveu abrir. Dentro, só um lápis. O Téo estranhou."
> `timestamps.json` provisório refeito. Índices novos: 0 Esse, 3 Téo, 4 Numa, 5 manhã, 6 qualquer,
> 7 enquanto, 8 andava, 10 rua, 12 avistou, 14 pacote, 17 calçada, 18 Curioso, 19 resolveu, 20 abrir,
> 21 Dentro … 27 estranhou. Da cena 2 em diante os índices subiram **+3** e os tempos das cenas 3 a 6
> subiram **+11 s** (cena 3 em 22.0 s; fim do episódio em ~49.0 s). Os tempos citados nas seções
> anteriores deste arquivo são os antigos.

### Cena 1: `rua` (0.00 a 13.00, fim = `{17 "calçada", borda fim, depois 2.6}`)

- **Rua** alongada para a esquerda (`esquerda −1440`, múltiplo de `juntaPx`, para as juntas da cena 2
  não mudarem; `centroPerspectivaX 550`, `inclinacaoMaxPx 60`) e mais grupos de tijolos.
- **Caminhada:** o Téo já entra andando (x −560, `inicio −0.6`), sem pressa (passo 40, braços 20°),
  até parar em `{14 "pacote", antes 0.35}` (x 380). Depois de "calçada" se aproxima (x 520) e
  agacha em `calçada` fim +1.75, como no começo da cena 2.
- **Câmera:** acompanha o Téo em velocidade constante (`curva: "linear"`, campo novo de `Camera2D`)
  de `{−480, 1150, 1.1}` a `{440, 1150, 1.1}` até ele parar; daí desacelera e fecha no pacote até
  `{650, 1310, 1.32}` (mesmo enquadramento do início da cena 2).

| Instante | Acontecimento na rua | Téo |
|---|---|---|
| `Téo` fim +0.05 a +1.15 (~1.9 a 3.0 s) | a cena abre só com o Téo andando; depois de "Esse é o Téo" o **carro** passa rápido no asfalto, da direita para a esquerda (sentido contrário ao Téo), em escala com ele (~4.3 m, `escala 4`), inteiro no asfalto (chão em y 1964): o teto chega à cintura do Téo e o carro passa na frente das pernas dele (pedido do usuário). O gato entra por trás do carro e aparece quando ele sai. Som reservado `"carro"` | — |
| `{3 "Téo", antes 0.3}` | — | olha para a câmera ("Esse é o Téo") |
| `Téo` fim +0.3 | — | volta a olhar o caminho; começa a **assobiar** (boca nova `assobio`) |
| `Téo` fim +0.55 a +3.55 | **gato** cruza a calçada na frente dele, da direita para a esquerda | segue o gato com o olhar, sorri |
| `{5 "manhã", antes 0.1}` | **passarinho** pousado no **poste** sai voando para cima e para a direita | sobrancelhas sobem, olha para cima e acompanha o voo |
| `qualquer` fim +0.15 | — | volta a olhar à frente e a assobiar |
| ~4 a 8.5 s (cruza atrás dele em ~6.3 s) | **pedestre**: silhueta chapada em `grafiteClaro` (coque, casaco, sacola `grafite`, sem rosto), na **altura do Téo** (escala 2.65), na mesma calçada (pés em y 1590, camada atrás do Téo), andando no sentido contrário | — |
| `{7 "enquanto"}` a +2.0 | **folha** seca cai balançando e pousa atrás dele | — |
| `{14 "pacote", antes 0.6 / 0.35}` | — | para de assobiar, para de andar, sobrancelhas sobem, olha o pacote |
| `{14 "pacote", antes 0.3}` | — | **"?"** (x 510, y 800, escala 0.9) + som reservado **"plim"** |

- **Componentes novos:** `cenarios/Poste.tsx` (perto da parede, atrás do Téo: nunca cobre o rosto;
  topo em y 400, cerca de 1.5x a altura do Téo), `cenarios/FolhaVento.tsx`, `personagens/Gato.tsx`
  (escala 1.2, proporcional ao Téo), `personagens/Passaro.tsx` (tamanho de pardal, voa para a
  direita, quase na horizontal, em 2 s), `personagens/Pedestre.tsx`, `cenarios/Carro.tsx`; listas opcionais
  `postes`, `passaros`, `gatos`, `pedestres`, `folhasVento`, `carros`. Tudo em grafite, chapado, parado (sem fervura), sem cor viva.
  O poste fica em x 120, fora de todos os enquadramentos da cena 2.

### Cena 2: `pacote` (13.00 a 22.00)

- Começa agachado junto ao pacote; ~1.6 s sem fala, depois "Curioso, resolveu abrir." O resto da
  atuação é a mesma de antes, só com os índices novos (ceticismo agora em `{19 "resolveu", antes 0.3}`,
  no lugar de "jogado").

## Cena 7: `vinheta` (4.0 s, sem fala, opcional)

Entra em corte seco depois do preto da cena 6. Instantes em segundos da cena (não há palavra).
Estilo da referência `public/referencias/vinheta-anedotas.png`. Câmera no quadro inteiro (zoom 1), só com a deriva leve de 3 px.
O título é o **nome do canal**, "anedotas" (`src/estilo/canal.ts`), numa linha só, 960 px de largura,
linha de base em y 960; nada escrito embaixo. Fonte `FONTE_VINHETA` (padrão Baloo 2 ExtraBold, de
`src/estilo/fontes.ts`); letras cheias em `grafiteEscuro`, inclinação de até ±4° e deslocamento de até
±7 px por letra (semente fixa). O Téo fica em plano médio embaixo (pés fora do quadro).

| s | acontece | som reservado |
|---|---|---|
| 0.0 a 0.25 | o lápis (comprimento 185, o do fim do episódio) entra pela direita | |
| 0.25 a 1.61 | as letras nascem uma a cada 0.17 s, com mola e estalo; a ponta do lápis passa por baixo | `lapis-riscando` |
| 1.6 a 2.4 | o Téo entra andando pela direita e para embaixo do título | |
| 1.61 a 1.85 | o lápis sobe em arco e vai à ponta direita do sublinhado | |
| 1.7 a 1.84 | três tracinhos grossos surgem com pop, em sequência, em cima do título | `pop` |
| 1.85 a 2.25 | sublinhado em arco (meio mais alto), mais grosso no meio, da direita para a esquerda | `lapis-riscando`, `clique` em 2.25 |
| 2.25 a 2.5 | o lápis sai pela esquerda | |
| 2.4 | o Téo aponta para o título (braço chega direto, mola rápida), olhando para ele | |
| 2.85 a 3.45 | olha para a câmera e dá uma piscadela (olho direito da tela) | |

Liga/desliga no gerador: `VINHETA_LIGADA` (cena inteira; desligada não entra no tempo do episódio)
e `TEO_NA_VINHETA`. No Studio: `laboratorio/TesteVinheta` (parâmetro `comTeo`) e
`laboratorio/ComparaFontesVinheta` (as três fontes, uma embaixo da outra, com a mesma animação).
Componentes: `src/components/vinheta/Vinheta.tsx`, `src/estilo/fontes.ts`, `src/estilo/canal.ts`,
`src/cenas/CenaVinheta.tsx`, pose `apontaCima`, piscadela de um olho (`rosto.piscadelas` no Boneco).
O render precisa de internet para baixar a fonte do Google Fonts.
