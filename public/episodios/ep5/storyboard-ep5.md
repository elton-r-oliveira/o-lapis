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
