# Ep5: decisões do storyboard

> Histórico. O retrato atual está em `resumo-ep5.md`; os números, em `storyboard.json`.

## 07/12/2026: produção pelo `roteiro-ep5.md`
- **Cena 1 em dois planos.** `armario-escuro` reaproveita o close dos olhos entre as frestas (`cenario: armario`)
  sem as sombras passando, para dar o silêncio de "esperou até não ouvir mais nada". `armario-sai` usa o corredor
  3D (`cenario: vigilancia`) **sem** o campo `vigilancia`: câmera normal, de lado, na altura dos olhos, com zoom 1,4
  para os personagens lerem no celular.
- **Corredor 3D sem CCTV**: o campo `vigilancia` agora é opcional; novos campos `travelling` (a câmera anda em x,
  chaves suaves) e `objetos` (o cabide com jaleco e óculos; o jaleco voando que cai amarrotado).
- **Disfarce** é uma opção do boneco (`disfarces: [{de, ate, jaleco, oculos}]`): jaleco branco comprido com contorno
  grafite por cima do moletom (faixa do moletom na abertura, lapelas, bolso com canetas) e óculos redondos que seguem
  o giro do rosto. O cabelo espetado continua aparecendo.
- **Camada de HQ** em qualquer cena (`hq` no storyboard): linhas de foco, painéis, balões de pensamento, balões de
  fala, onomatopeias, BAM e recordatório, nessa ordem, fora da câmera. Componentes novos: `Onomatopeia` (letra por
  letra ou estalo), `BalaoPensamentoHQ` (texto ou desenho de `src/desenhos`, em grafite, nunca na cor mágica),
  `LinhasFoco`, `Recordatorio`.
- **Ponta dos pés**: pose `pontaDosPes` e uma marcha curta e levantada só nessas cenas.
- **Tchauzinho de volta**: o `Perseguidor` ganhou `acenos`.
- **Sorriso de lado** (`sorrisoDeLado`) e pose `ergueLapis` para o gancho.
- **Sala do vidro**: um terceiro segurança e o seguranca-1 sem chapéu; os três foram espalhados (x 180/420/640) para
  ler como três. O balão de pensamento com o martelo entra quando ele olha o toco e o lápis novo (2,95 a 4,5 s).
- **Gancho**: é a mesma sala com todos os eventos passados em tempo negativo (vidro quebrado, porta estourada, martelo
  no chão). Linhas de foco a partir de 3,3 s; ergue o lápis a 4,0 s; congela a 4,75 s (o `impacto` sem tremida) e o
  "CONTINUA..." entra a 5,0 s.
- **Narração**: narr-1 e narr-2 estimadas; narr-3 e narr-4 andaram 24,8 s para o novo início da cena `vidro`.

## 07/12/2026: correções do revisor e pedido do diretor
- **Arrombamento lê sem som**: a câmera vai para a porta antes de ela estourar (plano 18,2 a 18,95 s e para); os três
  seguranças entram correndo pela porta, um depois do outro (19,25 / 19,45 / 19,65 s), e param em x 720/540/360,
  fora do vão escuro.
- **Cortes sem pulo**: o travelling do fim da 1b termina onde a cena 2 começa; o corredor usa uma semente de deriva só
  (`corredor-ep5`). O gancho reaproveita o Téo, os seguranças, a sala e o martelo do `vidro` com todos os tempos
  deslocados de -21,2 s, e a mesma câmera (semente `sala-vidro-ep5`): o primeiro quadro do gancho é o último do vidro.
- **HQ perto de quem reage**: "!" e "VUPT!" logo acima do Téo; "?!" logo acima do segurança e saindo antes do "EI!";
  o balão "EI!" mais baixo, com o rabicho até a cabeça dele.
- **Jaleco de pano**: voa ondulando, com mangas soltas, e cai por cima do segurança (campo `cobre` do objeto jaleco).
- **Cabide mais baixo** (1,5 m): os ganchos não viram chifres atrás da cabeça do Téo.
- **Óculos**: aros maiores e mais finos, o olhar continua lendo.
- **Luminárias** tiradas do corredor do Ep5 (com o zoom saíam cortadas).
- **Balão de pensamento** menor e mais longe da cabeça: as três bolinhas aparecem.
- **Painéis da fuga** (diretor): formato novo `vertical-raio` no PainelHQ (tela dividida por um raio, um desce e
  outro sobe, saem por onde vieram). O Ep4 continua com o formato padrão `faixas`, idêntico.
- **Constantes para o storyboard**: onda da onomatopeia (`onda`), entrada do balão de pensamento
  (`entradaSegundos`), estalo do recordatório (`estalo`), rampa da corrida e virada no PainelHQ (opcionais, com o
  padrão antigo para o Ep4). `acenos` do Perseguidor com as mesmas chaves do Boneco (`inicio`, `fim`,
  `cicloSegundos`, `graus`).

## 07/12/2026: a porta travada com a cadeira (pedido do diretor)
- A `vidro` ganhou 3,6 s no começo: o bloco novo (0 a 4,6 s) troca a entrada antiga (0 a 1 s) e tudo o que vinha
  depois anda 3,6 s (falas 3 e 4 também, para ficarem no mesmo ponto da ação).
- **Cadeira** (`src/components/objetos/Cadeira.tsx`, campo `cadeira` da cena de laboratório): pé de trás no chão,
  `segue` (anda o mesmo que o corpo do Téo enquanto ele empurra), `chaves` (inclina para encaixar), `treme` (repassa
  o tremor da porta) e `quebra` (as peças voam e deitam no chão). Pose nova `empurraCadeira`.
- Primeiro a cadeira seguia a MÃO do Téo; a mão balança com o passo e a cadeira andava o dobro. Passou a seguir o
  corpo (deslocamento da caminhada).
- Ele empurra a cadeira (fica do lado de dentro da sala) em vez de puxar, para não ficar entre a cadeira e a porta.
- Câmera: começa vendo a porta e a cadeira e só depois vai para o enquadramento antigo; um corte de 0,75 s para a
  porta na batida forte mostra a trava segurando. O balão de pensamento some nesse corte.
- O Téo fica em x 640 (antes 560) para não tapar a cadeira; a cabeça do balão de pensamento acompanhou.
- "CRAC!" pequeno no arrombamento; o BAM! fica ~5 s antes.
- O gancho continua idêntico ao último quadro da `vidro`: a cadeira também é deslocada no tempo (peças no chão).

## 07/12/2026: correções do revisor na cadeira
- **Onomatopeias:** no estalo, a palavra inteira encolhe e cresce junta (escala no grupo, em volta do centro da
  palavra), e a saída também; a primeira pose do estalo começa em 0,6 (antes 0,2: letras minúsculas espalhadas).
  No modo "letras" cada letra ainda estala no próprio lugar. Vale para todas as do Ep5 (o Ep4 não usa este componente).
- **CRAC!** subiu para cima da porta (não tapa a cabeça dos seguranças).
- **Pedaços da cadeira:** traço mais grosso (9), grafite escuro, o encosto sai junto com a perna de trás; voam para
  a direita e param na frente, entre os seguranças e o Téo.
- **Batida forte:** a cena ganhou 0,9 s em 8,14 s. A batida (8,1 s) fica no plano aberto: o balão de pensamento
  estoura (o som "pop" junto), o Téo leva um susto (pulinho, cara de medo, suor). Depois um close de verdade da porta
  e da cadeira (zoom 1,7, 8,3 a 9,0 s) com mais uma batida, e a volta com ele ainda assustado.
- **Entrada:** ele entra correndo direto até o lado de dentro da cadeira (passa por ela correndo, em poucos
  quadros), sem andar devagar na frente dela.
- Tirado o segundo "porta-bate" (no começo da `vidro`): a porta bate só no fim da fuga.

## 08/12/2026: Mudança de história (roteiro v2), APLICADA no `storyboard.json` em 08/12/2026
O lápis e a borracha são únicos; sai o lápis novo. O que muda no `storyboard.json` quando o diretor aprovar:

| Cena (`id`) | O que muda |
|---|---|
| `armario-escuro`, `armario-sai`, `disfarce`, `fuga` | Nada. |
| `vidro` (renomear para `testes`) | Mantém a porta travada com a cadeira (0 a ~4,6 s), a batida forte com o close da porta e o arrombamento com os três (CRAC!). **Sai:** redoma, pedestal, lápis novo flutuando, balão de pensamento com o martelo, desenho do martelo torto (`martelo`), `bam` do vidro, toco indo a 3. **Entra:** cenário "sala de testes" (bancadas, prancheta, objetos de teste em grafite), a **borracha** na mesa com a etiqueta "NÃO USAR" (objeto novo), ele pega e lê, o **borrão de grafite** na parede perto da porta, a esfregada ("FSSSH", farelos), o **buraco do tamanho de uma mão** com o corredor e um segurança espiando do outro lado ("?!"). Falas 3 e 4 novas. |
| `gancho` | Mesma ação; ele ergue o **toco (25) numa mão e a borracha (94) na outra**. Tirar o lápis 220. |
| `vinheta` | Lápis 220 → toco **25 sem ponta**. |

Continuidade: lápis **25 sem ponta** o episódio inteiro (não é usado); borracha **100** na mesa → **94** depois do borrão.
Componentes novos previstos: `objetos/Borracha` (com `tamanho` 0 a 100 e etiqueta opcional), efeito de apagar
(área apagada some com borda limpa + farelos), cenário `SalaTestes`. Narração: `timestamps.json` com as falas 3 e 4 novas.

### Como ficou (aplicado em 08/12/2026)
- Gerador novo `gera5.py` (o antigo guardado como `gera5-antes-borracha.py`, na scratchpad). Cenas 1 a 3 idênticas
  (pixels iguais aos de HEAD).
- `vidro` → **`testes`** (22,9 s, antes 25,7 s): a trava com a cadeira (0 a 4,6 s) igual; `sala.testes` (bancada,
  objetos de teste, prancheta, régua, mesinha, `borrao` em 3,2 s); a borracha (`borracha.naMesa` até 8,9 s,
  `naMao` direita depois, `etiqueta`); o toco passa para a mão esquerda (`teo.objetoNaMao` + `tocoNaMao`); lê
  (9,2 a 12,3 s, close), dá de ombros (12,4 s); esfrega o borrão (`apagados[0]`, 14,8 a 16,2 s, FSSSH, farelos,
  100 → 94); o segurança espia pelo buraco (`espia`, 16,45 a 17,7 s, "?!"); batida forte 18,4 s e close da porta
  18,6 a 19,3 s; recua; CRAC! em 20,9 s; os três entram (pés em y 1690/1660/1630).
- `gancho`: igual, com o buraco da parede, a borracha e o toco; pose final `ergueTocoEBorracha`.
- `vinheta`: toco 25 sem ponta.
- Narração: falas 3 (34,7 s) e 4 (42,2 s) novas no `timestamps.json` (mesma estimativa provisória).
- Total: **60,1 s** (antes 62,9 s).

### Revisão de 08/12/2026 (aplicada)
- Borrão e buraco em (1050, 1270) (antes 720, 1170), escala 0,85; nascem no toque da palma direita na parede
  (`teo.alcances[0]`, 4,45 a 5,05 s; `borrao.em` 4,6 s). O Téo para em x 885 depois de travar (`TEO_PARADO`), esfrega
  de x 885, e recua para x 1250 (19,35 a 20,1 s). Bancada x 1170 a 1600.
- `apagados[0]`: zigue-zague de 8 pontos cobrindo a elipse `forma` (1061, 1261, 54×70, `espessuraPx` 12), pincel
  27×24; `corredor.rodapeY` 1301. Espia em (1054, 1575).
- Passo para trás depois de ler (12,3 a 12,6 s, até x 960); `OMBROS` 12,7 s.
- Suor zerado até a batida forte (18,35 s). "CRAC!" em 20,95 s.
- Câmera do fim da cena 4 `(740, 1390, 0,8)`; gancho termina em `(900, 1250, 0,88)`; linhas de foco centradas em
  (850, 850).
- `sala` sem os campos da vitrine (o tipo `SalaVidroStoryboard` agora os tem opcionais). Pose `batePalmas`.
- Duração igual: 60,1 s (1803 quadros); cenas nos mesmos quadros.

## 08/12/2026: v3 (a borracha volta para a redoma), APLICADA no `storyboard.json`
- Gerador `gera5.py` (a v2 guardada como `gera5-v2-borracha.py`, na scratchpad). A cena `testes` é montada da v1
  (sala do vidro com a trava): pedestal, redoma, cacos, `martelo`, `impacto`, `bam` e o balão `pensa-martelo` voltam;
  o `lapis` novo e o `areaRisco` saem da `sala`.
- `sala.conteudo` (novo no `SalaVidro`): `borracha` {tamanho 100, escala 0,75} no suporte (40 px), `etiqueta`
  {escala 1,35, dx 70} pendurada na placa, `retiradaEm` 26,45 s. `sala.testes` sem `mesa`; bancada em x 1520 a 1950.
- Tempos (s da cena): palma 4,45; batidas 5,2/5,6; anda até a redoma 7,0 a 8,2; lê 8,6 a 11,8; ombros 12,0; volta
  para x 560 12,8 a 13,9; olha o toco 14,1; balão 14,4 a 16,0; risco 16,3 a 20,3 (25 → 3); "ih" 20,4 a 21,2; vida 20,7;
  real 21,4; anda até a redoma 23,0 a 24,0; ergue 24,15; marretada 24,9; BAM 25,166 (contato do martelo com o vidro); larga 26,0; pega 26,45; anda até
  a parede 27,4 a 28,6; esfrega 28,9 a 30,3; espia 30,55 a 31,8; batida forte 32,5; close 32,7 a 33,4; recua 33,45 a
  34,2; estoura 35,0 (CRAC! 35,05); fim 37,0.
- Mãos: o `objetoNaMao` (esquerda) é o do martelo (de 22,12 s até largar); o toquinho vai para a esquerda em
  26,45 s com `tocoNaMao` {comprimento 3, em, escala 1,6, anguloGraus 70} (a cena compensa a escala/giro do
  `objetoNaMao` do martelo). Com `martelo` na cena, o `CenaLaboratorio` usa o `objetoNaMao` para o martelo mesmo com
  `tocoNaMao`.
- Gancho: copia também o `martelo` (no chão). Vinheta: toquinho de 3.
- Total: **74,2 s (2226 quadros)**; testes 37,0 s; gancho começa no quadro 1866.

### Revisão da v3 (08/12/2026)
- `PontaLapis.corpoMinimo` 3; `lapisNaMao.escala` e `martelo.desenho.lapis.escala` 1,5; `lapisNaMao.trocas[].escala`
  (opcional, novo); pausas da mão = só o risco.
- `martelo.desenho.x` 925; `objetoNaMao.atras` 24,15 a 24,9; `teo.maoEsquerdaNaFrente` 24,9 a 26,0; BAM = marretada +
  0,266 s (8 quadros, medido no render).
- Plano novo da câmera no "ih": (720, 1160) zoom 2,2 → (730, 1160) 2,3, de 20,4 a 21,2 s.
- `sala.testes.prancheta.y` 820; `tocoNaMao.escala` 1,6.
- Geradores: `desloca` não mexe em `medidas`; gancho com `teo.suor.relogioSegundos` = duração da cena 4.

### Segunda revisão da v3 (08/12/2026), aplicada (os tempos acima desta seção são da versão anterior)
- **Durações novas:** Ep5 **76,5 s (2295 quadros)**; cena 4 `testes` 39,3 s (25,2 a 64,5 s); gancho de 64,5 s
  (quadro 1935) a 72,5 s; vinheta 72,5 s (quadro 2175). Fala 4 em 58,6 a 63,02 s.
- **Desenho do martelo** (escala 0,4, em (850, 1492), lápis inclinado para dentro, −30°): fica ao alcance da mão,
  ele risca de pé (só dobra um pouco os joelhos no cabo), sem se inclinar e longe da cabeça.
- **Toco na mão:** começa no tamanho da cena 3 (0,5) e cresce aos poucos (1,1 s) na volta para o meio da sala
  (12,8 s), até 1,5. A pegada cresce junto (a mão na madeira apontada, como no lápis do desenho). Toquinho de 3 em pé
  na mão no close do "ih". No gancho, o toquinho na mão esquerda aponta para cima e para fora (`anguloGraus` 140),
  longe do buraco e da prancheta.
- **Marretada pelo lado:** ele vai para a **direita** da redoma (x 1822; anda de 23,0 a 25,2 s), ergue o martelo
  pelo lado do ombro (pose nova `ergueMarteloLado`, 25,35 s) e golpeia para a esquerda (`marretadaLado`, 26,1 s):
  o braço não passa na frente do rosto nem atrás da cabeça. **BAM em 26,166 s**, no quadro em que o martelo encosta
  no vidro (o golpe vem pela direita: `sala.impacto` dx +110). Larga o martelo (27,2 s; no chão em (1620, 1795)),
  volta para a esquerda da redoma (27,2 a 28,7 s) e pega a borracha (28,75 s).
- Depois, iguais em relação à pega: parede 29,7 a 30,9; esfrega 31,2 a 32,6; espia 32,85 a 34,1; batida forte 34,8;
  close 35,0 a 35,7; recua 35,75 a 36,5; estoura 37,3 (CRAC! 37,35); fim 39,3.

### Terceira revisão da v3 (08/12/2026), aplicada
- **Martelo torto:** desenho novo `marteloTorto` (`src/desenhos/martelo.ts`: cabeça desigual, anéis tortos, cabo
  curto, inclinado e curvo; o `martelo` do Ep4 não mudou). O objeto real (`MarteloForma` com `forma: "torto"`) tem a
  **mesma silhueta** e o **mesmo tamanho** do desenho (escala 0,5 no desenho e na mão; `destacarEscala` 1,0): ele não
  cresce ao virar real. Storyboard: `martelo.forma = "torto"`. Desenho em (880, 1420).
- **Ponta no traço:** com `lapis.pontaNoTraco` (novo, opcional), a madeira lascada do lápis cego encosta no traço
  (antes a ponta ficava ~50 px antes).
- **Close do "ih":** o toquinho fica inteiro para fora da mão, na ponta dos dedos (ponteira, corpo e madeira lascada
  à mostra).
- Contato com o vidro conferido no render com o martelo novo: continua no quadro do BAM (26,166 s da cena; quadro
  1541 do episódio). Durações iguais à segunda revisão (Ep5 76,5 s).
