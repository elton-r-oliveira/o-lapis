# Gera o storyboard e os timestamps do Ep7 "O ultimo traco" (roteiro-ep7.md v2).
# A cena 1 continua o cerco do fim do Ep6: o mesmo corredor, com o tempo do Ep6
# deslocado (as luzes ja acesas) e o relogio do Ep6 no quadro em que o corredor
# para de abrir (`relogioSegundos`), para a deriva e a respiracao nao pularem.
import json, copy, re, math, os
P1 = r'E:/Projetos/o-lapis/public/episodios/ep1/'
P2 = r'E:/Projetos/o-lapis/public/episodios/ep2/'
P6 = r'E:/Projetos/o-lapis/public/episodios/ep6/'
P7 = r'E:/Projetos/o-lapis/public/episodios/ep7/'
ep6 = json.load(open(P6 + 'storyboard.json', encoding='utf-8'))
c6 = {c['id']: c for c in ep6['cenas']}
ep2 = json.load(open(P2 + 'storyboard.json', encoding='utf-8'))
c2 = {c['id']: c for c in ep2['cenas']}
ep1 = json.load(open(P1 + 'storyboard.json', encoding='utf-8'))
c1 = {c['id']: c for c in ep1['cenas']}
FPS = 30
R = lambda x: round(x, 4)

CHAVES_TEMPO = ('em', 'inicio', 'fim', 'de', 'ate', 'soltaEm', 'desde', 'inicioSegundos', 'fimSegundos')
def desloca(o, dt):
    if isinstance(o, dict):
        return {k: (copy.deepcopy(v) if k == 'medidas' else round(v + dt, 4) if (k in CHAVES_TEMPO or k.endswith('Em')) and isinstance(v, (int, float))
                    and not isinstance(v, bool) else desloca(v, dt)) for k, v in o.items()}
    if isinstance(o, list):
        return [desloca(v, dt) for v in o]
    return o

TRACO = {"pressao": {"espessura": 5, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.2, "ondaPx": 70}}
TRACO_LEVE = {"pressao": {"espessura": 3, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1, "ondaPx": 60}}

# ============ duracoes (segundos) ============
DUR = {'cerco': 8.0, 'decisao': 8.0, 'ultimo-traco': 20.0, 'outro-lado': 4.0, 'apaga-caminho': 8.5,
       'silencio': 7.0, 'em-casa': 16.0, 'fim': 3.0, 'vinheta': 4.0}
ORDEM = list(DUR.keys())
INI = {}
acc = 0
for k in ORDEM:
    INI[k] = acc; acc += DUR[k]

# ============ narracao provisoria ============
def frase(texto, t0):
    out = []; t = t0
    palavras = texto.split()
    for k, w in enumerate(palavras):
        limpa = re.sub(r'[^\wÀ-ÿ]', '', w)
        dur = 0.12 + 0.055 * len(limpa)
        out.append({"palavra": limpa, "inicio": round(t, 2), "fim": round(t + dur, 2)})
        t += dur + 0.04
        if w.endswith('.') and k < len(palavras) - 1: t += 0.6
    return out
N0 = frase("Ele tinha três milímetros de lápis. E uma chance só.", 0.3)   # v3: a fala-gancho
N1 = frase("Enquanto existisse um lápis e uma borracha, alguém ia correr atrás deles.", INI['decisao'] + 0.6)
N2 = frase("Então ele usou tudo.", INI['ultimo-traco'] + 8.3)
N3 = frase("E apagou o caminho de volta.", INI['apaga-caminho'] + 4.6)
N4 = frase("Desenhar continuou sendo a parte favorita do dia dele.", INI['em-casa'] + 11.2)
palavras = N0 + N1 + N2 + N3 + N4

# ============ o cerco do Ep6 (base) ============
E6 = c6['cerco']
INI6 = 0
for c in ep6['cenas']:
    if c['id'] == 'cerco': break
    INI6 += c['duracaoSegundos']
D6 = 4.6          # o Ep7 abre no corredor do Ep6 em 4,6 s da cena (camera parada em zoom 1, luzes acesas)
RELOGIO = R(INI6 + D6)
teo6 = copy.deepcopy(E6['teo'])
for k in ('poses', 'deCostas', 'sustos', 'rosto', 'suor'):
    teo6.pop(k, None)
toco3 = {"comprimento": 3, "semPonta": False, "em": -100, "escala": 1.6, "anguloGraus": 140}
toco1 = {"comprimento": 1, "semPonta": True, "em": -100, "escala": 1.6, "anguloGraus": 140}
BORRACHA_40 = copy.deepcopy(E6['borracha'])
SUOR = copy.deepcopy(E6['teo']['suor'])

def rosto(expr, olhar=None):
    return {"trocaSegundos": 0.12, "piscar": {}, "expressoes": expr,
            "olhar": olhar or {"inicial": {"x": 0, "y": 0}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12, "chaves": []}}

def teo_cerco(poses, expr, deCostas=None, sustos=None, olhar=None, suor=None):
    t = copy.deepcopy(teo6)
    t['poses'] = poses
    t['deCostas'] = deCostas or []
    t['sustos'] = sustos or []
    t['rosto'] = rosto(expr, olhar)
    if suor: t['suor'] = suor
    return t

cerco = copy.deepcopy(E6['cerco'])
cerco['luzes']['acendeEm'] = [-10] * len(cerco['luzes']['acendeEm'])   # ja acesas
cerco['reacao']['sombras']['em'] = 3.7
PASSO1 = {"em": 1.35, "segundos": 0.55, "dz": -1.0, "subirM": 0.06}
cerco['multidao']['passos'] = [PASSO1]
cerco['planos'] = [
    {"em": 0, "tipo": "corredor", "teo": {"x": 300, "y": 2080, "escala": 1.3}},
    {"em": 3.6, "tipo": "reacao", "teo": {"x": 540, "y": 2700, "escala": 2.15}},
]
cenas = []

# ============ 1. cerco (8 s) ============
cenas.append({
    "id": "cerco", "cenario": "cerco", "duracaoSegundos": DUR['cerco'], "relogioSegundos": RELOGIO,
    "camera": {"de": {"x": 540, "y": 1000, "zoom": 1.0}, "para": {"x": 540, "y": 990, "zoom": 1.04}, "curva": "suave",
               "deriva": {"amplitudePx": 3, "grausMax": 0.08, "cicloSegundos": 7},
               "planos": [{"em": 3.6, "de": {"x": 540, "y": 960, "zoom": 1.0}, "para": {"x": 540, "y": 930, "zoom": 1.08}}]},
    "cerco": cerco,
    "teo": teo_cerco([{"em": 0, "pose": "neutro"}, {"em": 5.0, "pose": "olhaAsMaos"}, {"em": 5.9, "pose": "olhaToco"},
                      {"em": 6.8, "pose": "olhaBorracha"}],
                     [{"em": 0, "olhos": "aberto", "sobrancelhas": "preocupadas", "boca": "fechada"},
                      {"em": 3.6, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "tensa"},
                      {"em": 5.0, "olhos": "aberto", "sobrancelhas": "preocupadas", "boca": "fechada"}],
                     deCostas=[{"de": 0, "ate": 3.6}], sustos=[{"em": 1.4, "intensidade": -0.3}],
                     olhar={"inicial": {"x": 0, "y": 0}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                            "chaves": [{"em": 3.8, "x": -0.4, "y": 0}, {"em": 4.4, "x": 0.4, "y": 0}, {"em": 5.0, "x": 0, "y": 0.8},
                                       {"em": 5.9, "x": -0.6, "y": 0.8}, {"em": 6.8, "x": 0.6, "y": 0.8}]}),
    "borracha": BORRACHA_40, "tocoNaMao": toco3,
    "hq": {"onomatopeias": [{"semente": "tum", "em": 1.5, "ate": 2.35, "texto": "TUM.", "x": 760, "y": 640, "fontePx": 90,
                             "anguloGraus": -5, "entrada": "estalo", "contornoPx": 6, "tremePx": 1.5}]},
    "sons": [{"em": 0, "nome": "zumbido-luzes", "nota": "o corredor aceso, todo mundo parado"},
             {"em": 1.4, "nome": "passo-juntos", "nota": "um passo so, de todos ao mesmo tempo"},
             {"em": 3.7, "nome": "passos-atras", "nota": "as sombras chegando pela porta de tras"}],
})

# ============ 2. decisao (8 s) ============
c2d = copy.deepcopy(cerco)
c2d['multidao']['passos'] = [dict(PASSO1, em=-50)]
c2d['reacao']['sombras']['em'] = -50
c2d['planos'] = [{"em": 0, "tipo": "mao"}, {"em": 4.4, "tipo": "reacao", "teo": {"x": 540, "y": 2700, "escala": 2.15}}]
c2d['mao']['aperta'] = {"em": 0.5, "segundos": 0.45, "quanto": 0.07}
cenas.append({
    "id": "decisao", "cenario": "cerco", "duracaoSegundos": DUR['decisao'],
    "camera": {"de": {"x": 540, "y": 1000, "zoom": 1.0}, "para": {"x": 540, "y": 990, "zoom": 1.08}, "curva": "suave",
               "deriva": {"amplitudePx": 3, "grausMax": 0.08, "cicloSegundos": 7},
               "planos": [{"em": 4.4, "de": {"x": 540, "y": 1380, "zoom": 1.4}, "para": {"x": 540, "y": 1400, "zoom": 1.55}}]},
    "cerco": c2d,
    "teo": teo_cerco([{"em": 0, "pose": "olhaAsMaos"}],
                     [{"em": 0, "olhos": "aberto", "sobrancelhas": "preocupadas", "boca": "fechada"},
                      {"em": 5.4, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "fechada"},
                      {"em": 6.2, "olhos": "semicerrado", "sobrancelhas": "franzidas", "boca": "sorrisoDeLado"}],
                     olhar={"inicial": {"x": 0, "y": 0.8}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                            "chaves": [{"em": 5.4, "x": 0, "y": 0}]}),
    "borracha": BORRACHA_40, "tocoNaMao": toco3,
    "hq": {"linhasFoco": [{"semente": "foco-mao-ep7", "em": 0.5, "ate": 4.4, "centro": {"x": 540, "y": 1180},
                           "raioLivrePx": 420, "variacaoRaio": 0.3, "quantas": 64, "larguraPx": [10, 34],
                           "entradaSegundos": 0.25, "saidaSegundos": 0.01, "opacidade": 0.8},
                          {"semente": "foco-decide", "em": 6.2, "ate": 8.0, "centro": {"x": 540, "y": 900},
                           "raioLivrePx": 380, "variacaoRaio": 0.3, "quantas": 64, "larguraPx": [10, 34],
                           "entradaSegundos": 0.25, "saidaSegundos": 0.01, "opacidade": 0.8}]},
    "sons": [{"em": 0.5, "nome": "aperto", "nota": "as maos apertam o toquinho e a borracha"},
             {"em": 6.2, "nome": "decisao", "nota": "um acorde curto"}],
})

# ============ 3. ultimo-traco (20 s) ============
RISCO_INI, RISCO_DUR = 2.4, 13.0
RISCO_FIM = RISCO_INI + RISCO_DUR
VIDA = RISCO_FIM + 0.2
SOME = VIDA + 1.3
PASSO2 = {"em": 6.5, "segundos": 0.55, "dz": -1.0, "subirM": 0.06}
c3 = copy.deepcopy(cerco)
c3['multidao']['passos'] = [dict(PASSO1, em=-50), PASSO2]
c3['reacao']['sombras']['em'] = -50
c3['planos'] = [
    {"em": 0, "tipo": "corredor", "teo": {"x": 300, "y": 2080, "escala": 1.3}},
    {"em": 2.0, "tipo": "chao"},
    {"em": 6.3, "tipo": "corredor", "teo": {"x": 300, "y": 2080, "escala": 1.3}},
    {"em": 7.6, "tipo": "chao"},
    {"em": 11.6, "tipo": "reacao", "teo": {"x": 540, "y": 2230, "escala": 2.15}},
    {"em": 12.8, "tipo": "chao"},
]
# Ruas: a da janela da passagem e a das cenas 4 a 6 sao a MESMA (rua e porta do ep. 2)
rua = copy.deepcopy(c2['fuga-casa']['rua'])
rua['semente'] = 'rua-ep7'
rua['esquerda'], rua['direita'] = -800, 1900
rua['tijolos'] = [{"x": -560, "y": 1120}, {"x": -260, "y": 640}, {"x": 560, "y": 1050}, {"x": 880, "y": 700},
                  {"x": 1250, "y": 1120}, {"x": 1560, "y": 640}, {"x": 140, "y": 260}, {"x": 700, "y": 300}]
porta = copy.deepcopy(c2['fuga-casa']['porta'])
porta.pop('abrir', None); porta.pop('fechar', None)
porta['semente'] = 'porta-teo-ep7'
porta['x'] = 300
poste = {"semente": "poste-ep7", "x": 860, "baseY": rua['meioFioY'] - 40, "topoY": 420, "lado": -1, "traco": TRACO}
ruaNoite = {"rua": rua, "porta": porta, "poste": poste, "escuro": 0.55,
            "luz": {"raioPx": 280, "forca": 0.55, "cone": 0.12}}
desenho3 = {
    "semente": "rua-ep7", "x": 540, "y": 900, "escala": 1.0, "plano": 1,
    "risco": {"inicio": RISCO_INI, "duracao": RISCO_DUR, "pausaEntreTracos": 0.25},
    "traco": {"pressao": {"espessura": 11, "pontas": 0.35, "variacao": 0.18},
              "irregularidade": {"amplitude": 1.6, "ondaPx": 60},
              "segundaPassada": {"fracaoEspessura": 0.45, "amplitude": 1.6}},
    "lapis": {"comprimento": 3, "encolherAte": 1, "anguloGraus": 30, "escala": 2.8, "entradaSegundos": 0.3,
              "levantarPx": 40, "balancoGraus": 4, "fora": "fica", "afastamento": {"x": 80, "y": 120}},
    "vida": {"em": VIDA, "entradaCorSegundos": 0.25,
             "estalo": {"intensidade": 1, "limite": 0.08, "frequencia": 2.6, "amortecimento": 5},
             "ferver": {"quadrosPorPasso": 3, "amplitude": 1.0, "ondaPx": 55}},
    "someEm": SOME,
}
chao = {
    "semente": "chao-ep7", "placaPx": 300, "traco": TRACO_LEVE, "desenho": desenho3,
    "semPontaEm": R(RISCO_FIM + 0.05),
    "braco": {"ombro": {"x": 1250, "y": 2250}, "larguraPx": 110, "maoRaioPx": 46},
    "agarra": {"ombro": {"x": -500, "y": 200}, "de": {"x": -150, "y": 500}, "para": {"x": 170, "y": 1180},
               "em": R(RISCO_FIM - 1.7), "segundos": 1.7, "recuaEm": R(VIDA + 0.1), "recuaSegundos": 0.45,
               "larguraPx": 120, "maoRaioPx": 56},
    "passagem": {"em": SOME, "abreSegundos": 0.35, "bordaPx": 26,
                 "regiao": {"x": 0, "y": 380, "largura": 1080, "altura": 1620}, "ruaNoite": ruaNoite},
}
cenas.append({
    "id": "ultimo-traco", "cenario": "cerco", "duracaoSegundos": DUR['ultimo-traco'],
    "camera": {"de": {"x": 540, "y": 1000, "zoom": 1.0}, "deriva": {"amplitudePx": 3, "grausMax": 0.08, "cicloSegundos": 7},
               "planos": [{"em": 2.0, "de": {"x": 540, "y": 960, "zoom": 1.0}, "para": {"x": 560, "y": 1000, "zoom": 1.06}},
                          {"em": 6.3, "de": {"x": 740, "y": 1450, "zoom": 2.0}, "para": {"x": 740, "y": 1400, "zoom": 2.1}},
                          {"em": 7.6, "de": {"x": 540, "y": 1000, "zoom": 1.08}, "para": {"x": 520, "y": 980, "zoom": 1.12}},
                          {"em": 11.6, "de": {"x": 540, "y": 880, "zoom": 1.25}, "para": {"x": 540, "y": 860, "zoom": 1.35}},
                          {"em": 12.8, "de": {"x": 540, "y": 960, "zoom": 1.0}, "para": {"x": 540, "y": 960, "zoom": 1.0}},
                          {"em": R(SOME + 1.0), "de": {"x": 540, "y": 960, "zoom": 1.0}, "para": {"x": 540, "y": 900, "zoom": 2.3}, "curva": "suave"}]},
    "cerco": c3, "chao": chao,
    "teo": teo_cerco([{"em": 0, "pose": "neutro"}, {"em": 0.5, "pose": "agachadoDesenha"}, {"em": 11.6, "pose": "agachado"}],
                     [{"em": 0, "olhos": "aberto", "sobrancelhas": "franzidas", "boca": "fechada"},
                      {"em": 11.6, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "tensa"}],
                     deCostas=[{"de": 0, "ate": 11.6}],
                     olhar={"inicial": {"x": 0, "y": 0.6}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                            "chaves": [{"em": 11.6, "x": -0.5, "y": 0.5}, {"em": 12.2, "x": 0.3, "y": 0.8}]},
                     suor=dict(SUOR, semente="suor-traco", relogioSegundos=0,
                               intensidade=[{"em": 0, "valor": 0}, {"em": 11.5, "valor": 0}, {"em": 11.65, "valor": 0.9},
                                            {"em": 12.8, "valor": 0}])),
    "hq": {"onomatopeias": [{"semente": "tum2", "em": 6.55, "ate": 7.5, "texto": "TUM.", "x": 820, "y": 900, "fontePx": 90,
                             "anguloGraus": 6, "entrada": "estalo", "contornoPx": 6, "tremePx": 1.5}]},
    "sons": [{"em": RISCO_INI, "nome": "lapis-riscando", "nota": "sem parar, ate %.1f s" % RISCO_FIM},
             {"em": 6.5, "nome": "passo-juntos", "nota": "mais um passo de todos"},
             {"em": R(RISCO_FIM), "nome": "traco-fecha", "nota": "o ultimo traco fecha a moldura"},
             {"em": VIDA, "nome": "magia", "nota": "vermelho, fervura"},
             {"em": SOME, "nome": "passagem-abre", "nota": "a rua la embaixo: grilos"}],
})

# ============ ruaNoite: teo base ============
X_TEO, Y_TEO, ESC_TEO = 470, 1640, 1.3
def teo_rua(poses, expr, olhar=None, **extra):
    t = copy.deepcopy(teo6)
    t.update({"x": X_TEO, "y": Y_TEO, "escala": ESC_TEO, "poses": poses, "deCostas": [], "sustos": [],
              "rosto": rosto(expr, olhar)})
    t.pop('suor', None)
    t.update(extra)
    return t

# a passagem no alto (onde ele caiu); a borracha fecha em espiral
PX, PY, PW, PH = 760, 760, 230, 88
def espiral(ini, fim, voltas=3.0, n=260):
    pts = []
    for i in range(n + 1):
        u = i / n
        s = 1 - u
        a = -math.pi / 2 + 2 * math.pi * voltas * u
        c, si = math.cos(a), math.sin(a)
        k = 1 / max(abs(c) / PW, abs(si) / PH, 1e-6)
        pts.append({"x": R(PX + c * k * s), "y": R(PY + si * k * s)})
    return pts
# v3: muito rapido (1,8 s), a mao dando voltas em espiral; a passagem fecha aos solavancos dentro da nuvem
FECHA_INI, FECHA_FIM = 1.9, 3.7
fecha = {"semente": "fecha-ep7", "inicio": FECHA_INI, "fim": FECHA_FIM, "pontos": espiral(FECHA_INI, FECHA_FIM, voltas=7.0),
         "pincel": {"rx": 30, "ry": 14}, "passoPx": 12, "bordaPx": 4,
         "farelos": {"porSegundo": 26, "vidaSegundos": 1.1, "velocidadePx": [80, 260], "gravidadePx": 1500,
                     "quedaPx": [760, 860], "tamanhoPx": [8, 14]},
         "mao": {"dx": 0, "dy": 40, "entradaSegundos": 0.4}}
CABECAS = [{"fx": -0.6, "escala": 0.9}, {"fx": 0.05, "escala": 1.0}, {"fx": 0.62, "escala": 0.85}]
passagem_aberta = {"x": PX, "y": PY, "meiaLargura": PW, "meiaAltura": PH, "bordaPx": 18,
                   "fecha": dict(fecha, inicio=1000, fim=1001), "cabecas": CABECAS}
CHAPEU_CHAO = {"x": 640, "y": 1690}
# o chapeu tem UM tamanho no mundo: ~0,55 da cabeca do Teo (0,7 da escala dele)
CHAPEU_ESC = R(0.7 * ESC_TEO)
cam_rua = {"de": {"x": 540, "y": 1150, "zoom": 1.0}, "deriva": {"amplitudePx": 3, "grausMax": 0.1, "cicloSegundos": 7},
           "semente": "camera-rua-ep7"}

# ============ 4. outro-lado (4 s) ============
QUEDA = {"em": 0.25, "segundos": 0.45, "alturaPx": 900}
POUSO = QUEDA['em'] + QUEDA['segundos']
cenas.append({
    "id": "outro-lado", "cenario": "ruaNoite", "duracaoSegundos": DUR['outro-lado'], "camera": cam_rua,
    "ruaNoite": ruaNoite, "passagem": passagem_aberta, "queda": QUEDA,
    "teo": teo_rua([{"em": 0, "pose": "sentadoChao"}],
                   [{"em": 0, "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "aberta"},
                    {"em": R(POUSO + 0.5), "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"}],
                   olhar={"inicial": {"x": 0, "y": 0}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                          "chaves": [{"em": R(POUSO + 0.6), "x": -0.6, "y": 0}, {"em": R(POUSO + 1.4), "x": 0.6, "y": 0},
                                     {"em": R(POUSO + 2.2), "x": 0, "y": -0.8}]},
                   sustos=[{"em": R(POUSO), "intensidade": 0.8}]),
    "borracha": BORRACHA_40, "tocoNaMao": toco1,
    "hq": {"onomatopeias": [{"semente": "pof", "em": R(POUSO), "ate": R(POUSO + 0.9), "texto": "POF!", "x": 800, "y": 1480,
                             "fontePx": 100, "anguloGraus": -6, "entrada": "estalo", "contornoPx": 6, "tremePx": 1.5}]},
    "sons": [{"em": 0.25, "nome": "queda", "nota": ""}, {"em": R(POUSO), "nome": "pof", "nota": "cai sentado na calcada"},
             {"em": 1.5, "nome": "grilos", "nota": "a noite da rua dele"}],
})

# ============ 5. apaga-caminho (8,5 s, v3: rapido, nuvem de cartoon) ============
LEVANTA = 1.4
PERNA = {"x": 780, "em": 0.6, "desceSegundos": 0.7, "comprimentoPx": 300, "sobeEm": 3.0, "sobeSegundos": 0.3, "larguraPx": 56}
NUVEM = {"semente": "nuvem-ep7", "em": R(FECHA_INI - 0.1), "ate": FECHA_FIM, "entradaSegundos": 0.15, "saidaSegundos": 0.6,
         "x": PX, "y": PY, "raioX": PW + 10, "raioY": PH + 30,
         "bolotas": {"quantas": 22, "raioPx": [34, 62], "ferveRapidez": 6, "ferveAmplitude": 14},
         "farelos": {"porSegundo": 40, "vidaSegundos": 0.7, "velocidadePx": [250, 600], "tamanhoPx": [8, 14]},
         "linhas": {"quantas": 14, "comprimentoPx": [60, 130], "quadrosPorTroca": 2},
         "bracos": {"ombro": {"x": X_TEO + 30, "y": 1230}, "quantos": 3, "larguraPx": 30, "maoRaioPx": 18, "quadrosPorTroca": 2}}
CHAPEU = {"em": 3.25, "segundos": 0.7, "de": {"x": 780, "y": 820}, "para": CHAPEU_CHAO, "voltas": 1.25, "escala": CHAPEU_ESC,
          "anguloFinalGraus": 8}
bor5 = {"tamanhos": [{"em": FECHA_INI, "valor": 40}, {"em": FECHA_FIM, "valor": 0}],
        "naMao": dict(BORRACHA_40['naMao'], ate=FECHA_FIM)}
cenas.append({
    "id": "apaga-caminho", "cenario": "ruaNoite", "duracaoSegundos": DUR['apaga-caminho'], "camera": cam_rua,
    "ruaNoite": ruaNoite,
    "passagem": {"x": PX, "y": PY, "meiaLargura": PW, "meiaAltura": PH, "bordaPx": 18, "fecha": fecha,
                 "cabecas": CABECAS, "perna": PERNA, "chapeu": CHAPEU,
                 "solavancos": 6, "nuvem": NUVEM},
    "teo": teo_rua([{"em": 0, "pose": "sentadoOlhaCima"}, {"em": LEVANTA, "pose": "neutro"},
                    {"em": FECHA_FIM + 0.4, "pose": "olhaBorracha"}, {"em": 6.6, "pose": "sentadoChao"}],
                   [{"em": 0, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "tensa"},
                    {"em": FECHA_INI, "olhos": "aberto", "sobrancelhas": "franzidas", "boca": "tensa"},
                    {"em": FECHA_FIM + 0.4, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"},
                    {"em": 6.6, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "ofegante"}],
                   olhar={"inicial": {"x": 0, "y": -0.9}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                          "chaves": [{"em": FECHA_FIM + 0.4, "x": 0.6, "y": 0.6}, {"em": 6.6, "x": 0, "y": 0}]},
                   sustos=[{"em": 0.65, "intensidade": -0.4}]),
    "semSeparacao": [{"de": LEVANTA, "ate": FECHA_FIM + 0.4}],
    "borracha": bor5, "tocoNaMao": toco1,
    "hq": {"onomatopeias": [{"semente": "fsssh", "em": FECHA_INI, "ate": R(FECHA_FIM + 0.2), "texto": "FSSSSSH!", "x": 640, "y": 470,
                             "fontePx": 140, "anguloGraus": -8, "entrada": "estalo", "contornoPx": 7, "tremePx": 4}]},
    "sons": [{"em": 0.6, "nome": "perna-desce", "nota": "um seguranca tenta descer"},
             {"em": FECHA_INI, "nome": "borracha-esfrega", "nota": "FSSSH ate %.1f s" % FECHA_FIM},
             {"em": 3.0, "nome": "perna-sobe", "nota": "puxa a perna na ultima hora"},
             {"em": 3.25, "nome": "chapeu-cai", "nota": ""}, {"em": FECHA_FIM, "nome": "silencio", "nota": "a passagem sumiu"}],
})

# ============ 6. silencio (7 s) ============
MAO_EM, MAO_ATE = 2.6, 5.2
PEGA = 6.1
cenas.append({
    "id": "silencio", "cenario": "ruaNoite", "duracaoSegundos": DUR['silencio'], "camera": cam_rua,
    "ruaNoite": ruaNoite,
    "chapeuChao": {"x": CHAPEU_CHAO['x'], "y": CHAPEU_CHAO['y'], "escala": CHAPEU_ESC, "anguloGraus": 8, "pegaEm": PEGA,
                   "naMao": {"escala": 0.7, "anguloGraus": 0, "deslocamento": {"x": 0, "y": 30}}},
    "maoAberta": {"em": MAO_EM, "ate": MAO_ATE, "x": 540, "y": 1020, "escala": 2.4,
                  "toco": {"comprimento": 1, "escala": 1.6, "anguloGraus": -70},
                  "farelos": {"semente": "farelos-vento", "quantos": 14, "em": 3.2, "segundos": 1.0, "ventoPx": 700,
                              "subirPx": 160, "vidaSegundos": 1.0}},
    "teo": teo_rua([{"em": 0, "pose": "sentadoChao"}, {"em": 5.4, "pose": "sentadoOlhaMao"}, {"em": 6.6, "pose": "sentadoChao"}],
                   [{"em": 0, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "ofegante"},
                    {"em": 5.2, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "fechada"}],
                   olhar={"inicial": {"x": 0, "y": 0}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                          "chaves": [{"em": 5.4, "x": 0.8, "y": 0.6}]},
                   idle={"respiracao": {"amplitudePx": 6, "cicloSegundos": 1.4}, "balanco": {"graus": 0.6, "cicloSegundos": 4}},
                   alcances=[{"em": 5.4, "chegaSegundos": 0.6, "soltaEm": PEGA, "soltaSegundos": 0.5,
                              "alvo": {"x": CHAPEU_CHAO['x'], "y": CHAPEU_CHAO['y'] - 10}}]),
    "tocoNaMao": toco1,
    "hq": {"baloes": [{"semente": "reticencias", "em": 0.8, "ate": 2.5, "texto": "...", "x": 640, "y": 900, "largura": 220,
                       "altura": 150, "fontePx": 90, "rabicho": {"x": 440, "y": 1130}, "traco": TRACO}]},
    "sons": [{"em": 0, "nome": "grilos", "nota": "so o grilo e o poste"},
             {"em": 3.2, "nome": "vento", "nota": "leva os farelos da borracha"}],
})

# ============ 7. em-casa (16 s) ============
r1 = c1['rabisco']
DES_INI, DES_DUR = 3.2, 5.2
maca = copy.deepcopy(r1['desenho']['config'])
maca['semente'] = 'maca-ep7'
maca['risco'] = {"inicio": DES_INI, "duracao": DES_DUR, "pausaEntreTracos": 0.2}
maca['lapis']['comprimento'] = 160          # um lapis comum, novo, com ponta
maca.pop('vida', None); maca.pop('someEm', None)   # nao ganha vida
teo7 = copy.deepcopy(r1['teo'])
teo7['alcances'] = [{"em": 0.0, "chegaSegundos": 0.75, "soltaEm": 1.0, "soltaSegundos": 0.5,
                     "alvo": {"x": 385, "y": 1322}}]
teo7['rosto'] = rosto([{"em": 0, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "fechada"},
                       {"em": DES_INI, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "fechada"},
                       {"em": 8.6, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"},
                       {"em": 10.4, "olhos": "aberto", "sobrancelhas": "neutras", "boca": "fechada"}],
                      # v3: nao sorri; termina ENCARANDO a maca, serio e parado
                      {"inicial": {"x": -0.6, "y": 0.6}, "cabecaSegue": 0.3, "atrasoCabecaSegundos": 0.12,
                       "chaves": [{"em": 1.6, "x": 0.4, "y": 0.75}, {"em": 8.6, "x": 0.6, "y": 0.65}]})
casa = {
    "id": "em-casa", "cenario": "quarto", "duracaoSegundos": DUR['em-casa'],
    "camera": {"de": {"x": 540, "y": 1150, "zoom": 1.12}, "para": {"x": 560, "y": 1220, "zoom": 1.3},
               "deriva": {"amplitudePx": 3, "grausMax": 0.15, "cicloSegundos": 7}, "semente": "camera-quarto-ep7"},
    "mesa": r1['mesa'], "folha": r1['folha'], "janela": r1['janela'],
    "desenho": {"nome": "maca", "config": maca},
    "lapisDesde": R(DES_INI - 0.8),   # ele pega o lapis comum depois de deixar o toquinho
    # logo depois da maca pronta: a sombra de um perseguidor passa la fora, discreta (ele nao reage)
    "sombraJanela": {"em": 9.0, "ate": 10.3, "deX": 640, "paraX": 1020, "y": 760, "escala": 0.55,
                     "opacidade": 0.2, "esmaecerSegundos": 0.25},
    "objetosMesa": {"chapeu": {"x": 200, "y": 1300, "escala": R(0.7 * teo7['escala']), "anguloGraus": -6},
                    "toco": {"em": 1.0, "x": 360, "y": 1335, "comprimento": 1, "escala": 1.2, "anguloGraus": 80, "semPonta": True}},
    "teo": teo7,
    "sons": [{"em": 1.0, "nome": "toquinho-na-mesa", "nota": "tic"}, {"em": DES_INI, "nome": "lapis-riscando", "nota": "lapis comum"},
             {"em": 8.6, "nome": "silencio", "nota": "nada acontece; ele so encara a maca"}],
}
cenas.append(casa)

# ============ 8. fim (3 s) + vinheta (4 s) ============
fim = desloca(copy.deepcopy(casa), -DUR['em-casa'])
fim['id'] = 'fim'
fim['duracaoSegundos'] = DUR['fim']
fim['relogioSegundos'] = R(INI['fim'])
fim['camera'] = {"de": {"x": 560, "y": 1220, "zoom": 1.3}, "deriva": {"amplitudePx": 3, "grausMax": 0.15, "cicloSegundos": 7},
                 "semente": "camera-quarto-ep7"}
fim['pretoEm'] = 0   # v3: corte seco para o FIM
fim['hq'] = {"recordatorios": [{"semente": "fim", "em": 0.15, "texto": "FIM", "x": 540, "y": 960, "largura": 480, "altura": 220,
                                "fontePx": 130, "entrelinha": 1.02, "anguloGraus": -2, "entraDe": 1, "entradaSegundos": 0.3,
                                "segundosPorLetra": 0.06, "bordaPx": 8, "sombraPx": 12, "estalo": [1.08, 0.97, 1.01],
                                # o "?" que entra com pop logo depois do FIM (FIM?), 0,7 s depois da ultima letra
                                "interrogacaoEm": 1.35,
                                "interrogacao": {"dx": 132, "dy": -6, "escala": 1.15, "anguloGraus": 10,
                                                 "mola": {"damping": 7, "stiffness": 260, "mass": 0.6},
                                                 "tremido": {"px": 5, "segundos": 0.3},
                                                 "linhas": {"quantas": 7, "raioPx": 70, "comprimentoPx": 40, "segundos": 0.35}}}]}
fim['sons'] = [{"em": 0.3, "nome": "maquina-escrever", "nota": "FIM"}, {"em": 1.35, "nome": "pop", "nota": "o ? de FIM?"}]
cenas.append(fim)
vin = copy.deepcopy(c6['vinheta'])
vin['vinheta']['lapis']['comprimento'] = 160    # o lapis comum
vin['vinheta']['lapis']['semPonta'] = False
cenas.append(vin)

# ============ v3: o contador de HQ (cenas 1 a 5), em TEMPO DO EPISODIO ============
I3, I5 = INI['ultimo-traco'], INI['apaga-caminho']
CONTADOR = {
    "semente": "contador-ep7", "em": 0.4, "ate": R(I5 + FECHA_FIM + 0.35), "entradaSegundos": 0.35, "saidaSegundos": 0.3,
    "x": 190, "y": 150, "largura": 300, "altura": 170, "anguloGraus": -2, "letraPx": 44, "bordaPx": 6, "sombraPx": 9,
    "lapis": [{"em": 0, "valor": 3}, {"em": R(I3 + RISCO_INI + RISCO_DUR / 2), "valor": 2}, {"em": R(I3 + RISCO_FIM), "valor": 1}],
    "borracha": [{"em": 0, "valor": 40}, {"em": R(I5 + FECHA_INI), "valor": 40}, {"em": R(I5 + FECHA_FIM), "valor": 0}],
    "tremido": {"px": 6, "segundos": 0.35},
    # o icone do lapis perde a ponta junto com o toquinho (o ultimo traco)
    "semPontaEm": R(I3 + RISCO_FIM),
    # some no corte dos pes avancando (a multidao de perto, com rostos no canto do contador)
    "ocultar": [{"de": R(I3 + 6.3), "ate": R(I3 + 7.6)}],
}
for c in cenas:
    if c['id'] in ('cerco', 'decisao', 'ultimo-traco', 'outro-lado', 'apaga-caminho'):
        c.setdefault('hq', {})['contador'] = desloca(copy.deepcopy(CONTADOR), -INI[c['id']])

sb = {"fps": FPS, "largura": 1080, "altura": 1920, "cenas": cenas}
os.makedirs(P7, exist_ok=True)
with open(P7 + 'storyboard.json', 'w', encoding='utf-8') as f:
    json.dump(sb, f, ensure_ascii=False, indent=2); f.write(chr(10))
nota = ("PROVISORIO: tempos estimados (sem audio), 0,12 s + 0,055 s por letra, 0,04 s entre palavras e 0,6 s entre "
        "frases. Ep7 v2 (roteiro-ep7.md, 08/12/2026): as quatro falas.")
with open(P7 + 'timestamps.json', 'w', encoding='utf-8') as f:
    json.dump({"provisorio": True, "nota": nota, "palavras": palavras}, f, ensure_ascii=False, indent=2); f.write(chr(10))
for k in ORDEM:
    print('%-14s inicio %6.2f s  quadro %5d  dur %5.2f' % (k, INI[k], round(INI[k] * FPS), DUR[k]))
print('total', acc, 'relogio cena 1', RELOGIO)
for nome, n in (('narr-0', N0), ('narr-1', N1), ('narr-2', N2), ('narr-3', N3), ('narr-4', N4)):
    print(nome, n[0]['inicio'], n[-1]['fim'])
