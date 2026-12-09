# Gera o storyboard e os timestamps (provisorios) do video de apresentacao 16:9
# da serie (roteiro-apresentacao-16x9.md, rascunho v1 de 08/12/2026).
# O video e uma "pagina de HQ" sobre o papel (cenario "pagina"): molduras com
# cortes 9:16 dos episodios (a composicao de cada episodio, congelada no quadro
# certo), cartoes com a narracao, o "?" da abertura, a ficha do Teo, as capas,
# o botao e a vinheta. Os quadros dos episodios saem dos storyboards deles
# (instantes resolvidos aqui com os timestamps de cada um) ou foram escolhidos
# olhando os renders (QUADROS abaixo). Sem nada do fim do Ep7: dele so entra o
# cerco com o contador, e o corte para o preto vem antes do ultimo traco.
import json, copy, re, os
RAIZ = r'E:/Projetos/o-lapis/public/episodios/'
PA = RAIZ + 'apresentacao/'
FPS = 30
R = lambda x: round(x, 3)

# ============ episodios: storyboard cru, timestamps e inicio de cada cena ============
EPS = {f'Ep{i}': f'episodios/ep{i}' for i in range(1, 8)}

def carrega(ep):
    p = RAIZ + ep.lower().replace('ep', 'ep') + '/'
    sb = json.load(open(p + 'storyboard.json', encoding='utf-8'))
    try:
        ts = json.load(open(p + 'timestamps.json', encoding='utf-8'))
        ts = ts if isinstance(ts, list) else ts['palavras']
    except FileNotFoundError:
        ts = []
    inicios, t = {}, 0.0
    for c in sb['cenas']:
        if c.get('ativa') is False:
            continue
        inicios[c['id']] = t
        if 'duracaoSegundos' in c:
            d = c['duracaoSegundos']
        else:
            d = absoluto(c['fim'], ts) - t
        av = c.get('avancoRapido')
        if av:   # o trecho acelerado ocupa menos tempo na tela
            d -= (av['ate'] - av['de']) * (1 - 1 / av['velocidade'])
        t += d
    return {c['id']: c for c in sb['cenas']}, ts, inicios

def absoluto(m, ts, inicio_cena=0.0):
    """Momento do storyboard (numero = segundos da cena; ou palavra) -> segundos do episodio."""
    if isinstance(m, (int, float)):
        return inicio_cena + m
    p = ts[m['palavra']]
    base = p['fim'] if m.get('borda') == 'fim' else p['inicio']
    return base - m.get('antes', 0) + m.get('depois', 0)

def quadro_ep(ep, cena, m):
    cs, ts, ini = carrega(ep)
    return absoluto(m, ts, ini[cena]) * FPS

# Instantes tirados dos storyboards dos episodios (quadro do episodio)
c1, _, _ = carrega('Ep1')
Q_EP1_REAL = quadro_ep('Ep1', 'maca-real', c1['maca-real']['desenho']['config']['someEm'])     # a maca salta da folha
c2, _, _ = carrega('Ep2')
Q_EP2_VIDA = quadro_ep('Ep2', 'skate', c2['skate']['skate']['desenho']['vida']['em'])            # o skate fica vermelho
c3, _, _ = carrega('Ep3')
PORTA = c3['porta']['portaParede']
Q_EP3_RISCO = quadro_ep('Ep3', 'porta', PORTA['desenho']['risco']['inicio'])
Q_EP3_RISCO_FIM = Q_EP3_RISCO + PORTA['desenho']['risco']['duracao'] * FPS
Q_EP3_MAC = quadro_ep('Ep3', 'porta', PORTA['macaneta']['desenho']['risco']['inicio'])
Q_EP3_MAC_FIM = Q_EP3_MAC + PORTA['macaneta']['desenho']['risco']['duracao'] * FPS
c5, _, _ = carrega('Ep5')
MART = c5['testes']['martelo']['desenho']
Q_EP5_RISCO = quadro_ep('Ep5', 'testes', MART['risco']['inicio'])
Q_EP5_RISCO_FIM = Q_EP5_RISCO + MART['risco']['duracao'] * FPS

# Quadros escolhidos olhando os renders (folhas de candidatos), quadro do episodio
QUADROS = {
    'ep5-armario': (102, 560),     # NHEEEC, VUPT!, TIP..., o tchauzinho
    'ep4-cameras': (2025, 2405),   # PEGUEM ELE!, os paineis, AI..., o armario (avanco rapido ja descontado)
    'ep6-uiii': (120, 330),        # dao de ombros, o chao cai, UIIII!, o chapeu volta
    'ep6-cerco': (1008, 1212),     # as luzes acendem, a multidao, GLUP. (antes do close das maos)
    'ep2-fuga': (300, 660),        # a fuga pela rua
    'ep3-beco': (150, 420),          # o beco, os seguranças chegando
    'ep4-lab': (1803, 2200),       # o laboratorio: a saida, a encarada, o "oi"
    'ep5-etiqueta': (990, 1125),   # vai ate a redoma e le "NAO USAR"
    'ep5-borrao': (1500, 1790),    # BAM! na redoma, pega a borracha, FSSSH, o buraco, "?!"
    'ep6-mural': (640, 800),       # close da folha central do mural
    'ep7-cerco': (0, 465),         # o cerco com o contador "3 mm / 40%", as maos, o sorriso; corta antes do ultimo traco (480)
}
CAPAS = [('Ep1', 990), ('Ep2', 832), ('Ep3', 700), ('Ep4', 2175), ('Ep5', 1386), ('Ep6', 300), ('Ep7', 450)]

# ============ narracao provisoria (mesma regra dos episodios) ============
palavras = []
def frase(texto, t0):
    """Acrescenta a frase em t0 (segundos do video); devolve (indice da 1a palavra, fim)."""
    i0 = len(palavras); t = t0
    ws = texto.split()
    for k, w in enumerate(ws):
        limpa = re.sub(r'[^\wÀ-ÿ]', '', w)
        dur = 0.12 + 0.055 * len(limpa)
        palavras.append({"palavra": limpa, "inicio": round(t, 2), "fim": round(t + dur, 2)})
        t += dur + 0.04
        if w.endswith('.') and k < len(ws) - 1:
            t += 0.6
    return i0, palavras[-1]['fim']

def ref(i, antes=0.0, borda=None):
    r = {"palavra": i, "texto": palavras[i]['palavra']}
    if antes > 0: r['antes'] = R(antes)
    if antes < 0: r['depois'] = R(-antes)
    if borda: r['borda'] = borda
    return r

def t_de(i, borda='inicio'):
    return palavras[i][borda]

def idx(i0, palavra):
    """Indice da primeira `palavra` (sem acento/pontuacao) a partir de i0."""
    for j in range(i0, len(palavras)):
        if palavras[j]['palavra'].lower() == palavra.lower():
            return j
    raise KeyError(palavra)

# ============ cenas e duracoes (segundos) ============
DUR = {'gancho': 12.6, 'teo': 18.0, 'regras': 25.0, 'mundo': 30.0, 'borracha': 24.0, 'pergunta': 20.0, 'chamada': 17.5}
ORDEM = list(DUR.keys())
INI, acc = {}, 0.0
for k in ORDEM:
    INI[k] = acc; acc += DUR[k]

# ============ estilos ============
AV = {c: 12 for c in 'ABDGHNOQUY02345689'}
AV.update({'C': 11.5, 'E': 11, 'F': 10.5, 'I': 5, 'J': 11, 'K': 11.5, 'L': 10, 'M': 14, 'O': 12.5, 'P': 11, 'Q': 12.5,
           'R': 11.5, 'S': 11.5, 'T': 11, 'V': 11.5, 'W': 16, 'X': 11.5, 'Z': 11.5, '1': 9, '7': 12, '.': 4.5, ',': 4.5,
           '!': 5.5, '?': 11, ':': 4.5, '·': 6, '-': 9, '%': 12, '"': 7, ' ': 6})
import unicodedata
def largura_txt(texto, letra):
    def linha(l):
        base = [c for c in unicodedata.normalize('NFD', l.upper()) if not unicodedata.combining(c)]
        return max(0, sum(AV.get(c, 6) for c in base) - 2)
    return max(linha(l) for l in texto.split('\n')) * letra / 16

def cartao(sem, em, texto, x, y, letra=40, ate=None, ang=0, de=1, porLetra=0.022, sai=0.22, fundo=None, esp=2.8):
    n = len(texto.split('\n'))
    w = largura_txt(texto, letra) + 2 * max(34, letra * 0.9)
    h = letra + (n - 1) * letra * 1.55 + 2 * max(28, letra * 0.75) + 6
    c = {"semente": sem, "em": em, "texto": texto, "x": x, "y": y, "largura": R(w), "altura": R(h), "letraPx": letra,
         "espessura": esp, "entrelinha": 1.55, "anguloGraus": ang, "entraDe": de, "entradaSegundos": 0.28,
         "segundosPorLetra": porLetra, "bordaPx": 7 if letra < 70 else 9, "sombraPx": 12 if letra < 70 else 16,
         "estalo": [1.12, 0.94, 1.03, 1]}
    if ate is not None:
        c['ate'] = ate; c['saidaSegundos'] = sai
    if fundo: c['fundo'] = fundo
    return c

def moldura(sem, ep, em, quadro, x, y, altura, ang, ate=None, ate_quadro=None, entra='cima', sai='baixo', foco=None,
            numero=None, velocidade=None):
    dirs = {'cima': (0, -1400, -10), 'baixo': (0, 1400, 8), 'esq': (-1500, 0, -12), 'dir': (1500, 0, 12)}
    dx, dy, g = dirs[entra]
    m = {"semente": sem, "ep": ep, "em": em, "quadro": int(round(quadro)), "x": x, "y": y, "altura": altura,
         "anguloGraus": ang, "bordaPx": 9, "sombraPx": 16,
         "entrada": {"segundos": 0.7, "dx": dx, "dy": dy, "giroGraus": g}}
    if ate is not None:
        sx, sy, _ = dirs[sai]
        m['ate'] = ate; m['saida'] = {"segundos": 0.35, "dx": sx, "dy": sy}
    if ate_quadro is not None: m['ateQuadro'] = int(round(ate_quadro))
    if velocidade is not None: m['velocidade'] = velocidade
    if foco: m['foco'] = foco
    if numero: m['numero'] = numero
    return m

CAMERA = lambda chaves=None, impactos=None: dict(
    {"chaves": chaves or [{"em": 0, "x": 960, "y": 540, "zoom": 1.0}],
     "deriva": {"amplitudePx": 4, "grausMax": 0.12, "cicloSegundos": 7}},
    **({"impactos": impactos} if impactos else {}))

TRACO_GROSSO = {"pressao": {"espessura": 9, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.6, "ondaPx": 80},
                "segundaPassada": None}

ep6 = json.load(open(RAIZ + 'ep6/storyboard.json', encoding='utf-8'))
VIN6 = [c for c in ep6['cenas'] if c['id'] == 'vinheta'][0]
TEO_BASE = copy.deepcopy(VIN6['vinheta']['teo'])

cenas = []

# ============ 1. gancho: o "?" (0 a 12,6 s) ============
T = INI['gancho']
a, fa = frase("Essa é a história de um rapaz que imaginava demais.", T + 1.0)
b, fb = frase("Ou de um rapaz que achou uma coisa que não devia.", fa + 0.9)
c, fc = frase("Ainda não decidimos.", fb + 1.4)
REAL = R(fb - T + 0.15)          # o "?" sai do papel logo depois da 2a frase
QUEDA = R(REAL + 0.45)
POUSO = R(QUEDA + 0.42)
cenas.append({
    "id": "gancho", "cenario": "pagina", "duracaoSegundos": DUR['gancho'],
    "nota": "Um lapis risca um ? gigante, que ferve no vermelho e cai da folha, real (TUM!). Um cartao por pergunta.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.04}, {"em": DUR['gancho'], "x": 960, "y": 540, "zoom": 1.0}],
                     [{"em": POUSO, "px": 14, "segundos": 0.35}]),
    "interrogacao": {
        "desenho": {"semente": "interrogacao", "x": 620, "y": 400, "escala": 1.0,
                    "risco": {"inicio": 0.3, "duracao": 2.2, "pausaEntreTracos": 0.18},
                    "traco": TRACO_GROSSO,
                    "lapis": {"comprimento": 140, "anguloGraus": 22, "escala": 1.5, "entradaSegundos": 0.25, "levantarPx": 40,
                              "balancoGraus": 3, "fora": "some", "afastamento": {"x": 420, "y": -260}},
                    "vida": {"em": 2.75, "entradaCorSegundos": 0.25,
                             "estalo": {"intensidade": 1, "limite": 0.14, "frequencia": 2.6, "amortecimento": 5},
                             "ferver": {"quadrosPorPasso": 3, "amplitude": 2.2, "ondaPx": 70}},
                    "someEm": REAL},
        "real": {"em": REAL, "x": 620, "y": 400, "escala": 1.0,
                 "levanta": {"segundos": 0.35, "escala": 1.06, "subirPx": 24, "sombraPx": 24},
                 "queda": {"em": QUEDA, "segundos": 0.42, "chaoY": 1046, "deslocX": 70, "giroGraus": 16},
                 "pouso": {"intensidade": 0.4, "frequencia": 3, "amortecimento": 6},
                 "sombraChao": {"rx": 170, "ry": 18}},
    },
    "onomatopeias": [{"semente": "tum", "em": POUSO, "ate": R(POUSO + 1.1), "texto": "TUM!", "x": 1010, "y": 930,
                      "letraPx": 120, "anguloGraus": -8, "espessura": 4.6, "contorno": 2.4, "sombraPx": 10, "tremePx": 3}],
    "cartoes": [
        cartao("c-gancho-1", ref(a, 0.15), "ESSA É A HISTÓRIA DE UM\nRAPAZ QUE IMAGINAVA DEMAIS.", 1400, 230, ang=1.5,
               ate=R(DUR['gancho'] - 0.05)),
        cartao("c-gancho-2", ref(b, 0.15), "OU DE UM RAPAZ QUE ACHOU\nUMA COISA QUE NÃO DEVIA.", 1420, 500, ang=-1.5,
               ate=R(DUR['gancho'] - 0.05)),
        cartao("c-gancho-3", ref(c, 0.1), "AINDA NÃO DECIDIMOS.", 1460, 740, letra=46, ang=2, de=0,
               ate=R(DUR['gancho'] - 0.05)),
    ],
    "sons": [{"em": 0.3, "nome": "lapis-riscando", "nota": "o ? gigante"}, {"em": 2.75, "nome": "magia", "nota": "ferve no vermelho"},
             {"em": POUSO, "nome": "tum", "nota": "o ? real bate no pe da pagina"}],
})

# ============ 2. o Teo (12,6 a 30,6 s) ============
T = INI['teo']
a, fa = frase("O nome dele é Téo.", T + 0.6)
b, fb = frase("Um jovem comum, que passava o dia desenhando.", fa + 0.7)
cc, fc = frase("Até o dia em que passou por uma aventura doida demais para ser verdade.", fb + 0.8)
d, fd = frase("Mas ela foi.", fc + 1.6)
iTeo = idx(a, 'Téo'); iFoi = idx(d, 'foi'); iAventura = idx(cc, 'aventura')
# o clipe do Ep1 entra no "Um jovem" e a maca salta da folha logo depois do "foi"
EM_CLIPE = t_de(b) - 0.2 - T
Q_INI = Q_EP1_REAL - (t_de(iFoi, 'fim') + 0.15 - T - EM_CLIPE) * FPS
teo = copy.deepcopy(TEO_BASE)
teo.update({"semente": "teo-ficha", "x": 780, "y": 1075, "escala": 1.18,
            "poses": [{"em": 0, "pose": "neutro"},
                      {"em": ref(iTeo, 0.35), "pose": "tchauzinho", "mola": "rapida", "antecipacao": 0.15, "antecipacaoSegundos": 0.12},
                      {"em": ref(iTeo, -1.5), "pose": "neutro", "mola": "pesada"}],
            "acenos": [{"inicio": ref(iTeo, 0.2), "fim": ref(iTeo, -1.4), "cicloSegundos": 0.32, "graus": 16}],
            "caminhadas": [],
            "lapisNaMao": {"em": 0, "comprimento": 220, "escala": 0.5, "anguloGraus": 0, "deslocamento": {"x": 0, "y": 87.5}},
            "rosto": {"trocaSegundos": 0.12, "piscar": {},
                      "expressoes": [{"em": 0, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "sorriso"},
                                     {"em": ref(iAventura, 0.3), "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "sorrisoAmarelo"},
                                     {"em": ref(d, 0.3), "olhos": "semicerrado", "sobrancelhas": "cetica", "boca": "sorrisoDeLado"}],
                      "olhar": {"inicial": {"x": 0, "y": 0}, "cabecaSegue": 0.4, "atrasoCabecaSegundos": 0.1,
                                "chaves": [{"em": R(EM_CLIPE + 0.4), "x": 0.8, "y": 0}, {"em": ref(iAventura, 0.4), "x": 0, "y": 0},
                                           {"em": ref(d, -0.6), "x": 0.8, "y": 0.1}]}}})
cenas.append({
    "id": "teo", "cenario": "pagina", "duracaoSegundos": DUR['teo'],
    "nota": "Ficha de HQ: o Teo grande (TEO / DESENHA DEMAIS) e, ao lado, o Ep1: o primeiro desenho virando real.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.0}, {"em": DUR['teo'], "x": 980, "y": 540, "zoom": 1.03}]),
    "bonecos": [{"em": 0.15, "entradaSegundos": 0.35, "boneco": teo}],
    "cartoes": [
        cartao("c-teo-nome", ref(iTeo, 0.25), "TÉO", 300, 250, letra=120, ang=-4, de=-1, porLetra=0.05, esp=3.2),
        cartao("c-teo-ficha", ref(b, 0.1), "DESENHA DEMAIS", 330, 440, letra=46, ang=2.5, de=-1, porLetra=0.03),
        cartao("c-teo-foi", ref(d, 0.1), "MAS ELA FOI.", 1150, 985, letra=46, ang=-2, de=0),
    ],
    "molduras": [moldura("m-ep1", "Ep1", R(EM_CLIPE), Q_INI, 1450, 520, 900, 2.0, entra='dir')],
})

# ============ 3. as regras (30,6 a 55,6 s) ============
T = INI['regras']
a, fa = frase("Tudo o que ele desenhava com aquele lápis virava real.", T + 0.7)
iReal = idx(a, 'real')
b, fb = frase("Só que o lápis encolhia a cada traço.", fa + 2.4)
cc, fc = frase("E quanto maior o desenho... mais ele gastava.", t_de(b) + 8.6)
# R1: o skate do Ep2 fica vermelho no "real"
EM1 = R(t_de(a) - 0.4 - T)
Q1 = Q_EP2_VIDA - (t_de(iReal, 'fim') + 0.1 - T - EM1) * FPS
# R2: a porta do Ep3 comeca a ser riscada logo depois do cartao
EM2 = R(t_de(b) - 0.3 - T)
Q2 = Q_EP3_RISCO - 0.8 * FPS
desde2 = lambda q: R(EM2 + (q - Q2) / FPS)
# R3: o martelo torto do Ep5
EM3 = R(t_de(cc) - 0.3 - T)
Q3 = Q_EP5_RISCO - 1.0 * FPS
desde3 = lambda q: R(EM3 + (q - Q3) / FPS)
CONT = {"entradaSegundos": 0.35, "saidaSegundos": 0.25, "x": 1690, "y": 870, "largura": 340, "altura": 130, "anguloGraus": 3,
        "letraPx": 40, "bordaPx": 6, "sombraPx": 10, "lapis": {"escala": 0.55, "x": -150, "y": -2},
        "numero": {"x": 150, "y": 0}, "tremido": {"px": 3, "segundos": 0.1}}
cenas.append({
    "id": "regras", "cenario": "pagina", "duracaoSegundos": DUR['regras'],
    "nota": "Tres regras em cartoes; ao lado, o desenho virando real (Ep2), a porta gastando o lapis (Ep3) e o martelo torto (Ep5), com o contador de mm.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.0}, {"em": DUR['regras'], "x": 950, "y": 545, "zoom": 1.04}]),
    "cartoes": [
        cartao("c-regra-1", ref(a, 0.15), "1. TUDO O QUE ELE DESENHAVA\nVIRAVA REAL.", 500, 250, ang=-1.5, de=-1),
        cartao("c-regra-2", ref(b, 0.15), "2. SÓ QUE O LÁPIS ENCOLHIA\nA CADA TRAÇO.", 500, 520, ang=1.5, de=-1),
        cartao("c-regra-3", ref(cc, 0.15), "3. QUANTO MAIOR O DESENHO...\nMAIS ELE GASTAVA.", 500, 790, ang=-1, de=-1),
    ],
    "molduras": [
        moldura("m-r1", "Ep2", EM1, Q1, 1250, 530, 940, 2.0, ate=EM2 + 0.05, entra='dir', sai='baixo'),
        moldura("m-r2", "Ep3", EM2, Q2, 1250, 530, 940, -1.5, ate=EM3 + 0.05, entra='cima', sai='baixo'),
        moldura("m-r3", "Ep5", EM3, Q3, 1250, 530, 940, 1.5, entra='cima'),
    ],
    "contadores": [
        dict(CONT, semente="cont-porta", em=R(EM2 + 0.5), ate=R(EM3 - 0.3),
             chaves=[{"em": desde2(Q_EP3_RISCO), "valor": 140}, {"em": desde2(Q_EP3_RISCO_FIM), "valor": 40},
                     {"em": desde2(Q_EP3_MAC), "valor": 40}, {"em": desde2(Q_EP3_MAC_FIM), "valor": 25}]),
        dict(CONT, semente="cont-martelo", em=R(EM3 + 0.5),
             chaves=[{"em": desde3(Q_EP5_RISCO), "valor": 25}, {"em": desde3(Q_EP5_RISCO_FIM), "valor": 3}]),
    ],
})

# ============ 4. o mundo cresce (55,6 a 85,6 s) ============
T = INI['mundo']
a, fa = frase("Um lápis desses não passa despercebido.", T + 0.6)
b, fb = frase("Alguém percebeu.", fa + 1.6)
cc, fc = frase("Depois, mais alguém.", fb + 2.0)
d, fd = frase("E logo tinha gente demais correndo atrás de um menino com um toco de lápis.", fc + 2.4)
XS = [290, 740, 1180, 1630]
ANG = [-2, 1.5, -1, 2]
Y4, H4 = 560, 690
def faixa(nome, em, ate=None, entra='cima'):
    q0, q1 = QUADROS[nome]
    return dict(quadro=q0, ate_quadro=q1, em=R(em), ate=ate, entra=entra)
E1 = 0.3; E2 = R(t_de(b) - 0.3 - T); E3 = R(t_de(cc) - 0.3 - T); E4 = R(t_de(d) - 0.3 - T)
TROCA = R(fd - T + 1.2)           # depois da narracao as molduras trocam de clipe, uma a uma
mold4 = []
plano = [
    ("ep5-armario", "Ep5", E1, 0, "ep2-fuga", "Ep2"),
    ("ep4-cameras", "Ep4", E2, 1, "ep3-beco", "Ep3"),
    ("ep6-uiii", "Ep6", E3, 2, "ep4-lab", "Ep4"),
    ("ep6-cerco", "Ep6", E4, 3, None, None),
]
for k, (n1, ep1, em1, slot, n2, ep2) in enumerate(plano):
    troca = R(TROCA + 1.1 * k) if n2 else None
    q0, q1 = QUADROS[n1]
    mold4.append(moldura(f"m-mundo-{slot}a", ep1, em1, q0, XS[slot], Y4, H4, ANG[slot], ate=troca, ate_quadro=q1,
                         entra='cima', sai='baixo'))
    if n2:
        q0, q1 = QUADROS[n2]
        mold4.append(moldura(f"m-mundo-{slot}b", ep2, R(troca + 0.1), q0, XS[slot], Y4, H4, -ANG[slot], ate_quadro=q1,
                             entra='cima'))
cenas.append({
    "id": "mundo", "cenario": "pagina", "duracaoSegundos": DUR['mundo'],
    "nota": "Quatro molduras 9:16 lado a lado, entrando no ritmo da fala e depois trocando de clipe.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.0}, {"em": DUR['mundo'], "x": 960, "y": 540, "zoom": 1.03}]),
    "molduras": mold4,
    "cartoes": [
        cartao("c-mundo-1", ref(b, 0.15), "ALGUÉM PERCEBEU.", 520, 105, letra=40, ang=-1.5, de=-1, ate=R(TROCA)),
        cartao("c-mundo-2", ref(cc, 0.15), "DEPOIS, MAIS ALGUÉM.", 1400, 105, letra=40, ang=1.5, de=1, ate=R(TROCA)),
        cartao("c-mundo-3", ref(d, 0.15), "E LOGO TINHA GENTE DEMAIS CORRENDO ATRÁS\nDE UM MENINO COM UM TOCO DE LÁPIS.",
               960, 985, letra=32, ang=-0.8, de=0, ate=R(TROCA + 0.6), porLetra=0.014),
    ],
})

# ============ 5. a borracha (85,6 a 109,6 s) ============
T = INI['borracha']
a, fa = frase("No meio do caminho, ele achou uma coisa escrita \"não usar\".", T + 0.6)
iNao = idx(a, 'não')
b, fb = frase("O Téo nunca foi bom com instruções.", fa + 1.4)
cc, fc = frase("O lápis cria.", t_de(b) + 9.6)
d, fd = frase("A borracha apaga.", fc + 0.5)
e, fe = frase("E só existe um de cada.", fd + 0.6)
EA = 0.3
EB = R(t_de(b) - 0.3 - T)
EC = R(t_de(cc) - 0.5 - T)
qa0, qa1 = QUADROS['ep5-etiqueta']
qb0, qb1 = QUADROS['ep5-borrao']
qc0, qc1 = QUADROS['ep6-mural']
cenas.append({
    "id": "borracha", "cenario": "pagina", "duracaoSegundos": DUR['borracha'],
    "nota": "A etiqueta NAO USAR e o BAM/FSSSH do Ep5 lado a lado; depois o mural do Ep6 com as tres frases.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.0}, {"em": DUR['borracha'], "x": 960, "y": 540, "zoom": 1.03}]),
    "molduras": [
        moldura("m-etiqueta", "Ep5", EA, qa0, 560, 540, 920, -2, ate=EC, ate_quadro=qa1, entra='esq', sai='baixo'),
        moldura("m-borrao", "Ep5", EB, qb0, 1360, 540, 920, 1.5, ate=EC, ate_quadro=qb1, entra='dir', sai='baixo'),
        moldura("m-mural", "Ep6", R(EC + 0.2), qc0, 640, 540, 940, -1.5, ate_quadro=qc1, entra='cima'),
    ],
    "cartoes": [
        cartao("c-naousar", ref(iNao, 0.1), "\"NÃO USAR\"", 1080, 190, letra=64, ang=6, de=0, ate=R(EB - 0.1), porLetra=0.04),
        cartao("c-instrucoes", ref(b, 0.15), "O TÉO NUNCA FOI BOM\nCOM INSTRUÇÕES.", 960, 975, letra=34, ang=-1.5, de=0,
               ate=R(EC - 0.05)),
        cartao("c-cria", ref(cc, 0.1), "O LÁPIS CRIA.", 1390, 270, letra=52, ang=-2, de=1),
        cartao("c-apaga", ref(d, 0.1), "A BORRACHA APAGA.", 1390, 500, letra=52, ang=1.5, de=1),
        cartao("c-um", ref(e, 0.1), "E SÓ EXISTE\nUM DE CADA.", 1390, 770, letra=60, ang=-1, de=0),
    ],
})

# ============ 6. a pergunta (109,6 a 129,6 s) ============
T = INI['pergunta']
a, fa = frase("Três milímetros de lápis.", T + 1.2)
b, fb = frase("Uma chance só.", fa + 0.8)
q0, q1 = QUADROS['ep7-cerco']
EM7 = 0.2
PRETO = R(EM7 + (q1 - q0) / FPS)          # corte seco para o preto ANTES do ultimo traco
cc, fc = frase("O que você desenharia?", T + PRETO + 0.8)
# a camera do clipe fecha no toquinho no close das maos (Ep7 decisao, quadros 240 a 372)
F_MAOS = R(EM7 + (250 - q0) / FPS)
F_ROSTO = R(EM7 + (372 - q0) / FPS)
cenas.append({
    "id": "pergunta", "cenario": "pagina", "duracaoSegundos": DUR['pergunta'],
    "nota": "O cerco do Ep7 com o contador 3 mm / 40%. A camera fecha no toquinho. Preto antes do ultimo traco.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.0}, {"em": F_MAOS, "x": 960, "y": 540, "zoom": 1.0},
                      {"em": R(F_MAOS + 3.0), "x": 960, "y": 540, "zoom": 1.12}, {"em": PRETO, "x": 960, "y": 540, "zoom": 1.15}]),
    "molduras": [moldura("m-ep7", "Ep7", EM7, q0, 960, 540, 1000, 0.8, ate_quadro=q1, entra='baixo',
                         foco=[{"em": 0, "x": 540, "y": 960, "zoom": 1.0},
                               {"em": F_MAOS, "x": 540, "y": 960, "zoom": 1.0},
                               {"em": R(F_MAOS + 2.8), "x": 290, "y": 1010, "zoom": 1.7},
                               {"em": R(F_ROSTO - 0.05), "x": 290, "y": 1010, "zoom": 1.75},
                               {"em": F_ROSTO, "x": 540, "y": 960, "zoom": 1.0}])],
    "cartoes": [
        cartao("c-tres", ref(a, 0.1), "TRÊS MILÍMETROS\nDE LÁPIS.", 340, 300, letra=48, ang=-2, de=-1, ate=R(F_MAOS + 0.5)),
        cartao("c-chance", ref(b, 0.1), "UMA CHANCE SÓ.", 1580, 780, letra=48, ang=2, de=1, ate=R(F_MAOS + 0.5)),
        cartao("c-pergunta", ref(cc, 0.1), "O QUE VOCÊ\nDESENHARIA?", 960, 540, letra=80, ang=-1.5, de=0, porLetra=0.035),
    ],
    "preto": [{"de": PRETO}],
})

# ============ 7. a chamada (129,6 a 147,1 s) ============
T = INI['chamada']
a, fa = frase("A história inteira está nos Shorts.", T + 0.5)
b, fb = frase("São sete episódios.", fa + 0.6)
cc, fc = frase("O final... a gente não conta aqui.", fb + 2.4)
SAI7 = R(fc - T + 1.6)
VIN = R(SAI7 + 0.5)
capas = []
for i, (ep, q) in enumerate(CAPAS):
    em = R(t_de(b) - T + 0.15 * i)
    capas.append(moldura(f"capa-{i + 1}", ep, em, q, 960 + (i - 3) * 262, 410, 380, [-2, 1.5, -1, 2, -1.5, 1, -2][i],
                         ate=R(SAI7 + 0.06 * i), entra='cima', sai='baixo', velocidade=0,
                         numero={"texto": str(i + 1), "letraPx": 34, "raioPx": 32, "dx": 16, "dy": 16, "em": R(em + 0.4)}))
BOT_INI = R(fb - T + 0.3)
vin = copy.deepcopy(VIN6['vinheta'])
vin['lapis']['comprimento'] = 160      # o lapis comum, com ponta (como a vinheta do Ep7)
vin['lapis']['semPonta'] = False
vin['lapis'].update({"entraDe": {"x": 1700, "y": 160}, "saiPara": {"x": -240, "y": 900}})
vin['titulo'].update({"x": 900, "y": 620, "larguraPx": 1000, "corpoMaxPx": 330})
vin['teo'].update({"x": 2050, "y": 1330, "escala": 1.0})
vin['teo']['caminhadas'][0].update({"deX": 0, "paraX": -480})
vin = json.loads(json.dumps(vin))
cenas.append({
    "id": "chamada", "cenario": "pagina", "duracaoSegundos": DUR['chamada'],
    "nota": "As 7 capas numeradas (quadros congelados), o botao a lapis ASSISTA NOS SHORTS e a vinheta do canal.",
    "camera": CAMERA([{"em": 0, "x": 960, "y": 540, "zoom": 1.0}]),
    "molduras": capas,
    "cartoes": [
        cartao("c-shorts", ref(a, 0.15), "A HISTÓRIA INTEIRA ESTÁ NOS SHORTS.", 960, 95, letra=40, ang=-1, de=0, ate=SAI7),
        cartao("c-final", ref(cc, 0.1), "O FINAL... A GENTE NÃO CONTA AQUI.", 1420, 985, letra=34, ang=2, de=1, ate=SAI7),
    ],
    "botao": {
        "desenho": {"semente": "botao", "x": 700, "y": 800, "escala": 1.0,
                    "risco": {"inicio": BOT_INI, "duracao": 1.3, "pausaEntreTracos": 0.15},
                    "traco": {"pressao": {"espessura": 7, "pontas": 0.4, "variacao": 0.15},
                              "irregularidade": {"amplitude": 1.4, "ondaPx": 80}, "segundaPassada": None},
                    "lapis": {"comprimento": 160, "anguloGraus": 22, "escala": 1.0, "entradaSegundos": 0.25, "levantarPx": 30,
                              "balancoGraus": 3, "fora": "some", "afastamento": {"x": 300, "y": -200}},
                    "someEm": SAI7},
        "largura": 760, "altura": 140, "raio": 40, "texto": "ASSISTA NOS SHORTS", "letraPx": 50, "textoDx": 40,
        "textoEm": R(BOT_INI + 1.5), "segundosPorLetra": 0.035, "play": {"x": -300, "tamanho": 60},
        "pulsos": [{"em": R(BOT_INI + 2.2), "intensidade": 0.12, "frequencia": 3, "amortecimento": 6},
                   {"em": R(fc - T + 0.3), "intensidade": 0.1, "frequencia": 3, "amortecimento": 6}],
        "ate": SAI7,
    },
    "vinheta": {"em": VIN, "vinheta": vin},   # instantes da vinheta: segundos desde `em`
})
assert INI['chamada'] + VIN + 4.0 <= acc + 0.01, "a vinheta precisa de 4 s"

for cn in cenas:
    cn.setdefault('sons', [])

sb = {"fps": FPS, "largura": 1920, "altura": 1080, "episodios": EPS, "cenas": cenas}
os.makedirs(PA, exist_ok=True)
with open(PA + 'storyboard.json', 'w', encoding='utf-8') as f:
    json.dump(sb, f, ensure_ascii=False, indent=2); f.write(chr(10))
nota = ("PROVISORIO: tempos estimados (sem audio), 0,12 s + 0,055 s por letra, 0,04 s entre palavras e 0,6 s entre "
        "frases. Video de apresentacao 16:9 (roteiro-apresentacao-16x9.md, rascunho v1).")
with open(PA + 'timestamps.json', 'w', encoding='utf-8') as f:
    json.dump({"provisorio": True, "nota": nota, "palavras": palavras}, f, ensure_ascii=False, indent=2); f.write(chr(10))
for k in ORDEM:
    print('%-10s inicio %6.2f s  quadro %5d  dur %5.2f' % (k, INI[k], round(INI[k] * FPS), DUR[k]))
print('total %.2f s (%d quadros); narracao de %.2f a %.2f s, %d palavras' % (acc, round(acc * FPS), palavras[0]['inicio'],
                                                                               palavras[-1]['fim'], len(palavras)))
print('Ep1 real', Q_EP1_REAL, 'Ep2 vida', Q_EP2_VIDA, 'Ep3 risco', Q_EP3_RISCO, Q_EP3_RISCO_FIM, 'Ep5 risco', Q_EP5_RISCO)
