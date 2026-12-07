> **Para entender como o episódio está AGORA, leia `resumo-ep3.md`** (este arquivo é o histórico: o começo é o
> rascunho original e as decisões vêm em ordem no fim; várias foram substituídas depois).

# Storyboard, Episódio 3: "A porta" (RASCUNHO para aprovação)

> **TEMPOS PROVISÓRIOS.** Ainda não existe narração: `public/episodios/ep3/timestamps.json` é **estimado** a partir
> do roteiro. Todo instante ligado à fala está no `storyboard.json` como referência a palavra (índice 0-based, sempre
> com `texto`), então muda sozinho quando o áudio real chegar. Os segundos entre parênteses abaixo são os valores
> resolvidos HOJE (absolutos no episódio). **Exceção:** as durações dos riscos (`risco.duracao` da porta = 7,4 s e da
> maçaneta = 0,55 s) são números no tipo e foram calculadas a partir dos tempos provisórios; recalcular com o áudio real.
>
> Base: `roteiro-ep3.md`, tipos de `src/storyboard.ts`, `Boneco`, `Perseguidor`, `Beco`, `Desenho`, e o
> `storyboard.json` do ep2 (beco, Téo, perseguidores, traço e vinheta copiados dele).
>
> Convenções (iguais ao ep2): câmera `{x, y, zoom}` = ponto do palco no centro do quadro (zoom 1 = palco inteiro);
> expressão = olhos / sobrancelhas / boca; olhar `{x, y}` de -1 a 1 (y positivo = para baixo); perseguidores com atrasos
> **0 / 0,05 / 0,09 s** (perseguidor-1 / -2 / -3). Sementes: Téo `"teo"`, perseguidores `"perseguidor-1..3"`, beco
> `"beco-ep2"` (o mesmo beco), porta `"porta-ep3"`, desenho da porta `"porta-desenho-ep3"`, maçaneta `"macaneta-ep3"`,
> ponta quebrando `"ponta-quebra-ep3"`, "!" `"exclamacao-ep3"`, rascunho `"rascunho-ep3"`, apagador `"apagador-ep3"`,
> migalhas `"migalhas-ep3"`, suor `"suor-teo-<cena>-ep3"`, câmeras `"camera-beco-ep3"`, `"camera-rascunho-ep3"`,
> `"camera-vinheta"`.

## Tabela-resumo (ANTIGA, do plano do rascunho; a atual está em `resumo-ep3.md`)

| # | Cena (`id`) | Início | Fim | Duração | Cenário | Ideia |
|---|---|---|---|---|---|---|
| 1 | `beco` | 0,00 | 8,00 (`Faltava` −0,6) | 8,00 | beco | encurralado: parede, lápis, eles; os três esticam o braço |
| 2 | `ideia` | 8,00 | 14,00 (`Uma` −2,0) | 6,00 | beco | "!" de grafite: a ideia; ele se vira para a parede |
| 3 | `porta` | 14,00 | 28,94 (`levava` fim +0,3) | 14,94 | beco | risca a porta (140 → 40), vira real sem maçaneta, maçaneta (40 → 25, a ponta quebra), entra |
| 4 | `outro-lado` | 28,94 | 41,80 (`E` −1,2) | 12,86 | rascunho (novo) | vazio branco de linhas de rascunho; a porta some; ele toca uma linha inacabada |
| 5 | `apagador` | 41,80 | 48,20 (`linha` fim +1,0) | 6,40 | rascunho (novo) | a faixa branca apaga tudo vindo na direção dele; preto |
| 6 | `vinheta` | 48,20 | 52,20 | 4,00 | vinheta | "anedotas", lápis com 25 |

Total: **48,2 s + 4 s de vinheta** (o roteiro pedia ~50 s; cena 4 e 5 podem ganhar respiro quando houver áudio).

**Continuidade do lápis:** 140 (cenas 1 e 2, e cena 3 até o close) → **140 → 40 ao vivo** dentro do close dos painéis
(19,42 a 21,60) → 40 → **40 → 25 ao vivo** na maçaneta, com a **ponta quebrando** no último traço (23,50) →
**toco de 25 sem ponta** até o fim → vinheta com 25.

---

## Cena 1: `beco` (0,00 a 8,00)

**O que se vê:** o mesmo plano do fim do ep2 (`{510, 1025, 1.06}`), mesmo beco (`beco` copiado inteiro). O Téo de costas
para a parede do fundo (x 720), pose `encurralado`, ofegante, suor ainda saindo, lápis 140 na mão. Os três estão onde o
ep2 os deixou (p3 x 60 / y 1690 com chapéu; p2 x 480 / y 1530 com chapéu; p1 x 270 / y 1600 **sem** chapéu), dão dois
passos lentos em uníssono e param. No fim, os três esticam o braço livre na direção dele **no mesmo instante**.

- **Câmera:** A (0) aproximação lenta `{510, 1025, 1.06}` → `{600, 1040, 1.2}`; B (`lápis` −0,25 = 4,49) close do lápis
  na mão `{870, 950, 2.4}` → `{872, 945, 2.55}` (o mesmo close do ep2); C (`Depois`₁₀ −0,15 = 5,63) os quatro no quadro
  `{520, 1040, 1.08}` → `{560, 1040, 1.15}`.

| Instante | Téo | Perseguidores |
|---|---|---|
| 0 | `encurralado`; aberto / preocupadas / **ofegante**; olha para eles `{-0.95, 0}`; suor 0,5 | parados, virados para ele (0,8) |
| 0,2 a 2,3 | — | dois passos lentos (p1 +60, p2 +30, p3 +60; passo de 30 px) |
| `olhou` −0,3 (1,24) | boca **tensa**; suor cai para 0,2 | — |
| `parede` −0,5 (2,07) | olha a parede alta `{0.85, -0.55}` | — |
| `lápis` −0,7 (4,04) | pose `examinaObjeto` (lápis na frente do rosto) | — |
| `lápis` −0,6 (4,14) | olha o lápis `{0.55, -0.25}` | — |
| `lápis` −0,25 (4,49) | **close do lápis (140)** | — |
| `Depois`₁₀ −0,1 (5,68) | volta a `encurralado` | — |
| `eles` −0,45 (6,20) | olha para eles `{-0.95, 0}` | — |
| `eles` fim +0,1 (7,09) | — | **os três esticam o braço ao mesmo tempo** (0,35 s, sem atraso: é para ser estranho) |
| `eles` fim +0,3 / +0,35 | **arregalado / levantadas / aberta**; susto 0,7; suor sobe para 0,7 | — |

- **Sons:** `ofegante` (0), `passos-lentos` (0,2, até ~2,3, depois silêncio), `sobretudo` (7,09).

---

## Cena 2: `ideia` (8,00 a 14,00)

**O que se vê:** plano médio no Téo, com os três em volta (`{640, 1000, 1.3}` → `{650, 990, 1.4}`). Eles avançam **um
passo por segundo**, os três juntos, braços esticados. O Téo olha o lápis ("faltava pouco grafite"), olha para eles, e
um **"!" desenhado em grafite** salta acima da cabeça dele ("plim"). Sorriso nervoso. Ele dá dois passos curtos para a
esquerda (abre espaço na parede) e se vira para riscar.

| Instante | Téo | Perseguidores |
|---|---|---|
| 0 (8,00) | `encurralado`, arregalado / levantadas / aberta (continua da cena 1) | braços esticados |
| `Faltava` −0,5 / −0,4 (8,10 / 8,20) | aberto / preocupadas / tensa; `examinaObjeto`, olha o lápis | — |
| 0,4 / 1,4 / 2,4 / 3,4 / 4,4 s (8,4 … 12,4) | — | **um passo por segundo** (0,6 s cada): p1 e p3 +20 px por passo, p2 +4 (marca passo: ele já está perto) |
| `E` −0,3 (10,44) | volta a `encurralado`, olha para eles | — |
| `ideia` −0,45 (11,87) | **arregalado / levantadas / sorriso** (sorriso nervoso); olha para cima `{0.15, -0.9}` | — |
| `ideia` −0,4 (11,92) | pose `neutro` (endireita, mola elástica); **"!" surge** (estalo, balança, some em 0,2 s); som `plim`; susto 0,4 em −0,35 | — |
| `ideia` fim +0,2 a +0,9 (12,92–13,62) | dois passos para a esquerda (720 → 600) | — |
| `ideia` fim +0,35 (13,07) | olha a parede `{0.85, -0.45}` | — |
| `ideia` fim +0,95 / +1,0 (13,67 / 13,72) | pose `desenhando`; **semicerrado / franzidas / tensa** | — |

- **Sons:** `passos-lentos` (8,4, cinco passos), `plim` (11,92), `passos-teo` (12,92).
- **Lápis:** 140 na mão.

---

## Cena 3: `porta` (14,00 a 28,94)

**O que se vê:** o Téo risca na parede do fundo uma **porta grande** (desenho 230 × 680 px na parede, base 1480,
centro x 785: cabe entre ele e a quina do beco em x 900). Ordem: **batente** (esquerda, topo, direita), **folha**,
**dois painéis**. Close do lápis encolhendo de **140 para 40** durante os painéis. A porta ferve em vermelho e **sai da
parede para o chão** (fica de pé no plano do Téo, y 1612, maior: 305 × 900, centro x 884), real, em madeira. **Não tem
maçaneta.** Pânico. Com o último grafite ele risca uma maçaneta pequena; a **ponta quebra** ("crec") e sobra um toco de
25. A maçaneta vira real, ele gira, a porta abre (dentro do vão: branco com linhas de rascunho), os três **avançam de
uma vez** com os braços esticados, quase tocam o ombro dele, ele entra e a porta **bate** na cara deles. Na fala
"Só que ele não sabia para onde ela levava" a câmera aproxima devagar da porta fechada e dos três parados; eles se
entreolham e baixam os braços.

- **Câmera:**
  - A (0): `{700, 1070, 1.05}` → `{720, 1060, 1.12}` (Téo, parede, os três).
  - B (`o`₂₉ −0,25 = 19,42): **close do lápis** nos painéis `{790, 1150, 2.4}` → `{792, 1146, 2.55}` (140 → 40 inteiro aqui).
  - C (`tinha` fim = 21,70): a porta virando real `{760, 1080, 1.0}` → `{770, 1075, 1.05}`.
  - D (`tinha` fim +1,2 = 22,90): **close da maçaneta** (risco, crec, magia) `{768, 1190, 2.6}` → `{770, 1186, 2.75}`.
  - E (`tinha` fim +2,05 = 23,75): ação `{700, 1080, 0.95}` → `{720, 1070, 1.0}` (gira, abre, entra, avanço dos três).
  - F (`Só` −0,05 = 25,35): porta fechada e os três `{760, 1100, 1.1}` → `{800, 1080, 1.3}`.

| Instante | Téo | Porta / lápis | Perseguidores |
|---|---|---|---|
| 0 (14,00) | `desenhando` (x 600), semicerrado / franzidas / tensa, olha o alto da parede | — | braços esticados |
| `Uma` −1,8 (14,20) | a mão segue a pegada do lápis (`maoDoTeo`) | **risco começa** (7,4 s, pausas 0,15): batente ~14,2–16,7, folha ~16,9–19,3, painéis ~19,4–21,6 | 15,0 / 17,0 / 19,0: um passo curto cada (+15 px; p2 +3) |
| `Grande` −0,3 (17,07) | olha o lado direito/topo | — | — |
| `o`₂₉ −0,25 (19,42) | olha os painéis | **close**: o lápis encolhe **140 → 40** proporcional ao traço | — |
| `tinha` fim −0,1 (21,60) | — | fim do risco, lápis 40 (`tic`); volta à mão com 40 | — |
| `tinha` fim +0,05 (21,75) | — | **vida**: vermelho entra, estalo, a linha ferve (`estalo`) | — |
| `tinha` fim +0,1 | pose `neutro` | — | — |
| `tinha` fim +0,35 / +0,4 (22,05 / 22,10) | arregalado / levantadas / aberta; susto 0,5 | o desenho some e a **porta real** salta da parede para o chão (0,45 s, cresce 0,755 → 1), pousa com achatamento (`pop`, `toc-madeira`) | — |
| `tinha` fim +0,8 / +0,85 (22,50 / 22,55) | olha onde devia estar a maçaneta; **pânico**: arregalado / preocupadas / aberta; suor 0,6 | **sem maçaneta** | — |
| `tinha` fim +1,1 / +1,15 | `desenhando`; semicerrado / franzidas / tensa | — | — |
| `tinha` fim +1,3 (23,00) | — | **risco da maçaneta** (0,55 s) na folha real, lado esquerdo, 47 % da altura; lápis **40 → 25** | — |
| `tinha` fim +1,8 (23,50) | olhos arregalados (+1,82), susto 0,3 (+1,85) | **crec: a ponta quebra** (lascas, a ponta voa); toco de **25 sem ponta** volta à mão | — |
| `tinha` fim +1,9 / +2,1 | a mão vai para a maçaneta (+1,95, chega em 0,2 s) | maçaneta: vermelho, estalo; vira real (ferro escuro, reflexo branco) | — |
| `tinha` fim +2,4 (24,10) | — | maçaneta **gira** (`clique`) | — |
| `Só` −1,2 (24,20) | **aberto / levantadas / sorriso** (alívio); suor 0,3 | — | — |
| `Só` −1,1 (24,30) | — | a porta **abre** (0,3 s; dobradiça à direita); o vão mostra branco com linhas de rascunho (`rangido`) | — |
| `Só` −1,0 (24,40) | solta a maçaneta e **entra** (600 → 884, até −0,3) | — | **avançam de uma vez** (trote, +0/+0,05/+0,09): p1 475 → 700, p2 539 → 660, p3 265 → 560 |
| `Só` −0,8 (24,60) | olha para trás: **arregalado / preocupadas / aberta**; suor 0,8 | — | a mão do p1 chega a ~15 px do ombro dele |
| `Só` −0,5 (24,90) | olha para dentro | — | — |
| `Só` −0,25 (25,15) | fica atrás da folha | a porta **fecha** (0,15 s), **bate** em −0,1 (`porta-batendo`) | param colados na porta |
| `ele` −0,2 (25,80) | — | — | viram a cabeça uns para os outros |
| `não` −0,2 (26,13) | — | — | baixam os braços (0,5 s) |
| `para` −0,2 (26,90) | — | — | voltam a olhar a porta |

- **Sons:** `lapis-riscando` (14,20, 7,4 s, rápido), `tic` (21,60), `estalo` (21,75), `pop` (22,05), `toc-madeira`
  (22,50), `lapis-riscando` (23,00, 0,55 s), `crec` (23,50), `estalo` (23,60), `clique` (24,10), `rangido` (24,30),
  `passos-corrida` (24,40), `porta-batendo` (25,30), depois silêncio.

---

## Cena 4: `outro-lado` (28,94 a 41,80)

**O que se vê:** o vazio do rascunho: fundo **branco** (sem papel creme), só linhas de rascunho em `grafiteClaro` e
contornos em `grafite`: linha do horizonte (y 1300), linhas de construção saindo de dois pontos de fuga, um arco de
compasso, quatro prédios **tracejados** e inacabados, meio-desenhos (árvore pela metade, poste sem lâmpada, escada que
acaba no ar, carro com roda e meia). **Nenhuma cor**, exceto a porta de madeira atrás do Téo (fechada, x 470). Ele dá
um passo para a frente, olha em volta; na palavra "nada" a **porta some** (a cor sai, sobra o contorno tracejado, que se
desfaz). A câmera abre até deixá-lo minúsculo. Em "Um mundo que ainda não tinha sido terminado" ele, cético, encosta o
dedo na ponta de uma linha que para no ar: a ponta **borra**.

- **Câmera:** A (0) de perto `{640, 1150, 1.5}` → `{640, 1140, 1.55}`; B (`não`₄₇ −0,2 = 30,49) **abre devagar**
  até `{700, 1000, 0.5}` (5,2 s, o Téo bem pequeno; a porta some no meio da abertura); C (`Um` −0,3 = 35,70) o Téo e
  a linha inacabada `{720, 1180, 1.15}` → `{730, 1170, 1.25}`.

| Instante | Téo |
|---|---|
| 0 (28,94) | `neutro`, x 600, de costas para a porta; **arregalado / levantadas / aberta**; lápis 25 (toco); suor 0,3 |
| `Do` −0,3 a +0,4 (29,10–29,80) | um passo cauteloso para a frente (600 → 680) |
| `outro` −0,3 (29,37) | olha para a esquerda alto `{-0.9, -0.35}` |
| `rua` −0,35 (31,11) | olha para a direita `{0.9, -0.4}` |
| `nada` −0,5 / −0,3 (32,66 / 32,86) | olha para trás, para a porta, que **some** (0,5 s; som `porta-some`) |
| `rascunho` −0,35 (34,06) | olha para cima `{0.2, -0.85}` |
| `Um` −0,35 / −0,3 (35,65 / 35,70) | **semicerrado / cética / fechada**; olha a linha inacabada |
| `ainda` −0,3 (36,74) | estende a mão (alcance, 0,5 s) até a ponta da linha (790, 1080) |
| `ainda` +0,2 / +0,25 / +0,3 (37,24–37,34) | a ponta **borra** sob o dedo (`grafite-arranhando`); susto 0,25; aberto / levantadas / tensa |
| `terminado` fim +0,4 (39,64) | recolhe a mão |
| `terminado` fim +0,5 / +0,6 (39,74 / 39,84) | aberto / preocupadas / tensa; olha para longe, à direita (prenúncio) |

- **Sons:** `zumbido-grave` (0, contínuo), `porta-some` (32,86), `grafite-arranhando` (37,24).

---

## Cena 5: `apagador` (41,80 a 48,20)

**O que se vê:** plano aberto (`{1250, 1250, 0.5}` → `{1100, 1270, 0.58}`): o Téo pequeno à esquerda e, ao longe à
direita, a **ponta do horizonte começa a sumir**. Uma **faixa branca** avança da direita para a esquerda, borda
irregular, rastro de borracha arrastada e **migalhas de borracha** voando, apagando as linhas uma a uma (horizonte,
prédios, escada, árvore…). Close no **toco sem ponta** (25). Ele olha para onde a porta estava (vazio), depois para a
faixa. Ombros caem. A faixa alcança o Téo: **corte para preto**.

- **Câmera:** A (0) aberto, aproximando devagar; B (`já` −0,3 = 43,84) **close do toco** na mão (`examinaPerto`)
  `{770, 890, 2.4}` → `{772, 886, 2.55}` (centro = mão; acertar no laboratório); C (`tudo` −0,45 = 45,00) o Téo e a
  faixa chegando `{900, 1150, 0.85}` → `{820, 1180, 1.0}`; preto em `linha`₇₂ fim +0,4 (47,60).
- **Frente da faixa (x):** 2400 (0,3 s = 42,10) → 1900 (`já`, 44,14) → 1650 (`apagando`, 44,85) → 1250 (`linha`₇₀,
  46,03) → 1000 (`linha`₇₂, 46,80) → 760 (`linha`₇₂ fim +0,4 = 47,60: encosta no Téo, x 680) → preto.

| Instante | Téo |
|---|---|
| 0 (41,80) | `neutro`, x 680; aberto / preocupadas / tensa; olha à direita `{0.5, -0.3}` |
| `E` −0,4 / −0,35 / −0,3 (42,60–42,70) | olha para longe à direita; **arregalado / levantadas / aberta**; susto 0,3 |
| `já` −0,45 / −0,4 (43,69 / 43,74) | `examinaPerto`: olha o **toco** `{0.45, -0.2}`; aberto / preocupadas / tensa |
| `já` −0,3 (43,84) | close do toco (25, sem ponta) |
| `tudo` −0,4 / −0,35 (45,05 / 45,10) | `neutro`; olha para onde a porta estava `{-0.95, 0.05}` (só vazio) |
| `linha`₇₀ −0,35 / −0,3 (45,68 / 45,73) | `encurralado`; **arregalado / preocupadas / tensa**, olha a faixa; susto 0,4; suor 0,6 |
| `linha`₇₂ −0,5 (46,30) | **ombros caídos**: `neutro` com mola pesada; aberto / preocupadas / **triste**; suor 0,9 |
| `linha`₇₂ fim +0,4 (47,60) | a faixa o alcança: **preto** (`pretoEm`) |

- **Sons:** `borracha-gigante` (42,10, crescendo), `migalhas` (44,14), `silencio` no preto (47,60).
- **Lápis:** toco de 25, sem ponta.

---

## Cena 6: `vinheta` (48,20 a 52,20)

Cópia exata da vinheta do ep2 ("anedotas", `ativa: true`, Téo apontando, piscadela). **Única diferença:** o lápis que
escreve entra com **25** (comprimento do fim deste episódio).

---

## Reaproveitado do ep2 (valores copiados, sem mudança)

- **Beco:** objeto `beco` inteiro (`semente "beco-ep2"`, parede, quina em x 900, ponto de fuga, tijolos, cano, traços).
- **Enquadramento inicial:** `{510, 1025, 1.06}` (o `para` do último plano do beco no ep2). Deriva `4 / 0,2° / 6 s`
  (aberto), `3 / 0,15° / 7 s` (médio), `2 / 0,1° / 6 s` (close), como no ep2.
- **Close do lápis da cena 1:** o mesmo do ep2 (`{870, 950, 2.4}` → `{872, 945, 2.55}`, Téo em x 720, `examinaObjeto`).
- **Téo:** `semente "teo"`, escala 1.2, y 1610, `acompanhamentoSegundos`, `cabelo`, `idle`, `deformacao`, `marcha`
  com o ciclo `fluido` (idênticos ao beco do ep2). Posição inicial x 720 (onde ele parou no ep2).
- **Suor:** mesmo formato e parâmetros do ep2 (`porSegundo 10`, vida 0,35–0,55 s, raio 10–16…); só a semente e a
  curva de intensidade mudam por cena.
- **`lapisNaMao`:** escala 0,5, ângulo 0, deslocamento y = `comprimento × 0,5 − 5` (140 → 65, 40 → 15, 25 → 7,5);
  `pausas` durante cada risco e `trocas` na volta (como no skate e na casca do ep2).
- **Perseguidores:** escala 1.5, sementes, faixas do chão (y 1690 / 1530 / 1600), chapéu (p1 sem), `maleta: {}`,
  `viradas` iniciais 0,8, estilo do andar lento do beco e do trote do ep2; sem queda, sem chapéu voando.
- **Traço:** desenhos com o traço do skate/casca do ep2 (`espessura 11`, `segundaPassada`), lápis do desenho com
  escala 0,6, `afastamento {-80, 120}`, vida/estalo/ferver idênticos.
- **Vinheta:** inteira, com `lapis.comprimento: 25`.
- **Poses usadas (todas existem):** `encurralado`, `examinaObjeto`, `examinaPerto`, `neutro`, `desenhando`.

---

## Peças novas a criar (nada disto existe ainda; os componentes atuais ignoram estes campos)

| # | Peça | Campo no JSON (cena) | Formato proposto |
|---|---|---|---|
| 1 | **Desenho da porta riscada** na parede do beco, consumindo o lápis ao vivo | `portaDesenho` (3) | `{ nomeProposto: "portaGrande", geometria: { origem "meio da base", largura 230, altura 680, batentePx 22, paineis: [{topo, base, margemLados}] (frações da folha) }, ordemTracos: [batente-esquerda, batente-topo, batente-direita, folha, painel-cima, painel-baixo], maoDoTeo: true, config: DesenhoStoryboard }`. O `config` já usa os campos existentes do `Desenho` (`encolherAte 40`, `encolherDesde`, `vida`, `someEm`). Falta: o desenho `portaGrande` em `src/desenhos/` (com `preencher` na folha) e **suporte a desenho na CenaBeco** com `maoDoTeo` (hoje só a CenaRua tem `desenhos`). |
| 2 | **Porta real** (madeira, sem maçaneta; sai da parede para o chão; abre, ele entra, fecha) | `portaReal` (3) | `{ semente, x, baseY, largura, altura, dobradica "direita", semMacaneta, cores: {sombra, base, luz, reflexo, sombraChao, vao}, vaoMostra "rascunho", real: { em, de: {x, baseY, escala}, saltoSegundos, alturaPx, pouso }, abrir: {em, segundos}, fechar: {em, segundos}, teoAtrasDaFolhaDesde }`. Volume em 3 tons chapados + reflexo `branco` + sombra `papelSombra`, sem contorno de lápis (regra do objeto real). Salta do plano da parede (base 1480, escala 0,755 pela perspectiva do beco) para o plano do Téo (base 1612). **Camadas:** vão → Téo → folha (a folha fechando cobre o Téo; depois de `teoAtrasDaFolhaDesde` ele fica escondido atrás dela). |
| 3 | **Maçaneta riscada** com o último grafite e a **ponta quebrando** | `macaneta` (3) | `{ nomeProposto "macaneta", config: DesenhoStoryboard (risco 0,55 s, lápis 40 → 25), quebraPonta: { em, semente, lascas, pontaVoaPx {dx, alturaPx}, segundos }, real: { em, cores, estalo }, gira: { em, graus, segundos } }`. Desenho `macaneta` novo (pequeno, 2 traços). A quebra: a ponta de grafite solta e cai girando, 3 lasquinhas de madeira; a partir dali o lápis é o toco. |
| 4 | **Cenário do mundo do rascunho** | `cenario: "rascunho"` + `rascunho` (4, 5) | `{ semente, fundo "branco", cores: {linhas, contornos}, chaoY, horizonte: {y, de, ate}, pontosFuga[], linhasConstrucao: [{de, para}], arcosCompasso: [{centro, raioPx, deGraus, ateGraus}], predios: [{x (esquerda), baseY, largura, altura, fracaoDesenhada, tracejado, janelas}], meioDesenhos: [{tipo, x, baseY, escala, fracaoDesenhada, nota}], linhaInacabada: {de, para, borraEm}, tracejado: {tracoPx, vaoPx}, traco, tracoLeve }`. Só grafite, nada ferve (é mundo, não mágico). Precisa de **`CenaRascunho`** (tipo em `storyboard.ts` + cena), com `teo`, `pretoEm` e os campos abaixo. Hoje `rascunho` cai no papel liso. |
| 5 | **Borracha gigante / faixa branca** apagando, com migalhas | `apagador` (5) | `{ semente, sentido -1 (da direita para a esquerda), cor "branco", frente: [{em, x}] (chaves; entre elas, linear), bordaIrregularPx, rastro: {cor, faixas, larguraPx}, migalhas: { semente, porSegundo, vidaSegundos, comprimentoPx, espessuraPx, cor, contorno, paraFrentePx, paraCimaPx, gravidadePx } }`. Tudo à direita da frente some (linhas do `rascunho` cortadas pela frente; o que é atravessado some de uma vez, "linha por linha"). |
| 6 | **Toco de lápis sem ponta (25)** | `tocoLapis` (3, 4, 5) | `{ desde, comprimento 25, semPonta: true }`. O `lapisNaMao` (Boneco/PontaLapis) hoje sempre desenha a ponta apontada: precisa de uma variante "quebrada" (madeira lascada, sem grafite à mostra). Não pus campo novo dentro de `lapisNaMao` para não inventar campo em peça existente. |
| 7 | **"!" de ideia em grafite** (não existe; só o "?") | `exclamacao` (2) | Mesmo formato de `InterrogacaoStoryboard` (`semente, em, duracaoSegundos, sumirSegundos, x, y, escala, inclinacaoGraus, mola, esticar, balanco, traco`). Haste + ponto, traço a lápis parado (mundo, sem cor). Também precisa ser aceito na **CenaBeco** (o "?" hoje só existe na CenaRua). |
| 8 | **Perseguidores esticando o braço** (os três ao mesmo tempo) | `bracosPerseguidores` (1, 2, 3) | `[{ semente (qual perseguidor), alcancePx 170, chaves: [{ em, alcance 0..1, segundos }] }]`. O braço SEM a maleta estica para a frente (direção da virada), mão aberta; 0 = pendurado. Pus no nível da cena, ligado pela semente, para não inventar campo no `Perseguidor`. Na implementação pode virar `Perseguidor.braco`. |
| 9 | **Porta do outro lado, que some** | `portaOutroLado` (4) | `{ semente, x, baseY, largura, altura, dobradica, fechada, semMacanetaDeste, cores, some: { em, segundos, modo } }`. A mesma porta real vista do rascunho; some em "nada": a cor sai, sobra o contorno tracejado, que se desfaz. |
| 10 | **Desenho na parede do beco** | (suporte na `CenaBeco`) | `CenaBeco` não desenha `desenhos`, `interrogacoes`, nem objetos reais; precisa aceitar `portaDesenho`, `portaReal`, `macaneta`, `exclamacao`, `bracosPerseguidores` e a ordem de camadas da porta (item 2). |
| 11 | **Linha inacabada que borra ao toque** | `rascunho.linhaInacabada.borraEm` (4, 5) | Em `borraEm` a ponta da linha vira um borrão curto `grafiteClaro` chapado; o dedo do Téo usa o `alcances` que já existe. |

**Tokens de cor:** **falta tom de madeira** em `src/estilo/paleta.ts`. Proposta: `realMadeira`, `realMadeiraEscura`,
`realMadeiraClara` (família marrom, 3 tons chapados). Enquanto não existem, o JSON usa tokens que já existem como
**provisórios**: `sombra: realSemente`, `base: realAmareloEscuro`, `luz: realAmarelo` (lê como pinho claro). Trocar
pelos tokens novos quando forem criados. A maçaneta real usa `grafiteEscuro` / `grafite` + reflexo `branco` (ferro).
O vermelho `magico` aparece só no instante da magia da porta e da maçaneta.

---

## Suposições que fiz

1. **Abertura:** o ep2 terminou com o Téo levantando o lápis para a parede (`levantaMao`) e um "tic" no preto. Abri o
   ep3 com ele em `encurralado` (de costas para a parede, ofegante), como pede o roteiro.
2. **Perseguidores:** começam exatamente onde o ep2 os deixou (já perto), em vez de "chegar à entrada" de novo; dão
   dois passos lentos para cumprir o "andam devagar" do roteiro.
3. **A porta sai da parede para o chão** (fica de pé no plano do Téo), para ele entrar andando de lado (o boneco só
   anda em x). Quando ele entra, a folha fechando o cobre.
4. **Espaço na parede:** a parede do fundo acaba na quina (x 900). Para a porta caber ao alcance da mão direita, o Téo
   dá dois passos para a ESQUERDA (720 → 600) antes de riscar. O p2, na faixa de trás, fica logo atrás dele.
5. **Desenho na parede 230 × 680** vira porta real **305 × 900** (fator 1,325 da perspectiva do beco entre a parede,
   base 1480, e o plano do Téo, base 1612): a porta real fica ~100 px mais alta que o Téo ("grande").
6. **O encolhimento 140 → 40 acontece inteiro dentro do close** (painéis), como no skate do ep2. Os tempos dos traços
   dão certo por acaso hoje: os painéis começam exatamente no início do close (19,42).
7. **Mundo do rascunho com fundo `branco`** (o roteiro diz "não há papel creme").
8. **Ombros caídos** = `neutro` com mola pesada + boca `triste` (não há pose de desânimo).
9. **A faixa vem da direita** (o horizonte some primeiro ao longe, à direita).

## Dúvidas para o diretor

1. **Abertura:** aceita começar em `encurralado`? Ou prefere abrir em `levantaMao` (o último gesto do ep2) e baixar o
   lápis devagar em "olhou para a parede"? (Aí o "tic" do fim do ep2 vira hesitação.)
2. **Passo para a esquerda** (na direção dos perseguidores) para abrir espaço na parede: tudo bem? Alternativa: riscar a
   porta na parede da quina, em perspectiva (o desenho ficaria em trapézio; mais trabalho).
3. **Alcance:** o topo do desenho (y 800) e o lado direito (x 900) ficam no limite do braço do Téo em x 600. Se não
   alcançar no laboratório: ele dá um passo para o lado no meio do risco (como a bicicleta do ep2) ou a porta desenhada
   fica menor.
4. **Cor da madeira:** aprova criar `realMadeira*` na paleta? E a maçaneta: ferro escuro (`grafiteEscuro`) ou latão
   (`realAmarelo*`)?
5. **Fundo do rascunho branco:** a cabeça do Téo é `branco` com contorno; no fundo branco ela vale só pelo contorno.
   Prefere `papel` com as linhas mais claras?
6. **Vinheta:** o lápis da vinheta entra com 25, mas com ponta. Quer o toco sem ponta também na vinheta?
7. **Duração:** 48,2 s + 4 s (o roteiro pedia ~50 s). Quer mais tempo de silêncio no rascunho antes do apagador?
8. **Braço esticado sincronizado sem atraso** na cena 1 (os três exatamente juntos, estranho de propósito), e com os
   atrasos de sempre no avanço da cena 3. Ok?


---

## Decisões do diretor na aprovação (e como ficou)

1. **Abertura:** o Ep3 abre com o lápis ainda levantado (`levantaMao`, como o Ep2 terminou). O braço vai baixando de leve,
   com mola `pesada`, enquanto ele olha: `ergueObjeto` em "parede", `examinaObjeto` em "lápis" e `encurralado` em "Depois" (o segundo).
2. **(SUBSTITUÍDO, ver "Mesmo lugar do fim do Ep2") Parede alargada:** `beco.fundoX` 900 → 1110 em todas as cenas do beco. O Téo fica em x 720 e não anda em direção aos
   perseguidores; a porta vai ser riscada à DIREITA dele (falta ajustar as posições da cena 3).
3. **Fundo do rascunho:** token novo `rascunhoFundo` (cinza bem claro e frio).
4. **Vinheta:** o lápis de 25 aparece sem ponta.
5. **Paleta:** `realMadeira`, `realMadeiraEscura`, `realMadeiraClara` (a porta já usa). **Pose nova:** `ombrosCaidos`.

### Implementado nas cenas 1 e 2
- `exclamacao` virou `interrogacoes: [{ ..., "sinal": "!" }]` (o "?" do Ep1 ganhou a opção `sinal`; a CenaBeco mostra).
- `bracosPerseguidores` virou o campo `braco` de cada perseguidor (`comprimentoPx` 170, chaves de `alcance`): o braço livre,
  escondido atrás do casaco quando baixado, estica para o Téo.
- Perseguidores: o do fundo lidera e os da frente vêm 60 e 120 px atrás. Líder em x 160 → 200 (cena 1), 200 → 230
  (cena 2, um passo por segundo), 230 → 250 (cena 3, antes do avanço final). As mãos chegam perto do Téo sem tocar nele.
- Câmera: cena 1 de {500, 1030, 1,0} a {560, 1040, 1,1}; cena 2 de {560, 1020, 1,05} a {600, 1010, 1,15}.

### Revisão do início (pedido do diretor: "parece repetido, meio bugado")
- O início refazia o fim do Ep2 (os três chegando devagar e o close do lápis de 140). Agora eles já estão perto e parados
  (sem `caminhadas` na cena 1), sem close: uma aproximação contínua. O braço desce de `levantaMao` direto para
  `examinaObjeto` (o lápis perto do rosto em "lápis") e abre em `encurralado` em "eles".
- Na cena 2 ele não examina o lápis de novo (era a terceira vez); só o olhar passa por ele em "Faltava".
- A câmera da cena 2 começa exatamente onde a da cena 1 termina (sem salto no corte).
- Bug de 1 quadro: chaves "já valendo" com `em: 0` (braços esticados, virada dos perseguidores) começavam do zero no
  primeiro quadro da cena e piscavam. Passaram para `em: -0.1`.

### Mesmo lugar do fim do Ep2 (pedido do diretor)
- O Ep3 começa EXATAMENTE onde o Ep2 terminou: beco com `fundoX` 900 de novo (o alargamento foi desfeito), o Téo em x 720
  colado no canto, de frente para a parede do fundo (à direita), e é NESSA parede que ele vai riscar a porta (cena 3).
- Perseguidores nas posições do fim do Ep2 (x 60 / 270 e 440; o do fundo 40 px atrás para o braço caber). Cada um estica
  o braço só até quase encostar no Téo (`comprimentoPx` 283 / 167 / 80). Na cena 2 os dois da frente avançam 30 px.
- A câmera abre no último plano do Ep2 ({510, 1025, 1,06}) e se aproxima até {590, 1018, 1,24} no fim da cena 2.

### Chegada lenta e a porta na parede do fundo (pedido do diretor)
- Cena 1: os três começam 150 px mais longe que no fim do Ep2 e vêm chegando BEM devagar (passo curto, ~10 px/s, juntos
  com atrasos 0/0,05/0,09 s); em "eles" esticam o braço até a metade. Cena 2: continuam chegando (até as posições do fim
  do Ep2) e o braço termina de esticar. Depois do "!", o Téo dá dois passos para a DIREITA (para a parede, longe deles).
- Cena 3 = plano novo, virado para a parede que fecha o beco (`beco.fuga.x` −700: a parede fica mais de frente). Ele risca
  a porta NA parede, em perspectiva (`portaParede`, componente `PortaParede`: batente, folha, painel de cima e de baixo),
  o lápis encolhe de 140 para 40 durante o risco, e em "tinha" a folha ferve em vermelho e surge a PORTA VERMELHA real.
- Ainda NÃO feito na cena 3 (campos guardados como `pendente_*`): a porta saindo da parede, a maçaneta riscada com a ponta
  quebrando, o toco sem ponta e a entrada pela porta. Até lá, depois da porta ele fica parado ao lado dela.

### Cena 3 completa: maçaneta, ponta quebrando e a entrada (sem a porta sair da parede)
- A porta **não sai da parede**: no plano novo a base dela já fica quase no chão do Téo, então ele entra direto por ela
  (`pendente_portaReal` foi descartado). A porta ficou maior (`alturaPx` 520 → 600) para ser "grande" de fato e o Téo
  caber no vão.
- **Maçaneta** (`portaParede.macaneta`): alavanca riscada no lado solto da folha (s 0,2 / h 0,47), lápis 40 → 25; a
  **ponta quebra** no último traço (cone de grafite voa girando + 3 lascas, `PontaQuebrando`). Vira real em **latão**
  (`realAmarelo*`, objeto real em 3 tons, sem contorno) e gira 35° para baixo.
- **Toco sem ponta:** `PontaLapis` ganhou `semPonta`; o `lapisNaMao.trocas` e a vinheta (lápis de 25) usam.
- **Porta abre** para dentro (70°, dobradiça à direita); o vão mostra o rascunho (`rascunhoFundo` + linhas
  `grafiteClaro`). O Téo anda 220 px para dentro; enquanto entra (`portaParede.entrada`) sobe até a soleira, diminui
  para 0,88 e é recortado pelo vão; a folha bate na frente dele e ele some.
- Os três avançam de uma vez (atrasos 0 / 0,05 / 0,09), param colados na porta e baixam os braços em "não".
- Câmera: close na maçaneta (`tinha` fim +1,1), plano da ação (+2,55), aproximação da porta fechada (`Só` −0,05).

### Plano-detalhe da maçaneta girando (pedido do diretor)
- Corte seco para um plano só da maçaneta (`camera.planos`, `tinha` fim +2,12 a +2,8; zoom 4,3): a porta, a alavanca de
  latão, a mão e um pedaço do antebraço entrando pela esquerda; sem corpo nem cabeça. A alavanca gira 50° devagar
  (0,45 s) e a mão desce junto (`portaParede.macaneta.mao`: a mão segura a ponta da alavanca e acompanha o giro).
- Durante o detalhe o toco some da mão (truque de continuidade, `lapisNaMao.pausas`); volta no plano aberto.
- Para caber antes do "Só", a maçaneta passou a ser riscada um pouco antes (+1,25, 0,5 s), a porta abre em +2,8 e a
  entrada é mais rápida (205 px até `Só` −0,35). A porta continua batendo antes da fala.

### Ajustes do diretor: distância, porta mais rápida e o ponto de vista dos perseguidores
- **Perseguidores mais longe:** os três recuaram 110 px nas cenas 1, 2 e 3 (braços iguais: as mãos param bem antes do
  Téo). Na cena 3 o avanço final cresceu 110 px, para eles ainda pararem colados na porta.
- **Porta mais rápida:** o risco caiu de 7,4 s para 4,6 s (começa em `Uma` −0,6, acaba em `Uma` +4,0); o lápis encolhe
  140 → 40 ao longo do risco inteiro. Para não ficar parado até a magia em "tinha", ele olha o lápis (`examinaObjeto`)
  e entra um **close do lápis gasto** (40) em "o lápis ainda tinha"; volta ao plano aberto em `tinha` fim −0,05.
- **Plano em primeira pessoa de um perseguidor** (cena 1, de `eles` −0,05 até o corte; referência
  `public/referencias/pov.png`): a câmera é o olho dele. O beco visto no comprimento (parede do fundo de frente, as duas
  laterais de tijolo fugindo para o ponto de fuga), o Téo grande no fundo, encostado no canto, pose `assustado`
  (mãos para cima), e os **dois braços** do perseguidor entrando pelos cantos de baixo (mangas `grafiteEscuro`, punho
  `grafite`, mãos abertas sem contorno) indo pegar o Téo; param quase agarrando, com o balanço do passo. Componente
  `PovBeco` (campo `pov` da `CenaBeco`, coordenadas da tela, cobre o quadro). Substitui o plano por cima do ombro.

### Maçaneta em primeira pessoa (pedido do diretor; substitui o plano-detalhe)
- De `tinha` fim +2,12 a +2,95 (`portaParede.povMacaneta`, componente `PovMacaneta`, coordenadas da tela): o olhar do
  Téo. A porta vermelha de frente quase enchendo o quadro, na parede de tijolos; o braço dele (moletom `grafite`,
  engrossando perto da câmera, mão redonda `branco` com contorno, nas proporções do boneco) entra pelo canto de baixo à
  direita, segura a ponta da alavanca e gira junto; no outro canto, a outra mão segura o **toco sem ponta**. Leve
  inclinação e respiração (olhar de alguém, não foto da porta).
- A porta agora começa a abrir em +2,7, ainda dentro da primeira pessoa (a fresta mostra o rascunho); o plano aberto
  volta em +2,95, com a porta já aberta e ele entrando.

### Correção: o lápis saía da mão ao riscar a porta
- A porta (250 × 600 px na parede) passa do alcance do braço do Téo: no topo, no pé e no lado direito a mão parava no
  limite e o lápis seguia sozinho. Agora o `Boneco` tem `alcanceAutomatico` (ligado no Téo da cena 3): quando a mão é
  puxada para fora do alcance, o corpo acompanha (inclina o tronco para o lado do ponto, agacha para alvos baixos, sobe
  na ponta dos pés para alvos altos), sempre função do alvo no tempo. Desligado por padrão (ep1/ep2 não mudam).

### Porta reta e abrindo devagar (pedido do diretor)
- A primeira pessoa do Téo não inclina mais (porta reta); só a respiração vertical.
- `abrir.devagar`: a porta range e abre só uma fresta (metade dos 70°) em 1,2 s, ainda na primeira pessoa (a luz do
  rascunho entrando aos poucos, a mão empurrando junto); depois do corte para o plano aberto (`tinha` fim +3,95) abre de
  vez em 0,35 s e ele entra.
- Para caber o suspense, o `timestamps.json` PROVISÓRIO ganhou +1,2 s de pausa antes de "Só" (palavra 35 em diante).
  **Na narração real:** deixar ~4,9 s entre o fim de "tinha" e "Só".

### Entrada em velocidade normal (pedido do diretor: "parece 2x")
- Depois do corte: a porta termina de abrir em 0,6 s; o Téo anda até ela em passo normal (`tinha` fim +4,1 até `Só`
  −0,9, rampa 0,35), olha para trás em +4,7 e para dentro em +5,15; os três avançam num trote (+4,4, chegam em `Só`
  −0,4); a porta fecha em 0,45 s (`Só` −0,85) e bate em `Só` −0,4.
- Pausa provisória antes de "Só" agora é +2,6 s no total. **Na narração real:** ~6,3 s entre o fim de "tinha" e "Só".

### Cena 4 refeita: as salas amarelas (pedido do diretor: "estilo backrooms")
- O outro lado da porta NÃO é mais o rascunho: é um lugar amarelado, estranho, estilo "backrooms". Cenário novo
  `salas` (`Salas.tsx` / `CenaSalas.tsx`): parede do fundo de papel de parede amarelo com listras finas e rodapé,
  carpete com manchas de umidade, teto de placas com luzes fluorescentes, e passagens na parede que dão para outra
  sala igual, que dá para outra (a mesma sala redesenhada pela metade no ponto de fuga, 4 níveis, cada um um pouco
  mais escuro). Linhas a lápis paradas em `salasLinha` (é mundo, não ferve).
- **Cores:** tokens novos `salas*` na paleta (exceção ao mundo de grafite: é outro mundo). `rascunhoFundo` saiu.
- **A porta vermelha** fica na parede do fundo, atrás dele, SEM maçaneta deste lado; dá um tremidinho de quem
  acabou de bater (cena começa) e **some** em "nada" (−0,3, 0,35 s): fecha numa fresta vertical pelo meio e sobra o papel de parede.
- **Téo:** toco sem ponta na mão; dá um passo cauteloso (600 → 740) em "Do", olha esquerda/direita, olha para trás
  quando a porta some, olha as luzes em "corredores", fica cético em "Um" e, em "que", a luz acima dele **falha**
  (pisca 0,9 s, `luz-falhando`): susto, olha para cima; no fim, preocupado, olha para longe à direita.
- Duas luzes da sala da frente são "instáveis" (falham rapidinho de vez em quando, aleatório com semente; `luzes.zumbido` e `piscadas` têm ritmo e chance no storyboard).
- **Câmera:** A perto (`{600, 1130, 1.3}`); B em "não" abre devagar até `{690, 1080, 0.8}` (as salas sem fim);
  C em "Um" volta para o Téo (`{720, 1180, 1.05}`).
- **Narração (provisória) mudou:** "Do outro lado, não havia rua. Não havia nada. Só corredores." e
  "Um lugar vazio, que parecia não ter fim." (mesma contagem de palavras, índices iguais; tempos mantidos).
- O vão da porta na cena 3 (aberta e na fresta em primeira pessoa) agora mostra as salas amarelas.
- **Pendente:** a cena 5 (`apagador`) ainda é do rascunho e cai no papel liso; decidir o que acontece nas salas.

### Cena 4: ele foge correndo pelas salas (pedido do diretor)
- A ideia: os perseguidores podem entrar também, então assim que passa pela porta ele dispara pelas salas infinitas.
- **0 a ~1,4 s:** o Téo (x 760) acabou de sair; a porta atrás dele treme com **três pancadas** do outro lado
  (0,3 / 0,58 / 0,82 s, `porta.batidas`, todas antes de ele disparar); ele se assusta, olha para a porta (pânico). A porta não some mais.
- **"lado" −0,15:** dispara correndo para a direita (3750 px até "fim" fim +0,2), câmera acompanhando
  (`seguir` desde o início da cena, sem corte; abre com a velocidade, como a fuga do Ep2). Olha para trás em "Não" (olhos arregalados), as luzes passando em "corredores".
- **Salas infinitas:** a parede vai até x 9000, as passagens se repetem a cada 1700 px (`salas.repetir`) e o
  **ponto de fuga anda com o Téo** (`fugaSegueTeo`): a parede do fundo quase parada e o teto/carpete passando mais
  rápido (travelling). Só é desenhado o que está perto do ponto de fuga (`meiaJanelaPx`). Algumas luzes falham ao
  acaso (`fracaoInstaveis`, `zumbido`).
- **No fim:** para, sem fôlego (boca `ofegante`), olha para trás (ninguém, ainda) e para a frente: salas sem fim.

### Cena 4 com o cenário "foto" (SalasOliva, aprovado pelo diretor no laboratório)
- O cenário desenhado das salas (`Salas.tsx`) saiu. A cena 4 agora usa `SalasOliva`: câmera 3D simples (metros),
  blocos de parede que avançam e recuam, corredores fundos, teto de placas com painéis fluorescentes, carpete,
  escuro com a distância, sombras suaves, e por cima o VHS (granulado, linhas, faixa, vinheta). Referência:
  `public/referencias/backrooms-referencia.png`. Teste: `laboratorio/TesteSalasOliva`.
- **Sem fim para o lado:** `salas.padrao` repete um trecho de 9 m (parede com a porta/vão para corredor fundo,
  pilar, paredes mais ao fundo) de x −3 a 66 m; luzes numa grade (`luzes.grade`), 7 % apagadas e 10 % instáveis.
- **A porta vermelha** está na parede atrás dele (x −0,8 m, z 4,5 m, 1,15 × 2,15 m), sem maçaneta deste lado, e
  treme com as três pancadas.
- **O Téo** pisa a 3,2 m da câmera (`teoM`), com 1,75 m de altura; a escala vem disso. A câmera do cenário
  acompanha 95 % do que ele anda (`acompanhar`); as ações, a corrida (~11 m) e os tempos são os mesmos de antes.
- O vão da porta na cena 3 usa as cores novas.
- Preparados no componente, ainda SEM uso na história: o **buraco baixo** na parede (`buracos`) e o **X a lápis**
  (`marcas`, com `idade` 0 = recente, 1 = velho).

### Cena nova "vagando" e câmera 3D de verdade (pedido do diretor)
- Ideia do diretor: nas salas ele fica perdido, vai se esconder de criaturas e um dia acha uma porta para outro mundo.
  Por enquanto: ele **vaga por salas e salas** com a câmera mudando de ângulo.
- `SalasOliva` virou um motor 3D simples de verdade: câmera com giro (`yawGraus`) e inclinação (`pitchGraus`),
  polígonos recortados no plano perto, escuro da distância exato em qualquer ângulo, faces de todos os lados, topo
  das paredes visto de cima (`semTeto`), e "atores" na ordem de pintura (o Téo).
- `CenaSalas` agora tem **planos** (`planos[]`: câmera, onde o Téo está, quanto a câmera acompanha, trocas no
  cenário). O Téo é um adesivo 2D de frente para a câmera, pousado no carpete, no tamanho da profundidade.
- Cena 5 nova, `vagando` (18 s, sem fala): câmera de segurança → terceira pessoa por trás → de cima → de lado,
  cada plano numa sala diferente. Ele anda devagar, a luz falha no primeiro plano, e no último ele para e olha em volta.
- Mais salas no mundo: blocos também do outro lado do corredor (z negativo), padrão até x 210 m.
- `timestamps.json` provisório: palavra 63 ("E") em diante +18 s. A cena 4 agora termina em "fim" fim +2,56 (o mesmo
  instante de antes, sem depender do "E").
- Correção do revisor: a sombra no pé das paredes agora é perpendicular à base na tela (antes virava faixa dura).
- Segunda revisão: o escuro da distância vai a preto total antes do fim da área desenhada (o carpete não "acaba" mais
  no vazio); as sombras do pé da parede são feitas em pedaços de 1 m (sem cunha dura nas paredes que vão para o
  fundo); o plano 1 ficou mais perto, o plano 2 mais de perfil (o boneco não tem pose de costas, e de costas ele
  parecia vir de frente), e o plano de cima mais baixo (o Téo maior, rosto legível).
- Pedido do diretor (referência `public/referencias/terceira-pessoa.jpeg`): o plano de cima virou **câmera de jogo**,
  por cima do ombro, seguindo ele por trás. Novo no boneco: `deCostas` (intervalos) desenha o Téo de costas, sem
  rosto e com a cabeça toda de cabelo; o boneco espelha (a mão do lápis troca de lado), sem a linha cor de papel
  nos braços, e o passo vai para o fundo (pernas retas, o pé da frente sobe na tela). O "de costas" vem do plano
  (`teoDeCostas` em `planos[]`), sem tempo repetido. Câmera colada no ombro (1,7 m atrás).
- Revisão do plano de costas: proporções inteiras de costas (cabeça redonda); o pé plantado acompanha o chão (a
  cena calcula `passoFundo` pela projeção do carpete); braços quase parados junto do corpo (o balanço vai para a
  profundidade); a perna nunca passa de coxa + canela; sem o arco de contorno do cabelo dentro da cabeça.
- Conferência final: o avanço de cada pé é medido a partir da posição neutra dele (passada simétrica); o pé de trás
  desce com o chão e, quando a perna não alcança, o quadril desce junto (balanço do corpo, a perna nunca estica).

### Cena nova "entidade" (pedido do diretor)
- Depois de vagar, ele chega numa área em que as luzes piscam (uma entidade por perto); um rugido alto; ele corre
  desesperado até um buraco numa parede e se esconde. Cena de 16 s, sem fala, entre `vagando` e `apagador`.
- Planos: de lado (para, luzes falhando, rugido com a câmera tremendo) → câmera na frente dele recuando (ele corre
  de frente para ela) → de lado na parede do buraco (agacha, entra, some; depois só os olhos no escuro).
- Novo no motor: `luzes.piscadas[].escurecer` (o lugar todo escurece nas falhas); `buracos[].olhos` (olhos de quem
  está escondido, piscando e olhando para os lados); um bloco fixo no lugar de uma cópia do padrão a substitui (a
  parede com o buraco).
- Novo na cena: `tremores` (a câmera 3D treme, diminuindo), `planos[].teoZ` (ele se enfia no buraco: anda para o
  fundo e a parede passa na frente), `planos[].teoDeFrente` (de frente andando para a câmera: passo em
  profundidade, o rosto não vira para o lado).
- `timestamps.json` provisório: palavra 63 em diante +16 s.
- Revisão da `entidade`: ao chegar no buraco ele agacha, **vira de costas** (`teoDeCostasEm`) e se enfia; a partir
  de z 3,9 só aparece pela abertura do buraco (`teoBuraco`, recorte pelo contorno), escurecendo lá dentro (antes ele
  sumia num salto e a cabeça ficava por cima da parede). Buraco mais alto (1,2 m; depois 1,45 m). De costas agachado, os joelhos
  abrem para fora. Correndo de frente: braços balançam e os joelhos dobram para fora. Sem piscar no pico do susto
  e na hora de agachar (`rosto.semPiscar`). Olhar para trás mais forte. Câmera do plano 3 meio metro à esquerda (ele
  não entra com o rosto cortado). Os parâmetros dos olhos no buraco e a frequência do tremor foram para o storyboard.
- Pedido do diretor: (1) a corrida de frente parecia de lado: os braços agora ficam espelhados (abrem um pouco e
  dobram o cotovelo, bombeando) e o joelho levantado só abre um pouco (vem na direção da câmera); (2) enquanto ele
  está escondido, o **vulto do monstro** passa colado na câmera da esquerda para a direita (13,6 a 15,0 s), sem forma:
  componente novo `VultoSalas` (massa escura com borda de ruído, desfocada; `vultos[]` na cena). As luzes falham na
  passagem e os olhos no buraco ficam fechados (`olhos.fechadosEntre`). Som anotado: passos pesados da coisa.
- Ajustes: o joelho só abre para fora agachado (o passo de costas da `vagando` voltou a ter perna reta); agachado
  de costas, pés mais afastados (sem as pernas fechando num "O"); buraco com 1,45 m (ele cabe agachado: a cabeça
  entra visível pela abertura, sem tronco "sem cabeça").
- Pedido do diretor (referência `public/referencias/smile.jpg`, desenho nosso, não cópia): no canto escuro do fundo,
  à esquerda do plano do buraco, **um sorriso no escuro** aparece bem sutil (12,2 a 13,5 s: entra devagar,
  tremeluz, some de uma vez logo antes do vulto passar). Novo no motor: `salas.sorrisos[]` (ponto no mundo, sempre
  de frente, na ordem de pintura, com halo). `HISTORIA.md`: a exceção das salas agora cita o desfoque do vulto e o
  halo do sorriso.
- Revisão: braços da corrida de frente bem mais dobrados (bombeando); o suor some antes de ele entrar no buraco;
  buraco com 1,6 m (a cabeça não é mais "mordida" pela borda); o vulto atravessa a tela até o fim da janela.
- Revisão final: correndo de frente, o braço que vai para a frente no ciclo dobra e a mão sobe, o outro fica baixo
  (alternando); o suor para em 10,5 s; quem entra no buraco é recortado com o topo no ponto mais alto da borda (os
  dentes da borda não mordem a cabeça) e some aos poucos lá dentro (opacidade); os olhos no buraco ficam na altura
  da cabeça (`olhos.alturaM` 1,05 m), sem a silhueta dele por trás.

### Final do episódio (pedido do diretor)
- O episódio termina com ele escondido. O sorriso no escuro agora aparece **depois** que o vulto passa (15,6 s,
  entra devagar, tremeluz) e fica até o corte seco para preto (17,9 s); a cena `entidade` passou a 18,5 s.
- A cena `apagador` saiu do `storyboard.json`, e o trecho 7 da narração saiu do roteiro e do `timestamps.json`.
  Episódio com ~85 s: cenas beco → ideia → porta → outro-lado → vagando → entidade → vinheta.
