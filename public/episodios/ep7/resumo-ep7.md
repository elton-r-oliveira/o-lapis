# Ep7 "O último traço": resumo

> **v1 de produção (08/12/2026)**, roteiro-ep7.md v2. Storyboard gerado pelo `gera7.py` (scratchpad do projeto).
> Narração **provisória** (sem áudio): 0,12 s + 0,055 s por letra. Duração: **84 s** (2520 quadros), sendo 80 s até
> o fim da cena `fim` e mais 4 s de vinheta.

## Cenas

| # | Cena (`id`) | Cenário | Início | Duração | O que acontece |
|---|---|---|---|---|---|
| 1 | `cerco` | `cerco` | 0 s (quadro 0) | 8 s | O corredor do Ep6 já aceso. Em 1,3 s todos dão **um passo à frente juntos** ("TUM."). Contracampo em 3,6 s: o Téo de frente e as sombras chegando por trás. Ele olha as mãos, o toquinho e a borracha. |
| 2 | `decisao` | `cerco` | 8 s (240) | 8 s | Close das mãos: o toquinho de 3 com pontinha e a borracha de 40 (fala 1). Em 4,4 s, close do rosto: sorriso de lado, decidido, com linhas de foco. |
| 3 | `ultimo-traco` | `cerco` (planos com `chao`) | 16 s (480) | 20 s | Ele se ajoelha. Chão visto de cima: risca a rua de 2,4 a 15,4 s. Cortes secos: os pés avançando com outro "TUM." (6,3 s), o desenho (fala 2 aos 8,3 s) e o rosto suando (11,6 s). O braço de um segurança desce e para a um palmo quando a moldura fecha (15,4 s). Vermelho e fervura em 15,6 s; a passagem abre em 16,9 s; a câmera entra no buraco. |
| 4 | `outro-lado` | `ruaNoite` | 36 s (1080) | 4 s | Ele cai da passagem e senta na calçada ("POF!"), à noite, com o poste aceso. |
| 5 | `apaga-caminho` | `ruaNoite` | 40 s (1200) | 14 s | Na passagem, as cabeças na borda; uma perna desce. Ele se levanta e esfrega a borda em espiral de 2,8 a 9 s ("FSSSH", farelos). A perna sobe em 7,5 s e o chapéu cai em 7,7 s. A passagem some e a borracha acaba (40 → 0). Fala 3 aos 9,7 s. Ele olha a mão vazia e senta. |
| 6 | `silencio` | `ruaNoite` | 54 s (1620) | 7 s | Sentado, ofegante; balão "...". Close da mão aberta (2,6 a 5,2 s): o toquinho de 1 e os farelos que o vento leva. Ele pega o chapéu. |
| 7 | `em-casa` | `quarto` | 61 s (1830) | 16 s | A mesa do Ep1 com o chapéu e o toquinho de 1. Lápis comum: a maçã é riscada de 3,2 a 8,4 s e **não** ganha vida. Ele espera, desconfia e ri; fala 4 aos 11,2 s. |
| 8 | `fim` + `vinheta` | `quarto` + `vinheta` | 77 s (2310) e 80 s (2400) | 3 s + 4 s | A mesma imagem, com o recordatório **"FIM"** embaixo, depois a vinheta com o lápis comum (160, com ponta). |

## Continuidade

| Cena | Lápis | Borracha | Chapéu |
|---|---|---|---|
| 1 e 2 | **3, com pontinha** (`semPonta: false`) | 40 | — |
| 3 | 3 → 1 (`encolherAte`); perde a ponta em 15,45 s (`chao.semPontaEm`) | — (não aparece) | — |
| 4 a 6 | **1, sem ponta** | 40 → **0** na cena 5 | cai na calçada na cena 5; na mão no fim da cena 6 |
| 7 e 8 | o toquinho de 1 na mesa; lápis **comum** (160) | — | na mesa |

Narração provisória: narr-1 de 8,6 a 13,78 s; narr-2 de 24,3 a 25,78 s; narr-3 de 49,7 a 51,83 s; narr-4 de 72,2 a 76,08 s
(tempo do episódio).

## Decisões

- **Abertura:** o Ep6 termina no close das mãos e no recordatório. O Ep7 volta ao plano do corredor no instante 4,6 s
  da cena `cerco` do Ep6, com a câmera parada em zoom 1 e as luzes acesas (`acendeEm` negativos), e
  `relogioSegundos` 38,2 (início do cerco no Ep6, 33,6 s, mais 4,6 s).
- **O passo à frente:** `cerco.multidao.passos` (novo, opcional), com `dz` −1 m e um pulinho. A faixa livre na frente
  do Téo vale para onde cada figura estava parada, para ninguém sumir ao andar. Sem `passos`, o Ep6 fica igual.
- **O último traço:** novo plano `chao` no `CenaCerco`, com o componente `ChaoCorredor`:
  - piso visto de cima e o desenho novo `rua` (`desenhos/rua.ts`): calçada, meio-fio, porta, maçaneta, poste e
    luminária, nessa ordem;
  - a **moldura** vem por último: é o traço que fecha o desenho e a passagem;
  - braço do Téo saindo do pé da tela e braço do segurança descendo do alto;
  - a passagem mostra a rua à noite esticada dentro da moldura, com a borda do chão cortado.
- **A rua à noite:** novo componente `RuaNoite`. É a rua, a porta (a mesma do Ep2) e o poste, com um véu
  `grafiteEscuro` (opacidade 0,55), o cone e a poça de luz em `papel` e a luminária `branco`.
  **Nenhum token novo** na paleta.
- **Cenas 4 a 6:** nova cena `CenaRuaNoite` (cenário `ruaNoite`). A passagem fecha porque a borda passa sempre pela
  borracha, que anda numa espiral de fora para dentro (`passagem.fecha`, um `ApagadoStoryboard` usado só pelo
  caminho, pela mão e pelos farelos). Também tem a perna, o chapéu caindo, o `chapeuChao` e o close `maoAberta`.
- **Poses novas:** `sentadoChao`, `sentadoOlhaCima` e `sentadoOlhaMao`.
- **Em casa:** é a cena `quarto` do Ep1, com `objetosMesa` (novo componente `ObjetosMesa`: o toquinho e o chapéu).
  O desenho `maca` vem sem `vida` e sem `someEm`, então fica cinza.
- **Lápis:** `PontaLapis` passou a ter `corpoMinimo` 1 (era 3), para o toquinho de 1 ler mais curto. Do Ep1 ao Ep6
  nada fica abaixo de 3, então nenhum quadro antigo muda.
- **Laboratório:** `TesteRuaNoite` e `TesteChaoRua` (`src/laboratorio/TesteEp7.tsx`).

## Pendências

- Narração real (ElevenLabs) e timestamps; os tempos das falas são estimados.
- "Abre a gaveta" e "cutuca o papel" (cena 7) não foram animados: o lápis comum entra direto e ele só espera e
  desconfia. Ele também não volta a desenhar depois de rir (a maçã é um risco só).
- O toquinho aparece na mesa em 1,0 s, sem a mão levar até lá: a mão direita segue o lápis o tempo todo.
- Revisão do revisor-agent.

## Revisão 1 (08/12/2026)
1. **Passagem (995 a 1079):** um fundo `papel` opaco dentro do recorte, antes da `RuaNoite`; a grade do piso não
   aparece mais por baixo.
2. **Chapéu:** um tamanho só no mundo, 0,7 da escala do Téo (cerca de 0,55 da cabeça). É 0,91 na calçada, na queda
   e na mão, e 0,95 na mesa.
3. **Braço do segurança (942 a 948):** mão aberta, palma `grafiteClaro` com contorno, quatro dedos e polegar, e o
   punho da manga.
4. **Risco claro no tronco (1425 a 1450):** `semSeparacao` (novo em `ruaNoite`) desliga a linha de separação do
   braço enquanto ele está de pé esfregando.
5. **Close da mão aberta:** manga `grafite` (a cor do moletom) sobre fundo `grafiteEscuro`.
6. **Em casa:** a mão direita leva o toquinho até a mesa (`alcances` e o toquinho na mão até `toco.em` 1,0 s). O lápis
   comum só aparece a partir de `lapisDesde` (2,4 s).

## v3 (08/12/2026): retenção. Duração **78,5 s** (2355 quadros)
Prevalece sobre as tabelas acima onde elas diferirem.

| # | Cena | Início | Duração |
|---|---|---|---|
| 1 | `cerco` | 0 s | 8 s |
| 2 | `decisao` | 8 s | 8 s |
| 3 | `ultimo-traco` | 16 s | 20 s |
| 4 | `outro-lado` | 36 s | 4 s |
| 5 | `apaga-caminho` | 40 s | **8,5 s** (era 14) |
| 6 | `silencio` | 48,5 s | 7 s |
| 7 | `em-casa` | 55,5 s | 16 s |
| 8 | `fim` + `vinheta` | 71,5 s e 74,5 s | 3 s + 4 s |

- **Narração (provisória):**

  | Fala | Texto | Tempo no episódio |
  |---|---|---|
  | narr-0 (nova) | "Ele tinha três milímetros de lápis. E uma chance só." | 0,3 a 4,71 s |
  | narr-1 | — | 8,6 a 13,78 s |
  | narr-2 | — | 24,3 a 25,78 s |
  | narr-3 | — | 44,6 a 46,73 s |
  | narr-4 | — | 66,7 a 70,58 s |

- **Contador de HQ:** componente novo `efeitos/ContadorHQ`, em `hq.contador` das cenas 1 a 5.
  - A caixinha fica no canto de cima à esquerda (190, 150; 300 x 170).
  - Tem um lápis desenhado (`PontaLapis`) + "3 mm" e uma borracha desenhada (`Borracha`) + "40%".
  - Os algarismos, o "mm" e o "%" são traços desenhados (paths), não `<text>`, sem franja de cor.
  - Tudo vem do storyboard, gerado no `gera7.py` em tempo do episódio e deslocado para cada cena:
    - entra em 0,4 s (o quadro 0 continua igual ao 1146 do Ep6);
    - lápis em degraus: 3 mm; 2 mm no meio do risco (24,9 s); 1 mm quando o traço fecha (31,4 s);
    - borracha linear de 40% a 0% de 41,9 a 43,7 s;
    - sai em 44,05 s;
    - um tremidinho de HQ (6 px, 0,35 s) a cada número novo.
  - Fica visível também nos closes da decisão: ele está no canto e não cobre as mãos nem o rosto.
- **TUM.:** o passo de todos começa em 1,35 s e o "TUM." aparece em 1,5 s.
- **Cena 5, rápida e cartoon:**
  - componente novo `efeitos/NuvemBriga`, ligado em `passagem.nuvem`, com:
    - bolotas `branco`/`papelSombra` com contorno `grafite`, borbulhando com `noise2D`;
    - farelos voando e linhas de velocidade;
    - três braços-fantasma (o borrão do braço);
  - "FSSSSSH!" grande;
  - a passagem fecha aos solavancos (`passagem.solavancos` 6) de 1,9 a 3,7 s da cena; a mão dá 7 voltas;
  - a nuvem se dissipa em 0,6 s;
  - a perna sobe em 3,0 s e o chapéu cai em 3,25 s;
  - para a nuvem não cobrir o rosto, a passagem foi para (760, 760) e o Téo para x 470, sem `alcanceAutomatico`.
- **Cena 7:** ele não sorri. Desenha com o rosto neutro, espera e termina encarando a maçã, sério e parado (fala 4
  por cima).
- **Cena `fim`:** corte seco para a tela escura (`pretoEm` 0) com o "FIM" no meio.

### Revisão da v3 (08/12/2026)
- **Rastro sobre o rosto (1257 a 1290):** a `NuvemBriga` agora se desenha em duas partes (`parte`). Os
  braços-fantasma e as linhas de velocidade ficam **atrás** do Téo; as bolotas e os farelos, na frente.
- **Contador no plano dos pés (quadro 669):** `hq.contador.ocultar` esconde o contador nesse corte (22,3 a 23,6 s
  do episódio).
- **Ícone do lápis em "1 mm":** `hq.contador.semPontaEm` tira a ponta do ícone em 31,4 s, junto com o toquinho.

### "FIM?" (08/12/2026)
- Na cena `fim`, 0,7 s depois da última letra do "FIM", entra um **"?"** com pop de HQ, ficando "FIM?". A mola
  passa do ponto e volta, há um tremidinho e sete linhas de impacto curtas.
- É a mesma fonte e a mesma cor do texto do recordatório.
- Campos novos e opcionais no `Recordatorio`: `interrogacaoEm` (1,35 s da cena) e `interrogacao`, com a posição
  relativa à caixa (dx 132, dy −6), a escala 1,15, o giro de 10°, a mola, o tremido e as linhas.
- O "FIM?" fica 1,65 s na tela antes da vinheta; a duração não mudou (78,5 s).

### Sombra na janela (08/12/2026)
- Na cena 7, logo depois da maçã pronta (risco até 8,4 s), a silhueta de um segurança de chapéu (`SegurancaParado`, a
  mesma da multidão) passa lá fora pela janela. Vai de 9,0 a 10,3 s, de x 640 a 1020, com opacidade 0,2 e
  esmaecendo 0,25 s na entrada e na saída, recortada pela moldura.
- O Téo não reage e a narração não comenta. É antes da fala 4 (11,2 s).
- Campo novo e opcional no `CenaQuarto`: `sombraJanela` {em, ate, deX, paraX, y, escala, opacidade,
  esmaecerSegundos}. A duração não mudou (78,5 s); o corte seco para o FIM é o mesmo.
