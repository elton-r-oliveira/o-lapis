import type { FormaMartelo } from "./desenhos/martelo";
import type { CadeiraStoryboard } from "./components/objetos/Cadeira";
import type { Trajeto } from "./animacao/trajeto";
import { staticFile } from "remotion";
import {
  carregarTimestamps,
  ehRefPalavra,
  Momento,
  PalavraTempo,
  segundosDaPalavra,
} from "./animacao/timestamps";
import type { BonecoStoryboard } from "./components/boneco/Boneco";
import type { CameraStoryboard } from "./components/camera/Camera2D";
import type { RuaStoryboard } from "./components/cenarios/Rua";
import type { PacoteStoryboard } from "./components/objetos/Pacote";
import type { TituloStoryboard } from "./components/tela/Titulo";
import type {
  FolhaStoryboard,
  MesaStoryboard,
} from "./components/cenarios/Mesa";
import type { JanelaStoryboard } from "./components/cenarios/Janela";
import type { PerseguidorStoryboard } from "./components/personagens/Perseguidor";
import type { RealStoryboard } from "./components/objetos/MacaReal";
import type { LapisMesaStoryboard } from "./components/objetos/LapisMesa";
import type { DesenhoStoryboard } from "./components/traco/Desenho";
import type { NomeDesenho } from "./desenhos";
import type { SkateStoryboard } from "./components/objetos/SkateReal";
import type { BananaRealStoryboard } from "./components/objetos/BananaReal";
import type { BalaoPensamentoStoryboard } from "./components/balao/BalaoPensamento";
import type { InterrogacaoStoryboard } from "./components/balao/Interrogacao";
import type { PosteStoryboard } from "./components/cenarios/Poste";
import type { CarroStoryboard } from "./components/cenarios/Carro";
import type { PortaStoryboard } from "./components/cenarios/Porta";
import type { MuroObraStoryboard } from "./components/cenarios/MuroObra";
import type { BecoStoryboard } from "./components/cenarios/Beco";
import type { PortaParedeStoryboard } from "./components/cenarios/PortaParede";
import type { PovStoryboard } from "./components/cenarios/PovBeco";
import type {
  CameraSalas,
  SalasOlivaStoryboard,
  VhsStoryboard,
} from "./components/cenarios/SalasOliva";
import type { VultoStoryboard } from "./components/cenarios/VultoSalas";
import type { PiscinasStoryboard } from "./components/cenarios/PiscinasOliva";
import type { ChaveCameraSalas } from "./animacao/chavesCamera";
import type { VinhetaStoryboard } from "./components/vinheta/Vinheta";
import type { FolhaVentoStoryboard } from "./components/cenarios/FolhaVento";
import type { GatoStoryboard } from "./components/personagens/Gato";
import type { PassaroStoryboard } from "./components/personagens/Passaro";
import type { PedestreStoryboard } from "./components/personagens/Pedestre";
import type { LaboratorioStoryboard } from "./components/cenarios/Laboratorio";
import type { SalaVidroStoryboard } from "./components/cenarios/SalaVidro";
import { CamaraTesteStoryboard } from "./components/cenarios/CamaraTeste";
import { SalaControleStoryboard } from "./components/cenarios/SalaControle";
import type { CientistaStoryboard } from "./components/personagens/Cientista";
import type { MarteloStoryboard } from "./components/objetos/MarteloReal";
import type { ApagadoStoryboard } from "./components/efeitos/Apagado";
import type { MuralStoryboard } from "./components/cenarios/Mural";
import type { CercoStoryboard } from "./components/cenarios/CorredorCerco";
import type { ChaoStoryboard } from "./components/cenarios/ChaoCorredor";
import type { RuaNoiteStoryboard } from "./components/cenarios/RuaNoite";
import type { PassagemStoryboard, MaoAbertaStoryboard } from "./cenas/CenaRuaNoite";
import type { ObjetosMesaStoryboard } from "./components/objetos/ObjetosMesa";
import type { BamStoryboard } from "./components/efeitos/Bam";
import type { ImpactoStoryboard } from "./animacao/impacto";
import type { CorredorStoryboard } from "./components/cenarios/CorredorVigilancia";
import type { VigilanciaStoryboard } from "./components/efeitos/CameraVigilancia";
import type { InteriorArmarioStoryboard } from "./components/cenarios/InteriorArmario";
import type { BalaoFalaStoryboard } from "./components/balao/BalaoFala";
import type { CamadaHQStoryboard } from "./components/efeitos/CamadaHQ";
import type { PainelHQStoryboard } from "./components/efeitos/PainelHQ";

// Storyboard de um episodio: public/episodios/<ep>/storyboard.json.
// Os tipos abaixo sao o storyboard JA RESOLVIDO: todo Momento vira numero
// (segundos relativos ao inicio da cena). No JSON, onde o tipo diz `number`
// para um instante, pode vir uma referencia a palavra (ver animacao/timestamps).

type CenaBase = {
  id: string;
  duracaoSegundos: number;
  camera: CameraStoryboard;
  /**
   * Entrada da cena. Padrao: corte seco. "dissolver": esta cena aparece por
   * cima da anterior em `segundos` (a anterior continua andando por baixo).
   * Nao muda o tempo de nenhuma cena: a sincronia com a fala fica igual.
   */
  transicao?: { tipo: "dissolver"; segundos: number };
  /**
   * Efeitos sonoros RESERVADOS (ainda nao ha sistema de SFX: nada toca).
   * Ficam no storyboard com o instante amarrado a palavra para a mixagem.
   */
  sons?: SomStoryboard[];
  /**
   * false = cena desligada: sai do episodio (nao conta no tempo). So para cenas
   * sem fala, como a vinheta final.
   */
  ativa?: boolean;
  /**
   * Avanco rapido de fita (VHS): de `de` a `ate` (segundos do CONTEUDO da
   * cena, os mesmos de planos, caminhadas etc.) tudo passa `velocidade` vezes
   * mais rapido, com o efeito de fita sendo adiantada por cima. A cena fica
   * mais curta na tela: (ate - de) * (1 - 1/velocidade) segundos a menos.
   */
  avancoRapido?: AvancoRapidoStoryboard;
  /**
   * Camada de HQ por cima da cena (ep. 5): onomatopeias, baloes de fala e de
   * pensamento, linhas de foco, paineis, BAM e recordatorio, no tempo da cena.
   */
  hq?: CamadaHQStoryboard;
  /**
   * Relogio dos ciclos continuos (deriva da camera, respiracao, piscar): o
   * instante do episodio em que esta cena "comeca" para eles. Padrao: o inicio
   * real da cena. Serve para continuar um plano de OUTRO episodio sem pulo
   * (ep. 6 abre no ultimo quadro do ep. 5: o relogio do ep. 5 naquele quadro).
   */
  relogioSegundos?: number;
};

export type AvancoRapidoStoryboard = {
  de: number;
  ate: number;
  velocidade: number;
};

/** Duracao da cena NA TELA (com o avanco rapido, menor que duracaoSegundos). */
export const duracaoNaTelaSegundos = (cena: {
  duracaoSegundos: number;
  avancoRapido?: AvancoRapidoStoryboard;
}): number => {
  const a = cena.avancoRapido;
  if (!a) return cena.duracaoSegundos;
  return cena.duracaoSegundos - (a.ate - a.de) * (1 - 1 / a.velocidade);
};

export type SomStoryboard = { em: number; nome: string; nota?: string };

// Papel liso: cena vazia (fundo da serie). Novos cenarios entram na uniao.
export type CenaPapelStoryboard = CenaBase & { cenario: "papel" };

// Rua: parede, calcada, pacote e o Teo (ep. 1, cenas 1 e 2).
export type CenaRuaStoryboard = CenaBase & {
  cenario: "rua";
  rua: RuaStoryboard;
  /** Pacote encostado na parede (ep. 1); ausente = rua sem pacote. */
  pacote?: PacoteStoryboard;
  teo: BonecoStoryboard;
  /** Titulo fixo na tela (fora da camera). */
  titulo?: TituloStoryboard;
  /** "?" de duvida acima da cabeca do Teo (na frente dele, dentro da camera). */
  interrogacoes?: InterrogacaoStoryboard[];
  /**
   * Vida na rua (todos opcionais). Pedestres: silhueta chapada sem rosto, na
   * altura do Teo, na mesma calcada, ATRAS dele.
   */
  pedestres?: PedestreStoryboard[];
  gatos?: GatoStoryboard[];
  postes?: PosteStoryboard[];
  passaros?: PassaroStoryboard[];
  folhasVento?: FolhaVentoStoryboard[];
  /** Carros passando no asfalto (o mais perto da camera). */
  carros?: CarroStoryboard[];
  /** Porta na parede (casa do Teo, ep. 2). */
  porta?: PortaStoryboard;
  /** Muros baixos de obra na calcada (ep. 2, fim da rua). */
  muros?: MuroObraStoryboard[];
  /** Perseguidores na calcada, atras do Teo (lista de tras para a frente). */
  perseguidores?: PerseguidorStoryboard[];
  /**
   * Desenhos riscados na rua (ex.: na parede). `maoDoTeo`: o Teo risca com a mao
   * direita da tela (a mao vai ate o lapis e o lapis da mao some enquanto risca).
   * Um nome que nao esta no catalogo nao desenha nada (peca ainda por fazer).
   */
  desenhos?: {
    nome: string;
    config: DesenhoStoryboard;
    maoDoTeo?: boolean;
    /** true = no chao NA FRENTE do Teo (mais perto da camera): desenhado por cima dele. */
    naFrente?: boolean;
  }[];
  /** Cascas de banana reais (saem de um desenho no chao, na frente do Teo). */
  bananas?: BananaRealStoryboard[];
  /** Skate real (sai de um desenho na parede; o Teo anda nele). */
  skate?: SkateStoryboard;
  /**
   * Paralaxe: a partir de `desde` a parede (tijolos) passa mais rapido que o
   * Teo: anda `fator` x a distancia que ele percorre, no sentido contrario.
   */
  paralaxe?: { desde: number; fator: number };
};

// Quarto do Teo (ep. 1, cenas 3 a 6): parede com janela, mesa, folha. As pecas
// opcionais ligam/desligam por cena: o desenho sendo riscado (e a magia), a
// maca real (na mesa, na mao, mordida), o lapis deitado (que encolhe), o
// perseguidor na janela e o corte para a tela escura.
export type CenaQuartoStoryboard = CenaBase & {
  cenario: "quarto";
  mesa: MesaStoryboard;
  folha: FolhaStoryboard;
  janela: JanelaStoryboard;
  /** Na janela, la fora (coordenadas do palco). null/ausente = rua vazia. */
  perseguidor?: PerseguidorStoryboard | null;
  /** Varios perseguidores na janela (ep. 2); lista de tras para a frente. */
  perseguidores?: PerseguidorStoryboard[];
  /** Desenho riscado na folha; a mao direita do Teo segue a pegada do lapis. */
  desenho?: { nome: NomeDesenho; config: DesenhoStoryboard };
  maca?: {
    /** Posicao e escala vem do desenho de onde a maca saiu. */
    desenho: DesenhoStoryboard;
    real: RealStoryboard;
    /** A maca sai da mesa e vai para a mao direita do Teo. */
    naMao?: { em: number; deslocamento: { x: number; y: number } };
    /** A partir deste instante a maca esta mordida. */
    mordidaEm?: number;
  };
  lapisMesa?: LapisMesaStoryboard;
  /**
   * Ep. 7: uma sombra de perseguidor (de chapeu) passa la fora, na janela,
   * bem discreta: de `em` a `ate` anda de `deX` a `paraX` (pes em `y`, palco),
   * com `opacidade` baixa; entra e sai esmaecendo em `esmaecerSegundos`.
   */
  sombraJanela?: {
    em: number;
    ate: number;
    deX: number;
    paraX: number;
    y: number;
    escala: number;
    opacidade: number;
    esmaecerSegundos: number;
  };
  /**
   * Ep. 7: o toquinho de 1 e o chapeu deixados na mesa.
 Antes do `em` do
   * toquinho, ele esta na mao direita do Teo (que o leva ate la com `alcances`).
   */
  objetosMesa?: ObjetosMesaStoryboard;
  /** O lapis do desenho so aparece (e a mao so o segue) a partir daqui (ep. 7: ele pega o lapis). */
  lapisDesde?: number;

  teo: BonecoStoryboard;

  /** Balao de pensamento do Teo (na frente de tudo dentro da camera). */
  pensamento?: BalaoPensamentoStoryboard;
  /** Tela escura (grafiteEscuro) a partir deste instante. */
  pretoEm?: number;
};

// Beco sem saida (ep. 2, cena 5): o Teo encurralado, os perseguidores chegando
// devagar e o corte para a tela escura.
export type CenaBecoStoryboard = CenaBase & {
  cenario: "beco";
  beco: BecoStoryboard;
  teo: BonecoStoryboard;
  /** "?" de duvida ou "!" de ideia acima da cabeca (ep. 3). */
  interrogacoes?: InterrogacaoStoryboard[];
  /** Porta riscada pelo Teo na parede que fecha o beco, que vira real (ep. 3). */
  portaParede?: PortaParedeStoryboard;
  /** Perseguidores (a cena ordena pela faixa do chao, `y`). */
  perseguidores?: PerseguidorStoryboard[];
  /** Plano em primeira pessoa de um perseguidor (cobre o quadro na janela dele; ep. 3). */
  pov?: PovStoryboard;
  /** Tela escura (grafiteEscuro) a partir deste instante. */
  pretoEm?: number;
};

// As salas amarelas (ep. 3): o outro lado da porta que o Teo riscou. Cenario
// "foto" em 3D simples, o unico que nao parece desenhado (ver SalasOliva e
// CenaSalas). A cena e uma sequencia de planos de camera.
export type PlanoSalas = {
  /** Inicio do plano (corte seco). O primeiro e 0. */
  em: number;
  /** A camera no inicio do plano (pode girar `yawGraus` e inclinar `pitchGraus`). */
  camera: CameraSalas;
  /** Onde o Teo pisa no inicio do plano (m); dali ele anda em +x. */
  teo: { x: number; z: number };
  /** Fracao do que o Teo anda (desde o inicio do plano) que a camera acompanha em x. */
  acompanhar: number;
  /** A camera vem atras dele: o Teo aparece de costas neste plano. */
  teoDeCostas?: boolean;
  /** Ele se vira de costas neste instante (segundos da cena) e fica assim ate o fim do plano. */
  teoDeCostasEm?: number;
  /**
   * Ele entra (ou sai de) um buraco (indice em `salas.buracos`): a partir desta
   * profundidade so aparece pela abertura, escurecendo ate a chave mais funda de `teoZ`.
   */
  teoBuraco?: { indice: number; aPartirDeZ: number; escuroMax: number };
  /** A camera vai na frente dele (ele vem na direcao dela): de frente, passo em profundidade. */
  teoDeFrente?: boolean;
  /** Profundidade do Teo ao longo do plano (ex.: entrar num buraco). Segundos da cena; entre chaves, suave. */
  teoZ?: { em: number; z: number }[];
  /**
   * Caminho com curvas (em vez de reto em +x): o que ele anda vira distancia ao
   * longo do trajeto, a partir do primeiro ponto (ignora `teo`).
   */
  trajeto?: Trajeto;
  /**
   * Camera de jogo: vai `atrasM` metros atras dele PELO trajeto (nao corta
   * quina), olhando na direcao do trajeto `olharFrenteM` metros a frente dela
   * (na curva, ele vira antes dela). `ladoM`: desloca para a direita da camera
   * (negativo = esquerda). Altura, pitch, foco e centro vem de `camera`.
   */
  cameraJogo?: { atrasM: number; ladoM: number; olharFrenteM: number };
  /**
   * Atravessando uma parede ("noclip"): o plano da parede (`eixo` = valor) e de
   * que lado ela fica (`lado` 1 = coordenada maior que `valor`). O que passa do
   * plano some dentro dela; ele e desenhado por cima do cenario, ja recortado.
   */
  teoAtravessa?: { eixo: "x" | "z"; valor: number; lado: 1 | -1 };
  /** Partes do cenario trocadas so neste plano (ex.: `semTeto`, `nevoa`). */
  salas?: Partial<SalasOlivaStoryboard>;
};

export type CenaSalasStoryboard = CenaBase & {
  cenario: "salas";
  salas: SalasOlivaStoryboard;
  vhs: VhsStoryboard;
  /**
   * O Teo (adesivo 2D no mundo 3D). Sem x/y/escala: a posicao vem do plano.
   * As caminhadas sao em px do boneco (escala 1); `teoAlturaM` diz quantos
   * metros tem o boneco inteiro (o que ele anda vira metros por essa conta).
   */
  teo: Omit<BonecoStoryboard, "x" | "y" | "escala">;
  teoAlturaM: number;
  planos: PlanoSalas[];
  /** Tremores da camera (ex.: um rugido): giro maximo em graus, diminuindo ate o fim. */
  tremores?: { em: number; segundos: number; graus: number; porSegundo: number }[];
  /** Vultos passando colados na camera (por cima do cenario, embaixo do VHS). */
  vultos?: VultoStoryboard[];
  /** Tela escura (grafiteEscuro) a partir deste instante. */
  pretoEm?: number;
};

/**
 * O PORTAL (ep. 4): um plano so, de PERFIL, sem corte. A parede do noclip e
 * vista de lado: uma faixa vertical fina que divide a tela; de um lado A (as
 * salas amarelas), do outro B (as piscinas). O Teo anda de A para B e e
 * desenhado duas vezes, cada copia cortada por um lado da faixa. A camera
 * acompanha de lado e cruza a faixa junto: no fim ela saiu do quadro e sobra
 * so B (o primeiro quadro da cena do outro lado).
 */
export type CenaPortalStoryboard = CenaBase & {
  cenario: "portal";
  salas: SalasOlivaStoryboard;
  piscinas: PiscinasStoryboard;
  /** VHS so do lado de A. */
  vhs: VhsStoryboard;
  teo: Omit<BonecoStoryboard, "x" | "y" | "escala">;
  teoAlturaM: number;
  /** O caminho dele (o que ele anda vira metros ao longo do trajeto). */
  trajeto: Trajeto;
  /**
   * A partir daqui ele ja entrou inteiro na parede e nao e mais desenhado (a
   * camera pode virar para a parede). Ausente: desenhado ate o fim.
   */
  teoSomeEm?: number;
  /** Janelas em que a camera o ve de costas (no perfil: nenhuma). */
  teoDeCostas: { de: number; ate: number }[];
  /**
   * A parede, de lado: o plano `x` (A em x menor, B em x maior), a ponta dela
   * na profundidade `z` (onde ele atravessa) e a espessura. `fita`: o contorno
   * azul visto de lado, um fio na ponta da parede (sutil).
   */
  faixa: {
    /**
     * Eixo da travessia (a normal da parede). "x" (padrao): o plano e `x`, ele
     * cruza na profundidade `z` (teste de perfil). "z": o plano e `z` (A em z
     * menor), ele cruza em `x` (Ep4: o mundo do plano B do contorno-azul).
     */
    eixo?: "x" | "z";
    x: number;
    z: number;
    espessuraM: number;
    /**
     * false = a faixa (escura, desfocada) nao e desenhada: a parede de verdade
     * ja esta nas `salas` (em perspectiva). O recorte dele continua na face de A.
     */
    desenhar?: boolean;
    fita: { alturaM: number; larguraM: number; opacidade: number };
    /** Escurecida (0 a 1) e fora de foco: desfoque em fracao da largura dela na tela. */
    escuro: number;
    desfoque: number;
  };
  /**
   * B aparecendo do outro lado da faixa, por chaves (0 = la ainda sao as salas
   * e a parte dele que passou some na parede; 1 = as piscinas e ele inteiro).
   * Sobe so quando o corpo inteiro passou.
   */
  revelaB: { em: number; valor: number }[];
  /**
   * O outro lado e OUTRA CENA do episodio (ex.: "lab-saida", um
   * `cenario: "laboratorio"`), desenhada no tempo dela (aqui ela ainda esta
   * no passado: tempo negativo) e com a Camera2D dela casada com a camera das
   * salas: a face de saida dela (`camara.paredeTeste.faceX`) fica na reta da
   * face de A e o pe do Teo na mesma altura. O Teo de la e a continuacao do
   * daqui (mesma historia, tempos - o atraso, `x` = o que a conta pede).
   * `aparece`: o lado B da reta deixa de ser parede e vira o outro lugar.
   * `cobreTudo`: depois que ele passou, o outro lugar cobre a tela inteira (o
   * quadro final e o primeiro da cena B, sem corte visivel). Sem `ladoB`: as
   * `piscinas` e `revelaB` (teste antigo).
   */
  ladoB?: {
    cena: string;
    aparece: { em: number; segundos: number };
    cobreTudo: { em: number; segundos: number };
  };
  /** Preenchido ao carregar: a cena B ja resolvida e quanto ela comeca depois desta (s). */
  ladoBResolvido?: { cena: CenaLaboratorioStoryboard; atrasoSegundos: number };
  /** A camera ao longo do plano (chaves suaves, sem parar nelas). */
  cameraChaves: ChaveCameraSalas[];
  /** Centro da projecao na tela (px). */
  centro: { x: number; y: number };
};

// Vinheta final (titulo escrito a lapis). Sem fala: instantes em segundos da cena.
export type CenaVinhetaStoryboard = CenaBase & {
  cenario: "vinheta";
  vinheta: VinhetaStoryboard;
};

// O mundo real de novo (ep. 4, cenas 4 a 6; ver CenaLaboratorio): o
// laboratorio (`lab`) ou a sala do vidro (`sala`).
export type CenaLaboratorioStoryboard = CenaBase & {
  cenario: "laboratorio";
  lab?: LaboratorioStoryboard;
  sala?: SalaVidroStoryboard;
  /** Uma cadeira do mundo real na sala (ep. 5: trava a porta; treme com as batidas da porta da sala, se despedaca). */
  cadeira?: CadeiraStoryboard;
  /** A camara de testes (o Teo sai da parede monitorada; os cientistas atras do vidro). */
  camara?: CamaraTesteStoryboard;
  /** O contracampo: a sala de controle olhando a camara pelo vidro. */
  controle?: SalaControleStoryboard;
  teo: BonecoStoryboard;
  /** true = o Teo so aparece a direita da face de saida (`lab.coluna` ou `camara.paredeTeste`). */
  teoSaiDaColuna?: boolean;
  /** true = o Teo do outro lado do vidro (`controle`): recortado pela janela e pela face da parede. */
  teoAtrasDoVidro?: boolean;
  /** Sai pela porta da `camara`: a partir de `em` sobe ate a linha da parede em `segundos` e o batente direito o esconde. */
  teoSaiPelaPorta?: { em: number; segundos: number };
  /** `atrasDoVidro`: do outro lado do vidro de observacao (recortado pela janela, sob o reflexo). */
  cientistas?: (CientistaStoryboard & { atrasDoVidro?: boolean })[];
  /** Segurancas (o modelo dos perseguidores). */
  perseguidores?: (PerseguidorStoryboard & { atrasDoVidro?: boolean })[];
  /**
   * O martelo: riscado na parede pela mao do Teo (`desenho`, catalogo
   * "martelo"), salta real ate as maos (`real`) e fica entre elas (escala em px
   * do boneco) ate `soltaEm`; depois fica largado em `noChao` (px do palco).
   * `atrasDoCorpo`: intervalos em que o martelo passa atras do corpo (no alto).
   */
  martelo?: {
    /** "torto" (ep. 5): o desenho MARTELO_TORTO e o real com a mesma silhueta. Padrao "reto". */
    forma?: FormaMartelo;
    desenho: DesenhoStoryboard;
    real: MarteloStoryboard;
    escalaNaMao: number;
    atrasDoCorpo?: { de: number; ate: number }[];
    soltaEm?: number;
    noChao?: { x: number; y: number; anguloGraus: number };
    /** Duracao da queda da mao ate `noChao` (padrao 0,3 s). */
    quedaSegundos?: number;
  };
  /** Congela + tremida do impacto (a marretada). */
  impacto?: ImpactoStoryboard;
  /** O "BAM!" de HQ (fora da camera, por cima de tudo). */
  bam?: BamStoryboard;
  /**
   * Eps. 5 e 6: o que a BORRACHA apagou nesta cena (some de verdade, borda
   * limpa). `fundo`: o que aparece no buraco ("corredor" = o outro lado da
   * parede; "escuro" = o vao debaixo do chao). Com `mao`, a mao direita do
   * Teo segue a borracha enquanto ela esfrega.
   */
  apagados?: (ApagadoStoryboard & {
    fundo: "corredor" | "escuro";
    /** "corredor": onde fica o rodape do outro lado (px do palco): abaixo dele, o chao mais escuro. */
    corredor?: { rodapeY: number };
    /** "escuro": a lateral clara do disco entra nos ultimos `lateralSegundos` do apagado (o anel fechando). */
    escuro?: { lateralSegundos: number };
  })[];
  /** Um seguranca espiando de volta pelo buraco da parede (`apagado` = indice em `apagados`). */
  espia?: {
    semente: string;
    apagado: number;
    x: number;
    y: number;
    escala: number;
    em: number;
    ate: number;
    /** Entra e sai de lado (px) em `segundos`. */
    deslizePx: number;
    segundos: number;
    chapeu?: boolean;
  };
  /**
   * A borracha (eps. 5 a 7): `tamanhos` (0..100 no tempo); em cima da mesinha
   * da sala de testes ate `naMesa.ate`; na mao DIREITA do Teo de `naMao.em`
   * (presa ao antebraco como o lapis; `mundo` = o giro e no mundo, nao segue o
   * braco). `etiqueta.ate`: a etiqueta "NAO USAR" ate quando.
   */
  borracha?: {
    tamanhos: { em: number; valor: number }[];
    naMesa?: { ate: number; escala: number; anguloGraus: number };
    naMao?: {
      em: number;
      ate?: number;
      escala: number;
      anguloGraus: number;
      deslocamento: { x: number; y: number };
      mundo?: boolean;
    };
    etiqueta?: { ate: number };
  };
  /** O toco do lapis na mao ESQUERDA (o `teo.objetoNaMao` desenha este lapis). */
  /**
   * O toco na mao esquerda (o `teo.objetoNaMao`), a partir de `em`. `escala` e
   * `anguloGraus` (opcionais) sao os do toco quando o `objetoNaMao` da cena e de
   * outro objeto (ep. 5 v3: o martelo usa a mesma mao antes).
   */
  tocoNaMao?: { comprimento: number; semPonta: boolean; em?: number; escala?: number; anguloGraus?: number };
  /**
   * Ep. 6: o buraco no chao. O anel e um apagado (`anel`, indice em
   * `apagados`); o disco de chao de dentro cai em `disco.caiEm`, e a boca
   * (`x`, `y`, `rx`, `ry`) fica escura. `corrida`: o Teo corre em volta
   * esfregando (o corpo segue a borracha, `pesPx` a frente dela no sentido da
   * corrida). `engole`: quem cai pelo buraco (recortado pela boca), com a pausa
   * de desenho animado (`suspensao`). `chapeu`: um chapeu volta voando do
   * buraco. `pulo`: o Teo pula por cima.
   */
  buraco?: {
    x: number;
    y: number;
    rx: number;
    ry: number;
    anel: number;
    disco: {
      rx: number;
      ry: number;
      espessuraPx: number;
      caiEm: number;
      quedaSegundos: number;
      quedaPx: number;
    };
    corrida?: {
      pesPx: { x: number; y: number };
      transicaoSegundos: number;
      fantasmas: { quantos: number; atrasoSegundos: number; opacidade: number };
      linhas: { quantas: number; comprimentoPx: number; espessuraPx: number };
    };
    engole?: {
      quem: string;
      em: number;
      quedaSegundos: number;
      profundidadePx: number;
      /**
       * Pausa de desenho animado: em `em` o chao some, ele da um pulinho de
       * mola e fica parado no ar `alturaPx` acima de onde estava, chegando
       * `juntar` (0..1) mais perto do centro da boca, com a sombra chapada la
       * no fundo; cai no `em` do engole.
       */
      suspensao?: {
        em: number;
        alturaPx: number;
        subidaSegundos: number;
        juntar: number;
        /** A sombra chapada no fundo ainda aparece ate `sombraSegundos` depois do `em` do engole. */
        sombraSegundos: number;
      };
    }[];
    pulo?: { inicio: number; fim: number; alturaPx: number };
    chapeu?: {
      em: number;
      segundos: number;
      alturaPx: number;
      para: { x: number; y: number };
      voltas: number;
      escala: number;
    };
  };
  /** O polegar do joinha (ep. 6) no lugar do toco, na mao esquerda, de `em` a `ate`. */
  polegar?: { em: number; ate: number; escala: number; anguloGraus: number };
  pretoEm?: number;
};

/**
 * A perseguicao vista pelas CAMERAS DE VIGILANCIA (ep. 4; ver CenaVigilancia):
 * um corredor em perspectiva visto do alto e o efeito de camera de seguranca.
 * Os personagens seguem um `trajeto` no chao (metros); nas caminhadas deles,
 * `deX`/`paraX` sao METROS andados ao longo do trajeto (o passo continua em px
 * do boneco).
 */
/** Objeto no corredor (metros no chao; ver components/cenarios/ObjetosCorredor). */
export type ObjetoCorredor =
  | {
      tipo: "cabide";
      x: number;
      z: number;
      alturaM: number;
      /** O jaleco e os oculos somem do cabide nestes instantes (o Teo pegou). */
      jalecoAte?: number;
      oculosAte?: number;
    }
  | {
      tipo: "jaleco";
      /** Voa de `de` (altura em metros) ate `para` no chao em `segundos`, com arco e voltas. */
      em: number;
      de: { x: number; z: number; alturaM: number };
      para: { x: number; z: number };
      segundos: number;
      arcoM: number;
      voltas: number;
      /**
       * Cai POR CIMA de alguem em vez de ir ao chao: chega a `alturaM` (o alto
       * da cabeca) em `para`, fica cobrindo `segundos` e escorrega ate o chao
       * em `caiSegundos`. `escala`: tamanho do pano (1 = do tamanho do Teo).
       */
      cobre?: { alturaM: number; segundos: number; caiSegundos: number; escala: number };
    };

export type CenaVigilanciaStoryboard = CenaBase & {
  cenario: "vigilancia";
  /** Efeito de camera de seguranca. Ausente = camera normal (ep. 5: outro olhar, sem efeito). */
  vigilancia?: VigilanciaStoryboard;
  corredor: CorredorStoryboard;
  /**
   * Travelling (camera normal, ep. 5): a camera do corredor anda em x
   * (metros) acompanhando a acao; entre as chaves, suave.
   */
  travelling?: { em: number; x: number }[];
  /** Objetos soltos no chao do corredor (ep. 5): o cabide e o jaleco voando. */
  objetos?: ObjetoCorredor[];
  /** Altura do Teo em metros (o tamanho dele na profundidade). */
  teoAlturaM: number;
  /** O seguranca na tela e este tanto maior que o Teo no mesmo lugar. */
  escalaPerseguidor: number;
  /** Sombra chapada (papelSombra) no chao embaixo de cada um. */
  sombraNoChao?: { raioM: number };
  teo?: Omit<BonecoStoryboard, "x" | "y" | "escala"> & {
    trajeto: Trajeto;
    /** So aparece a partir daqui (segundos da cena). */
    desde?: number;
  };
  perseguidores?: (Omit<PerseguidorStoryboard, "x" | "y" | "escala"> & {
    trajeto: Trajeto;
    /** Tremor do corpo (gritando): janelas e amplitude (px na tela). */
    tremores?: { de: number; ate: number; px: number }[];
  })[];
  /** Impacto de HQ (congela a imagem da camera e treme). */
  impacto?: ImpactoStoryboard;
  /** Elementos de HQ por cima da imagem da camera (tempo real). */
  paineis?: PainelHQStoryboard[];
  /** Baloes de fala; `quem` = indice do seguranca que fala (o rabicho segue a cabeca dele). */
  baloes?: (BalaoFalaStoryboard & { quem?: number })[];
  /** Onomatopeia de HQ ("TÓIN!", "BAM!"). */
  bam?: BamStoryboard;
  pretoEm?: number;
};

/** Por DENTRO do armario (ep. 4): escuro, frestas de luz e os olhos do Teo. */
export type CenaArmarioStoryboard = CenaBase & {
  cenario: "armario";
  armario: InteriorArmarioStoryboard;
  pretoEm?: number;
};

/**
 * O mural de experimentos (ep. 6): a parede parada e o Teo com o toco na mao
 * esquerda e a borracha na direita (`borracha`/`tocoNaMao`, como na sala de testes).
 */
export type CenaMuralStoryboard = CenaBase & {
  cenario: "mural";
  mural: MuralStoryboard;
  teo: BonecoStoryboard;
  borracha?: CenaLaboratorioStoryboard["borracha"];
  tocoNaMao?: CenaLaboratorioStoryboard["tocoNaMao"];
  pretoEm?: number;
};

/** O cerco (ep. 6): o corredor comprido, o close da mao e o recordatorio. */
export type CenaCercoStoryboard = CenaBase & {
  cenario: "cerco";
  cerco: CercoStoryboard;
  teo: BonecoStoryboard;
  borracha?: CenaLaboratorioStoryboard["borracha"];
  tocoNaMao?: CenaLaboratorioStoryboard["tocoNaMao"];
  pretoEm?: number;
  /** Ep. 7: o chao visto de cima, para os planos `chao` (o ultimo traco). */
  chao?: ChaoStoryboard;
};

/**
 * A rua do Teo a noite (ep. 7, cenas 4 a 6): ele cai pela passagem, apaga a
 * passagem com a borracha (ela acaba), o chapeu do seguranca cai na calcada, o
 * silencio e o close da mao aberta.
 */
export type CenaRuaNoiteStoryboard = CenaBase & {
  cenario: "ruaNoite";
  ruaNoite: RuaNoiteStoryboard;
  teo: BonecoStoryboard;
  /** O Teo cai de cima (px acima dos pes) e pousa em `em + segundos`. */
  queda?: { em: number; segundos: number; alturaPx: number };
  passagem?: PassagemStoryboard;
  /** O chapeu caido na calcada (palco); na mao direita a partir de `pegaEm`. */
  chapeuChao?: {
    x: number;
    y: number;
    escala: number;
    anguloGraus: number;
    pegaEm?: number;
    naMao?: { escala: number; anguloGraus: number; deslocamento: { x: number; y: number } };
  };
  maoAberta?: MaoAbertaStoryboard;
  /**
   * Intervalos sem a linha de separacao braco/moletom: ela e cor de papel e,
   * a noite, com o braco rente ao corpo, sobra como um risco claro no tronco.
   */
  semSeparacao?: { de: number; ate: number }[];
  borracha?: CenaLaboratorioStoryboard["borracha"];
  tocoNaMao?: CenaLaboratorioStoryboard["tocoNaMao"];
  pretoEm?: number;
};

export type CenaStoryboard =
  | CenaRuaNoiteStoryboard
  | CenaMuralStoryboard
  | CenaCercoStoryboard
  | CenaVigilanciaStoryboard
  | CenaArmarioStoryboard
  | CenaVinhetaStoryboard
  | CenaPapelStoryboard
  | CenaRuaStoryboard
  | CenaQuartoStoryboard
  | CenaBecoStoryboard
  | CenaSalasStoryboard
  | CenaPortalStoryboard
  | CenaLaboratorioStoryboard;

export type Storyboard = {
  fps: number;
  largura: number;
  altura: number;
  /** Arquivo de audio da narracao, relativo a pasta do episodio. */
  narracao?: string;
  cenas: CenaStoryboard[];
};

type Objeto = Record<string, unknown>;
const ehObjeto = (v: unknown): v is Objeto =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Mescla profunda: `porCima` vence; objetos sao mesclados campo a campo. */
export const mesclar = (base: Objeto, porCima: Objeto): Objeto => {
  const r: Objeto = { ...base };
  for (const [k, v] of Object.entries(porCima)) {
    r[k] = ehObjeto(v) && ehObjeto(r[k]) ? mesclar(r[k] as Objeto, v) : v;
  }
  return r;
};

// Troca toda referencia a palavra por segundos relativos a cena.
const resolverMomentos = (
  v: unknown,
  inicioCena: number,
  palavras: PalavraTempo[],
): unknown => {
  if (ehRefPalavra(v)) return segundosDaPalavra(v, palavras) - inicioCena;
  if (Array.isArray(v))
    return v.map((x) => resolverMomentos(x, inicioCena, palavras));
  if (ehObjeto(v)) {
    const r: Objeto = {};
    for (const [k, x] of Object.entries(v))
      r[k] = resolverMomentos(x, inicioCena, palavras);
    return r;
  }
  return v;
};

/**
 * Resolve as cenas em ordem. A duracao de cada cena vem de `duracaoSegundos`
 * (numero) ou de `fim` (Momento ABSOLUTO: numero = segundos no episodio, ou
 * referencia a palavra). Depois disso todo Momento dentro da cena vira
 * segundos relativos ao inicio dela.
 */
export const resolverStoryboard = (
  bruto: Objeto,
  palavras: PalavraTempo[],
  incluirDesligadas = false,
): Storyboard => {
  // cenas desligadas (`ativa: false`) saem antes de contar o tempo
  const cenas = ((bruto.cenas as Objeto[]) ?? []).filter(
    (c) => incluirDesligadas || c.ativa !== false,
  );
  let inicio = 0;
  const inicios: number[] = [];
  const resolvidas = cenas.map((cena) => {
    inicios.push(inicio);
    const { fim, ...resto } = cena as Objeto & { fim?: Momento };
    let duracao: number;
    if (typeof resto.duracaoSegundos === "number") {
      duracao = resto.duracaoSegundos;
    } else if (fim !== undefined) {
      const fimAbs =
        typeof fim === "number" ? fim : segundosDaPalavra(fim, palavras);
      duracao = fimAbs - inicio;
    } else {
      throw new Error(
        `storyboard: cena "${String(resto.id)}" sem duracaoSegundos nem fim`,
      );
    }
    if (duracao <= 0)
      throw new Error(
        `storyboard: cena "${String(resto.id)}" com duracao <= 0`,
      );
    const r = resolverMomentos(
      { ...resto, duracaoSegundos: duracao },
      inicio,
      palavras,
    );
    inicio += duracaoNaTelaSegundos(r as CenaStoryboard);
    return r as CenaStoryboard;
  });
  // portal com o outro lado sendo outra cena: anexa a cena B ja resolvida
  const comLadoB = resolvidas.map((c, i) => {
    if (c.cenario !== "portal" || !c.ladoB) return c;
    const id = c.ladoB.cena;
    const j = resolvidas.findIndex((x) => x.id === id);
    const b = resolvidas[j];
    if (!b || b.cenario !== "laboratorio")
      throw new Error(
        `storyboard: portal "${c.id}" pede ladoB "${id}", que nao existe ou nao e "laboratorio"`,
      );
    return {
      ...c,
      ladoBResolvido: { cena: b, atrasoSegundos: inicios[j] - inicios[i] },
    };
  });
  return { ...(bruto as unknown as Storyboard), cenas: comLadoB };
};

export const duracaoCenaFrames = (cena: CenaStoryboard, fps: number): number =>
  Math.max(1, Math.round(duracaoNaTelaSegundos(cena) * fps));

export const carregarStoryboard = async (
  pasta: string,
  incluirDesligadas = false,
): Promise<Storyboard> => {
  const res = await fetch(staticFile(`${pasta}/storyboard.json`));
  if (!res.ok)
    throw new Error(`storyboard: ${pasta}/storyboard.json nao encontrado`);
  const bruto = (await res.json()) as Objeto;
  const palavras = await carregarTimestamps(pasta);
  return resolverStoryboard(bruto, palavras, incluirDesligadas);
};
