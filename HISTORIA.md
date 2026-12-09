# O Lápis (título de trabalho)

Premissa completa e decisões em aberto: `premissa-historia.md`.
Resumo: um homem comum acha um pacote na rua com um lápis dentro. Tudo o que ele
desenha ganha vida. Pessoas passam a persegui-lo para tomar o lápis; ele escapa
usando os próprios desenhos, até ficar encurralado. No laboratório (ep. 5) ele acha a
**borracha**: o lápis e a borracha são ÚNICOS (só existe um de cada). A série fecha no ep. 7,
com final fechado (mudança de história de 08/12/2026, ver `roteiro-ep5/6/7.md`). 3 a 4 episódios de 30 a 40 s,
cada um termina em cliffhanger.

## Estilo visual (regras fixas)

1. **Paleta** (tokens de `src/estilo/paleta.ts`, nunca hex):
   - Mundo: `papel` (fundo) e `papelSombra`; traços e formas em `grafiteClaro`,
     `grafite`, `grafiteEscuro`.
   - Personagens: cabeça `branco` com contorno `grafite`; roupa em tons de grafite.
   - Mágico: `magico` / `magicoEscuro` (VERMELHO, a cor viva da série) SÓ no que o lápis cria.
     Nada do mundo comum usa essa cor. É assim que o espectador reconhece o mágico.
   - Real: `realVermelho`, `realVermelhoEscuro`, `realVermelhoClaro`, `realFolha`
     e, por dentro, `realPolpa`, `realPolpaSombra`, `realMiolo`, `realSemente`
     SÓ no objeto de verdade em que um desenho se transforma (ex.: a maçã). É a
     única exceção ao mundo cinza: a cor "de verdade" marca o que o lápis tornou real.
     Outros objetos reais usam os seus tokens `real*`: a casca de banana (`realAmarelo*`, ep. 2), a porta e o
     martelo de madeira (`realMadeira*`, eps. 3 e 4), e o tobogã de tubo de plástico amarelo (`realAmarelo*`, ep. 6 v1; a
     abertura escura do tubo usa `grafiteEscuro`; sai com a mudança de história de 08/12/2026).
     O objeto real é real também por dentro (a maçã mordida mostra polpa, miolo e
     sementes, nunca papel).
   - Outro mundo (ep. 3): as **salas amarelas** (estilo "backrooms", o outro lado da porta,
     `SalasOliva`) usam só os tokens `salasOliva*`. É a ÚNICA exceção às regras 2 e 6: o único lugar
     da série que NÃO parece desenhado. Ali pode degradê (escuro com a distância, sombras suaves nas
     quinas e no pé das paredes), granulado e vinheta de VHS (filtro), desfoque só no que passa colado na
     lente (o vulto da entidade) e o brilho (halo) do sorriso no escuro, e o cenário não tem traço de
     lápis. Os degradês são a mesma cor do token com opacidades diferentes (nenhum hex fora da paleta).
     O vermelho continua só no que o lápis criou (a porta); os únicos traços de lápis ali são X e
     setas riscados nas paredes, que alguém deixou (uns recentes, outros velhos e apagados).
     Ep. 4: o **contorno de fita azul** (`salasOlivaFitaAzul`) numa parede lisa, um retângulo sem batente
     nem maçaneta, é o único azul do episódio; quem atravessa o contorno passa pela parede ("noclip").
   - Do outro lado (ep. 4): as **piscinas** (`PiscinasOliva`, tokens `piscina*`): mesma exceção das salas
     amarelas (não parece desenhado, sem traço de lápis), mas CLARO e silencioso: azulejo branco, água parada quase
     sem cor (verde-água bem pálido, nunca azul), reflexos da luz na água. Sem VHS.
   - Impacto de HQ (ep. 4): o **"BAM!"** (`efeitos/Bam`, tokens `hq*`) é um efeito gráfico de impacto,
     a ÚNICA coisa fora do mundo de grafite que não foi criada pelo lápis: letras amarelas com contorno
     grosso, explosão vermelha recortada, retícula de pontinhos, animação "nos dois" e cores desalinhadas.
     Dura menos de 1 s e só aparece num golpe que o storyboard pedir.
   - Câmera de vigilância (ep. 4, aprovado pelo diretor em 07/12/2026): a imagem vista pelas câmeras de
     segurança (`efeitos/CameraVigilancia`) é exceção à regra 2. Por cima do mundo desenhado, que continua
     no traço de lápis, pode ter vinheta em degradê, linhas de varredura, granulado, faixa rolando, chiado no
     corte, imagem picotada (poucos quadros por segundo) e textos de câmera (nome, REC, data e hora) em fonte
     monoespaçada. Sem vermelho: a bolinha do REC é clara.
   - Camada de HQ (ep. 4, aprovada pelo diretor em 07/12/2026), desenhada POR CIMA da imagem (fora da câmera):
     - a onomatopeia de impacto (`efeitos/Bam`) aceita qualquer texto: "TÓIN!" na trombada dos seguranças
       (ep. 4); o "BAM!" do martelo volta no ep. 5 (v3: quebra a redoma da borracha). O visual é o mesmo, descrito acima, e vale para trombadas
       e golpes cômicos;
     - o **balão de fala** (`balao/BalaoFala`): branco com contorno de grafite no traço de lápis, rabicho em
       quem fala e letras de HQ em caixa alta (fonte Bangers). É para falas curtas de personagem na tela,
       como "PEGUEM ELE!" e "AI...";
     - os **painéis de HQ** (`efeitos/PainelHQ`): faixas diagonais com borda grossa que deslizam sobre a cena
       sem cortá-la, mostrando ao mesmo tempo um close de cada lado (o Téo fugindo, os seguranças atrás),
       com linhas de velocidade em grafite. Dentro deles vale o mundo normal (papel e grafite).
     - (ep. 5, aprovados pelo diretor em 07/12/2026) a **onomatopeia pequena** (`efeitos/Onomatopeia`, sem a
       explosão: "NHÉÉÉC", "TIP...", "VUPT!", "?!", "!"), o **balão de pensamento** (`balao/BalaoPensamentoHQ`,
       nuvem com bolinhas, com texto ou um desenho limpo dentro), as **linhas de foco** de mangá
       (`efeitos/LinhasFoco`, convergindo para o rosto num momento de decisão) e o **recordatório**
       (`efeitos/Recordatorio`, caixa de HQ com "CONTINUA..." no gancho do fim do episódio).
     Cores: só `branco`, `papel` e grafites (o vermelho fica restrito à explosão `hq*` da onomatopeia).
   - Disfarce (ep. 5): o Téo pode vestir o **jaleco e os óculos redondos** dos cientistas (`disfarces` no Boneco);
     o cabelo espetado continua aparecendo, para o espectador sempre saber que é ele.
   - **A borracha** (ep. 5 a 7, mudança de história de 08/12/2026): objeto ÚNICO, como o lápis, do mundo comum (não
     foi criada pelo lápis): borracha retangular `branco` com contorno `grafite`, lado em `papelSombra`, pontas
     gastas e arredondadas. Não precisa de token novo: é branca justamente para não usar a cor mágica nem a real.
     No ep. 5 vem com uma etiqueta de papel presa por barbante: "NÃO USAR".
     - **O que ela apaga some de verdade, sem deixar nada**: a área esfregada desaparece com a borda limpa (sem
       rasgo, sem pó, sem traço) e aparece o que estava atrás (o corredor atrás da parede, o escuro debaixo do chão).
       Nada de vermelho nem de fervura: apagar não é mágica que "nasce", é só sumir.
     - Ao esfregar: farelos pequenos `branco`/`papelSombra` caindo e a onomatopeia "FSSSH" quando o storyboard pedir.
     - **Ela encolhe a cada uso, e apagar algo grande gasta mais**, igual ao lápis. O tamanho é continuidade entre
       cenas e vem do storyboard (`borracha.tamanho`, de 100, nova, a 0, acabou).
2. **Formas chapadas**: cor lisa, sem gradiente, sem textura, sem sombra realista,
   sem filtros SVG. O ar de "desenhado" vem só do traço.
   Exceção, objeto real: volume com 3 tons chapados (sombra, base, luz) e um
   reflexo pequeno em `branco`; sombra chapada no chão em `papelSombra`;
   sem contorno de lápis e sem fervura.
3. **Personagem principal**: boneco 2D simples, estilo "stick" ilustrado. Cabeça
   redonda branca com contorno de grafite; moletom e calça sem detalhes; braços e
   pernas finos. O CORPO É SEMPRE O MESMO: proporções fixas em
   `src/components/boneco/proporcoes.ts`, nunca alteradas por cena. Só o ROSTO muda.
   Cabelo: peça separada da cabeça, três pontas curtas e espetadas de tamanhos
   diferentes, levemente penteadas para o lado, `grafiteEscuro` chapado com o
   mesmo contorno da cabeça. Movimento secundário: segue a cabeça com 2 a 4
   quadros de atraso e mola pouco amortecida; balança no susto e no quique da
   corrida. Em cena parada (sem movimento da cabeça, idle 0), fica imóvel.
4. **Rosto**: olhos, sobrancelhas e boca são peças separadas, cada uma com estados
   trocáveis (ver `src/components/boneco/rosto/`), sempre legíveis em tela de celular.
   Troca de estado é rápida (3-4 frames, sem corte seco) e acontece ANTES da fala.
   O boneco pisca em intervalos irregulares com semente fixa.
5. **Perseguidores**: o mesmo boneco com figurino de sobretudo e chapéu, SEM rosto.
   Um único modelo repetido (no ep. 4 também são os seguranças do laboratório).
   **Cientistas** (ep. 4, `Cientista`): a mesma figura, de jaleco `branco` e óculos, SEM rosto e sem chapéu.
6. **Cenário**: poucos objetos, só o que importa para a história, em grafite.
7. **Movimento**: rápido, com antecipação, mola e acompanhamento; sempre termina
   ANTES da palavra correspondente da narração. Esticar e achatar em impactos e sustos.
   Exceção: idle (respiração, balanço, olhar) é lento e contínuo. Tempos e amplitudes
   vêm do storyboard; cena "imóvel" = amplitudes 0 no storyboard, nunca fixo no componente.
8. **Câmera**: nunca parada, mas o movimento é SUTIL e LENTO (deriva de poucos px,
   rotação de fração de grau, aproximações longas). Nada de tremida ou corte de
   zoom brusco, exceto se o storyboard pedir num momento de impacto.

## Assinatura da série
- O traço sendo riscado na tela, aparecendo aos poucos, com a ponta do lápis
  acompanhando (`src/components/traco/`).
- Desenhos mágicos "tremem" de leve (linha que ferve, poucos quadros por segundo);
  o mundo de grafite NÃO treme.
- Quando um desenho ganha vida: contorno fecha → preenchimento `magico` entra →
  estalo de esticar/achatar → começa a piscar e se mexer.
- O contorno do desenho mágico continua `grafiteEscuro` (é o traço do lápis); o
  vermelho é só o preenchimento chapado. Olhos desenhados são preenchidos com a cor do traço.
- Desenho que vira objeto de verdade (ex.: a maçã do ep. 1): o traço fecha →
  o vermelho entra e o traço ferve (o instante da magia) → o desenho some do papel
  e o objeto real salta da folha, levanta do plano do papel até ficar em pé e
  pousa com um achatamento elástico. Sem olhos, sem rosto: é só uma coisa real.
- O lápis tem um comprimento que diminui a cada uso: é continuidade entre cenas e
  vem sempre do storyboard (`lapis.comprimento`). A borracha também (`borracha.tamanho`).
- Não há apontador nem lápis reserva: o toco cego de 25 do ep. 4 gasta quase tudo no martelo do ep. 5 (fica com
  3, com uma pontinha: madeira apontada e grafite, o corpo mínimo) e esse toquinho é o mesmo até o último traço do ep. 7, que o gasta até sumir.
- Som: lápis riscando acompanha os traços.
