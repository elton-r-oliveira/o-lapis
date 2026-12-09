# Ep7: decisões do storyboard

> **Produzido (v1, 08/12/2026)**: `storyboard.json` gerado pelo `gera7.py`, 84 s. Roteiro: `roteiro-ep7.md` (v2). Resumo: `resumo-ep7.md`.

## Plano de cenas (a confirmar na produção)

| # | Cena (`id`) | Lugar | Tempo | Lápis | Borracha |
|---|---|---|---|---|---|
| 1 | `cerco` | corredor da SAÍDA (o do Ep6) | 0–8 s | 3, com pontinha | 40 |
| 2 | `decisao` | close das mãos e do rosto | 8–16 s | 3, com pontinha | 40 |
| 3 | `ultimo-traco` | chão do corredor, com cortes rápidos | 16–36 s | 3 → **1, sem ponta** | 40 |
| 4 | `outro-lado` | a rua dele, à noite, poste aceso | 36–40 s | 1 | 40 |
| 5 | `apaga-caminho` | a rua, olhando a passagem acima | 40–54 s | 1 | 40 → **0** |
| 6 | `silencio` | calçada | 54–60 s | 1 | farelos |
| 7 | `em-casa` | o quarto, a mesa do Ep1 | 60–78 s | toquinho na mesa; lápis comum | — |
| 8 | `fim` + `vinheta` | "FIM" de HQ e vinheta | 78–86 s | lápis comum | — |

Notas:
- O lápis das cenas 1 a 3 é o **toquinho de 3 com pontinha** (`semPonta: false`) que vem do Ep5/Ep6; o último
  traço gasta a ponta e deixa um **toquinho de 1 sem ponta**, que fica na mesa na cena 7.
- O desenho da rua segue a assinatura da série (contorno fecha, vermelho, fervura, vira real); a passagem é um
  retângulo no chão do corredor por onde se vê a rua.
- Na cena 3, um segurança estica a mão para agarrá-lo no instante em que o traço fecha.
- A borracha apaga a borda da passagem com o efeito de apagar (some sem deixar nada, farelos), o mesmo do Ep5/Ep6.
- Na cena 5, um segurança de chapéu tenta descer e puxa a perna de volta; o **chapéu cai** na calçada. Na cena 7 o
  chapéu fica na mesa ao lado do toquinho (prova de que foi real).
- A maçã do fim é desenhada com um lápis comum: contorno a grafite, **sem** vermelho e sem fervura (não ganha vida).
- Narração provisória: narr-1 na cena 2, narr-2 na 3, narr-3 na 5, narr-4 na 7.

## Como ficou (aplicado em 08/12/2026)

| # | Cena (`id`) | Cenário | Início | Duração |
|---|---|---|---|---|
| 1 | `cerco` | `cerco` (corredor → reacao) | 0 s | 8 s |
| 2 | `decisao` | `cerco` (mao → reacao) | 8 s | 8 s |
| 3 | `ultimo-traco` | `cerco` (corredor / chao / corredor / chao / reacao / chao) | 16 s | 20 s |
| 4 | `outro-lado` | `ruaNoite` | 36 s | 4 s |
| 5 | `apaga-caminho` | `ruaNoite` | 40 s | 14 s |
| 6 | `silencio` | `ruaNoite` | 54 s | 7 s |
| 7 | `em-casa` | `quarto` | 61 s | 16 s |
| 8 | `fim` + `vinheta` | `quarto` (recordatório "FIM") + `vinheta` | 77 s / 80 s | 3 s + 4 s |

- **Cena 1:** continua o cerco do Ep6 no instante 4,6 s dele, com `relogioSegundos` 38,2 e as luzes já acesas. O
  passo de todos é `cerco.multidao.passos`.
- **Cena 3:** o chão visto de cima é o plano `chao` (`ChaoCorredor`, com o desenho `rua`):
  - risco de 2,4 a 15,4 s; a moldura é o último traço;
  - o lápis vai de 3 a 1 e perde a ponta em 15,45 s;
  - o braço do segurança chega a um palmo em 15,4 s e recua com o vermelho (15,6 s);
  - a passagem abre em 16,9 s.
- **Cenas 4 a 6:** a passagem fica no alto, à direita do Téo (650, 760). A borracha fecha a passagem em espiral de
  2,8 a 9 s (cena 5) e acaba (40 → 0). A perna sobe em 7,5 s e o chapéu cai em (640, 1690).
- **Cena 7:** a maçã é feita com o lápis comum (160), sem `vida`. O chapéu e o toquinho de 1 ficam na mesa
  (`objetosMesa`).
- **Paleta:** nenhum token novo. A noite é um véu `grafiteEscuro` com a luz do poste em `papel`/`branco`.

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
