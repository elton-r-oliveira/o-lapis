# Gera o storyboard e os timestamps do Ep5 (roteiro-ep5.md) a partir do backup
# (vidro + vinheta) e das configs aprovadas do Ep4.
import json, copy, re, sys
import os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'base') + '/'
P = r'E:/Projetos/o-lapis/public/episodios/ep5/'
base = json.load(open(S + 'storyboard-ep5-antes-producao.json', encoding='utf-8'))
ep4 = json.load(open(S + 'storyboard-ep4-final-aprovado.json', encoding='utf-8'))
c4 = {c['id']: c for c in ep4['cenas']}
cb = {c['id']: c for c in base['cenas']}
FPS = 30

TRACO = {"pressao": {"espessura": 5, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.2, "ondaPx": 70}}
TRACO_LEVE = {"pressao": {"espessura": 3, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1, "ondaPx": 60}}
BALAO_TRACO = {"pressao": {"espessura": 7, "pontas": 0.3, "variacao": 0.15}, "irregularidade": {"amplitude": 2, "ondaPx": 60}}
DERIVA = {"amplitudePx": 3, "grausMax": 0.08, "cicloSegundos": 7}

# ---------------- o Teo e os segurancas (os mesmos do Ep4) ----------------
t12 = c4['cam-armarios']['teo']
TEO = {k: copy.deepcopy(v) for k, v in t12.items() if k in (
    'semente', 'acompanhamentoSegundos', 'cabelo', 'idle', 'deformacao', 'marcha', 'molaAcompanhamento')}
# na ponta dos pes: o andar fica curto e levantado (passo de desenho animado)
MARCHA_FININHO = copy.deepcopy(TEO['marcha'])
MARCHA_FININHO['andar'].update({"velocidade": 200, "passoPx": 52, "levantarPx": 34, "bracosGraus": 4,
                                "troncoGraus": 3, "quiquePx": 14, "quadrilPx": 2, "dobraCotoveloGraus": 0,
                                "cabecaBalancoGraus": 2, "achatar": 0, "cabeloGraus": 6})
LAPIS_TOCO = {"em": 0, "comprimento": 25, "escala": 0.5, "anguloGraus": 0, "deslocamento": {"x": 0, "y": 7.5},
              "trocas": [{"em": 0, "comprimento": 25, "deslocamento": {"x": 0, "y": 7.5}, "semPonta": True}]}
seg4 = c4['cam-armarios']['perseguidores']
def seguranca(i):
    p = copy.deepcopy(seg4[i])
    for k in ('trajeto', 'caminhadas', 'viradas', 'perfil', 'tremores', 'freadas', 'sentar', 'tonto', 'chapeuVoa', 'braco'):
        p.pop(k, None)
    return p
SEG_SEM_CHAPEU = dict(seguranca(0), chapeu=False)   # seguranca-1: perdeu o chapeu na trombada
def andar(inicio, fim, de, para, rampa=0.25, **kw):
    c = {"inicio": inicio, "fim": fim, "deX": de, "paraX": para, "rampaSegundos": rampa}
    c.update(kw); return c
def segAnda(inicio, fim, de, para, rampa=0.25, passo=95):
    return {"inicio": inicio, "fim": fim, "deX": de, "paraX": para, "rampaSegundos": rampa, "passoPx": passo,
            "levantarPx": 18, "bracosGraus": 14, "troncoGraus": 3, "quiquePx": 6, "quadrilPx": 0}
def segCorre(inicio, fim, de, para, rampa=0.2):
    return {"inicio": inicio, "fim": fim, "deX": de, "paraX": para, "rampaSegundos": rampa, "passoPx": 90,
            "levantarPx": 30, "bracosGraus": 30, "troncoGraus": 10, "quiquePx": 10, "quadrilPx": 0}
def rosto(expr, olhar, inicial={"x": 0.9, "y": 0}, **kw):
    r = {"trocaSegundos": 0.12, "piscar": {}, "expressoes": expr,
         "olhar": {"cabecaSegue": 0.6, "atrasoCabecaSegundos": 0.12, "inicial": inicial, "chaves": olhar}}
    r.update(kw); return r

# ---------------- o vestiario e o corredor (camera normal, sem efeito) ----------------
LOCKER_X = -1.6; LW = 0.62; IDX = 6
XL = LOCKER_X + IDX * LW + LW / 2         # meio do armario 27
W = 2.4
def corredor(camera, movArmario=None, movPorta=None):
    c = {"semente": "corredor-vestiario-ep5", "camera": camera, "xMin": -14, "xMax": 30, "larguraM": W, "alturaM": 2.9,
         "ladrilhoM": 0.6, "rodapeM": 0.12,
         "luminarias": [],
         "traco": TRACO, "tracoLeve": TRACO_LEVE,
         "armarios": {"x": LOCKER_X, "quantos": 9, "larguraM": LW, "alturaM": 1.9, "rodapeM": 0.1, "numeroInicial": 21,
                      "cadeados": [0, 2, 3, 7],
                      "abre": {"indice": IDX, "dobradica": "esquerda", "movimentos": movArmario or []}},
         "placas": [{"x": 0.6, "alturaM": 2.45, "larguraM": 1.1, "alturaPlacaM": 0.24, "texto": "VESTIÁRIO"},
                    {"x": 14.6, "alturaM": 2.35, "larguraM": 1.2, "alturaPlacaM": 0.24, "texto": "LAB 7", "seta": 1}],
         "portas": [{"x": 16.0, "larguraM": 1.0, "alturaM": 2.1, "dobradica": "esquerda", "placa": "LAB 7",
                     "movimentos": movPorta or []}],
         "extintores": [{"x": 9.6}]}
    return c
CAM_LADO = {"x": 0, "z": -0.6, "olhoM": 1.25, "yawGraus": 0, "pitchGraus": -10, "focoPx": 720, "centro": {"x": 540, "y": 980}}
def camLado(x): return dict(CAM_LADO, x=x)

# ---------------- cena 1a: no escuro do armario ----------------
arm = copy.deepcopy(c4['armario'])
arm['id'] = 'armario-escuro'
arm['duracaoSegundos'] = 3.4
arm['camera'] = {"de": {"x": 540, "y": 900, "zoom": 1.07}, "para": {"x": 540, "y": 900, "zoom": 1.1}, "curva": "linear",
                 "deriva": {"amplitudePx": 3, "grausMax": 0.1, "cicloSegundos": 6}}
a = arm['armario']
a['semente'] = 'armario-teo-ep5'
a['expressoes'] = [{"em": 0, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "tensa"},
                   {"em": 2.6, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"}]
a['olhar'] = {"inicial": {"x": 0, "y": 0}, "segundos": 0.22,
              "chaves": [{"em": 0.5, "x": -0.85, "y": 0}, {"em": 1.3, "x": 0.85, "y": 0}, {"em": 2.1, "x": 0, "y": 0}]}
a['piscadas'] = [{"em": 2.35, "segundos": 0.16}]
a['respiracao'] = {"cicloSegundos": 1.4, "chaves": [{"em": 0, "amplitudePx": 0}, {"em": 2.6, "amplitudePx": 5}]}
a['sombras'] = []
a['gotas'] = [{"em": 0.2, "x": 78, "y": -55, "quedaPx": 120, "segundos": 1.8, "raioPx": 7}]
arm['sons'] = [{"em": 0, "nome": "silencio", "nota": "so o zumbido da luz la fora; ele escuta"},
               {"em": 2.6, "nome": "suspiro", "nota": "alivio"}]

# ---------------- cena 1b: o armario 27 abre (NHEEEC) e ele sai de fininho ----------------
T_SAI = [{"x": XL, "z": W + 0.4}, {"x": XL, "z": 1.35}, {"x": 9, "z": 1.35}]
sai = {"id": "armario-sai", "cenario": "vigilancia", "duracaoSegundos": 5.2,
       "camera": {"de": {"x": 540, "y": 800, "zoom": 1.4}, "deriva": DERIVA, "semente": "corredor-ep5"},
       "corredor": corredor(camLado(XL), movArmario=[{"em": 0.4, "graus": 78, "segundos": 1.6}]),
       "travelling": [{"em": 0, "x": 0}, {"em": 3.4, "x": 0}, {"em": 5.2, "x": 1.6}],
       "teoAlturaM": 1.75, "escalaPerseguidor": 1.25, "sombraNoChao": {"raioM": 0.3},
       "objetos": [{"tipo": "cabide", "x": 5.9, "z": 2.0, "alturaM": 1.5}],
       "teo": dict(copy.deepcopy(TEO), trajeto={"pontos": T_SAI, "raioM": 0.3}, marcha=MARCHA_FININHO,
                   lapisNaMao=LAPIS_TOCO,
                   poses=[{"em": 0, "pose": "neutro"}, {"em": 2.7, "pose": "pontaDosPes", "mola": "pesada"}],
                   caminhadas=[andar(2.7, 3.7, 0, 1.45, rampa=0.3), andar(3.9, 5.6, 1.45, 3.3, rampa=0.3)],
                   deFrente=[{"de": 2.6, "ate": 3.75}],
                   rosto=rosto([{"em": 0, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "tensa"},
                                {"em": 2.6, "olhos": "semicerrado", "sobrancelhas": "franzidas", "boca": "fechada"}],
                               [{"em": 1.7, "x": -0.95, "y": 0}, {"em": 2.2, "x": 0.95, "y": 0},
                                {"em": 3.8, "x": 0.95, "y": 0}], inicial={"x": 0, "y": 0})),
       "hq": {"onomatopeias": [
           {"semente": "nheeec", "em": 0.45, "ate": 2.1, "texto": "NHÉÉÉC", "x": 720, "y": 440, "fontePx": 150,
            "anguloGraus": -8, "entrada": "letras", "segundosPorLetra": 0.16, "contornoPx": 9, "sombraPx": 8,
            "tremePx": 3, "onda": {"px": 10, "radPorLetra": 0.9, "radPorSegundo": 9}}]},
       "sons": [{"em": 0.4, "nome": "rangido-porta-metal", "nota": "NHEEEC: a porta do armario 27 abre devagar"},
                {"em": 1.7, "nome": "silencio", "nota": "ele espia: o vestiario vazio"},
                {"em": 2.7, "nome": "passinhos", "nota": "sai na ponta dos pes"}]}
# (saida de depuracao ep5-xl.txt removida)

# ---------------- cena 2: o disfarce ----------------
X0 = 4.3          # onde o Teo terminou a cena 1b (metros, no corredor)
T_LANE = {"pontos": [{"x": X0, "z": 1.35}, {"x": 16.0, "z": 1.35}, {"x": 16.5, "z": 2.0}, {"x": 16.5, "z": 3.4}], "raioM": 0.3}
SEG_LANE = {"pontos": [{"x": 9.4, "z": 2.0}, {"x": -10, "z": 2.0}], "raioM": 0.5}
CABIDE = {"tipo": "cabide", "x": 5.9, "z": 2.0, "alturaM": 1.5}
disf = {"id": "disfarce", "cenario": "vigilancia", "duracaoSegundos": 12.0,
        "camera": {"de": {"x": 540, "y": 800, "zoom": 1.4}, "deriva": DERIVA, "semente": "corredor-ep5"},
        "corredor": corredor(camLado(0), movArmario=[{"em": -5, "graus": 78, "segundos": 0.1}]),
        "travelling": [{"em": 0, "x": XL + 1.6}, {"em": 1.2, "x": 5.1}, {"em": 4.6, "x": 5.1}, {"em": 7.4, "x": 6.6},
                       {"em": 8.8, "x": 6.6}, {"em": 11.0, "x": 6.9}],
        "teoAlturaM": 1.75, "escalaPerseguidor": 1.25, "sombraNoChao": {"raioM": 0.3},
        "objetos": [dict(CABIDE, jalecoAte=2.5, oculosAte=2.5)],
        "teo": dict(copy.deepcopy(TEO), trajeto=T_LANE, marcha=MARCHA_FININHO, lapisNaMao=LAPIS_TOCO,
                    poses=[{"em": 0, "pose": "pontaDosPes"}, {"em": 0.8, "pose": "neutro", "mola": "pesada"},
                           {"em": 4.5, "pose": "pontaDosPes", "mola": "pesada"},
                           {"em": 7.55, "pose": "tchauzinho", "mola": "rapida"},
                           {"em": 8.6, "pose": "pontaDosPes", "mola": "pesada"},
                           {"em": 10.8, "pose": "assustado", "mola": "rapida"}],
                    acenos=[{"inicio": 7.7, "fim": 8.5, "cicloSegundos": 0.4, "graus": 22}],
                    caminhadas=[andar(-0.2, 0.9, 0, 0.75, rampa=0.25), andar(4.6, 7.3, 0.75, 2.0, rampa=0.3),
                                andar(8.7, 10.7, 2.0, 3.0, rampa=0.3)],
                    disfarces=[{"de": 2.5, "ate": 99, "jaleco": True, "oculos": True}],
                    alcances=[{"em": 1.95, "chegaSegundos": 0.35, "soltaEm": 2.45, "soltaSegundos": 0.25,
                               "alvo": {"x": 400, "y": -500}}],
                    sustos=[{"em": 2.5, "intensidade": 0.6}, {"em": 10.85, "intensidade": 0.8}],
                    rosto=rosto([{"em": 0, "olhos": "semicerrado", "sobrancelhas": "franzidas", "boca": "fechada"},
                                 {"em": 1.1, "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "sorriso"},
                                 {"em": 2.7, "olhos": "semicerrado", "sobrancelhas": "levantadas", "boca": "sorrisoDeLado"},
                                 {"em": 7.3, "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "tensa"},
                                 {"em": 7.6, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "sorrisoAmarelo"},
                                 {"em": 8.7, "olhos": "semicerrado", "sobrancelhas": "levantadas", "boca": "sorrisoDeLado"},
                                 {"em": 10.8, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "aberta"}],
                                [{"em": 0.85, "x": 0.7, "y": -0.5}, {"em": 2.8, "x": 0, "y": 0},
                                 {"em": 4.5, "x": 0.9, "y": 0}, {"em": 7.15, "x": 0.8, "y": -0.25},
                                 {"em": 8.7, "x": 0.9, "y": 0}, {"em": 10.95, "x": -0.95, "y": 0}],
                                inicial={"x": 0.9, "y": 0})),
        "perseguidores": [
            dict(copy.deepcopy(SEG_SEM_CHAPEU), trajeto=SEG_LANE, desde=4.6,
                 caminhadas=[segAnda(4.6, 7.4, 0, 1.9, rampa=0.3), segAnda(8.8, 9.9, 1.9, 2.7, rampa=0.25)],
                 viradas=[{"em": 0, "para": -1, "segundos": 0.01}, {"em": 7.2, "para": -0.4, "segundos": 0.15},
                          {"em": 8.8, "para": -1, "segundos": 0.15}, {"em": 10.45, "para": 1, "segundos": 0.12}],
                 acenos=[{"inicio": 7.95, "fim": 8.75, "cicloSegundos": 0.4, "graus": 18}])],
        "hq": {"onomatopeias": [
            {"semente": "ideia", "em": 1.15, "ate": 1.9, "texto": "!", "x": 430, "y": 760, "fontePx": 190,
             "entrada": "estalo", "contornoPx": 10, "sombraPx": 8, "tremePx": 3},
            {"semente": "vupt", "em": 2.45, "ate": 3.05, "texto": "VUPT!", "x": 400, "y": 780, "fontePx": 150,
             "anguloGraus": -8, "entrada": "estalo", "contornoPx": 9, "sombraPx": 8, "tremePx": 4},
            {"semente": "tip-1", "em": 4.95, "ate": 5.6, "texto": "TIP...", "x": 330, "y": 1600, "fontePx": 110,
             "anguloGraus": -6, "entrada": "letras", "segundosPorLetra": 0.06, "contornoPx": 7, "sombraPx": 6},
            {"semente": "tip-2", "em": 5.75, "ate": 6.4, "texto": "TIP...", "x": 720, "y": 1680, "fontePx": 110,
             "anguloGraus": 5, "entrada": "letras", "segundosPorLetra": 0.06, "contornoPx": 7, "sombraPx": 6},
            {"semente": "tip-3", "em": 6.55, "ate": 7.2, "texto": "TIP...", "x": 380, "y": 1720, "fontePx": 110,
             "anguloGraus": -4, "entrada": "letras", "segundosPorLetra": 0.06, "contornoPx": 7, "sombraPx": 6},
            {"semente": "tip-4", "em": 9.1, "ate": 9.8, "texto": "TIP...", "x": 760, "y": 1640, "fontePx": 110,
             "anguloGraus": 6, "entrada": "letras", "segundosPorLetra": 0.06, "contornoPx": 7, "sombraPx": 6},
            {"semente": "interroga", "em": 10.05, "ate": 10.7, "texto": "?!", "x": 480, "y": 870, "fontePx": 210,
             "entrada": "estalo", "contornoPx": 11, "sombraPx": 9, "tremePx": 4}],
            "baloes": [{"semente": "balao-ei", "em": 10.75, "ate": 11.95, "texto": "EI!", "x": 290, "y": 720,
                        "largura": 330, "altura": 220, "fontePx": 150, "anguloGraus": -5, "traco": BALAO_TRACO,
                        "rabicho": {"x": 470, "y": 985}, "alcanceRabicho": 1}]},
        "sons": [{"em": 0.85, "nome": "silencio", "nota": "ele ve o cabide com o jaleco"},
                 {"em": 1.15, "nome": "plim", "nota": "a ideia (!)"},
                 {"em": 2.45, "nome": "vupt", "nota": "veste o jaleco e os oculos num estalo"},
                 {"em": 4.95, "nome": "passinhos", "nota": "TIP... TIP... na ponta dos pes"},
                 {"em": 4.6, "nome": "passos-pesados", "nota": "o seguranca sem chapeu vem pelo corredor"},
                 {"em": 7.7, "nome": "silencio", "nota": "o tchauzinho; ele acena de volta"},
                 {"em": 10.05, "nome": "hein", "nota": "?! (ele percebe)"},
                 {"em": 10.75, "nome": "grito", "nota": "EI!"}]}

# ---------------- cena 3: a fuga ----------------
ANDOU_FIM = 3.0
PAINEL_RAIO = {"lado": 1, "dentes": 5, "amplitudePx": 46}
LINHAS_PAINEL = {"quantas": 40, "velocidadePx": 2600, "espessuraPx": [3, 10], "comprimentoPx": [160, 620]}
fuga = {"id": "fuga", "cenario": "vigilancia", "duracaoSegundos": 4.6,
        "camera": {"de": {"x": 540, "y": 800, "zoom": 1.4}, "deriva": DERIVA, "semente": "corredor-ep5"},
        "corredor": corredor(camLado(0), movArmario=[{"em": -5, "graus": 78, "segundos": 0.1}],
                             movPorta=[{"em": 2.6, "graus": 80, "segundos": 0.25}, {"em": 3.95, "graus": 0, "segundos": 0.25}]),
        "travelling": [{"em": 0, "x": 6.9}, {"em": 1.2, "x": 7.1}, {"em": 2.9, "x": 15.4}, {"em": 3.5, "x": 16.1},
                       {"em": 4.6, "x": 16.2}],
        "teoAlturaM": 1.75, "escalaPerseguidor": 1.25, "sombraNoChao": {"raioM": 0.3},
        "objetos": [dict(CABIDE, jalecoAte=-1, oculosAte=-1),
                    {"tipo": "jaleco", "em": 0.3, "de": {"x": 7.3, "z": 1.4, "alturaM": 1.2}, "para": {"x": 6.7, "z": 1.95},
                     "segundos": 0.45, "arcoM": 0.5, "voltas": -0.5,
                     "cobre": {"alturaM": 1.62, "segundos": 0.5, "caiSegundos": 0.25, "escala": 1.3}}],
        "teo": dict(copy.deepcopy(TEO), trajeto=dict(T_LANE, pontos=[{"x": X0 + ANDOU_FIM, "z": 1.35}] + T_LANE["pontos"][1:]),
                    lapisNaMao=LAPIS_TOCO,
                    poses=[{"em": 0, "pose": "assustado"}, {"em": 0.45, "pose": "neutro", "mola": "rapida"}],
                    caminhadas=[andar(0.45, 3.9, 0, 11.6, rampa=0.25)],
                    deCostas=[{"de": 3.05, "ate": 99}],
                    disfarces=[{"de": -1, "ate": 0.3, "jaleco": True, "oculos": True}],
                    sustos=[{"em": 0.3, "intensidade": 0.6}],
                    suor={"semente": "suor-teo-fuga", "intensidade": [{"em": 0, "valor": 0.8}], "porSegundo": 10,
                          "vidaSegundos": {"min": 0.35, "max": 0.55}, "raioPx": {"min": 10, "max": 16},
                          "paraTrasPx": {"min": 180, "max": 380}, "paraCimaPx": {"min": 140, "max": 300},
                          "gravidadePx": 1600, "giroGraus": {"min": 60, "max": 220}, "espessuraPx": 4},
                    rosto=rosto([{"em": 0, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "aberta"},
                                 {"em": 0.6, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "ofegante"}],
                                [{"em": 0.4, "x": 0.95, "y": 0}], inicial={"x": -0.95, "y": 0})),
        "perseguidores": [
            dict(copy.deepcopy(SEG_SEM_CHAPEU), trajeto={"pontos": [{"x": 6.7, "z": 2.0}, {"x": 30, "z": 2.0}], "raioM": 0.5},
                 caminhadas=[segCorre(1.45, 4.5, 0, 9.2, rampa=0.35)],
                 viradas=[{"em": 0, "para": 1, "segundos": 0.01}],
                 braco={"comprimentoPx": 150, "chaves": [{"em": 1.3, "alcance": 1, "segundos": 0.2}]})],
        # tela dividida na vertical por um raio (formato diferente das faixas do Ep4):
        # o Teo a direita desce de cima, o seguranca a esquerda sobe de baixo; saem por onde vieram
        "hq": {"paineis": [
            {"semente": "painel-teo-fuga", "formato": "vertical-raio", "em": 1.2, "ate": 2.2, "entradaSegundos": 0.3,
             "saidaSegundos": 0.3, "lado": -1, "anguloGraus": 0, "centro": {"x": 790, "y": 960}, "larguraPx": 500,
             "alturaPx": 1700, "bordaPx": 10, "raio": dict(PAINEL_RAIO, lado=-1), "linhasAnguloGraus": -18,
             "linhas": LINHAS_PAINEL, "corridaPxPorSegundo": 750, "sentido": 1,
             "atores": [{"tipo": "teo", "x": -70, "y": 560, "escala": 1.6, "suor": 1,
                         "rosto": {"olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "ofegante", "olharX": 0.9}}]},
            {"semente": "painel-seg-fuga", "formato": "vertical-raio", "em": 1.35, "ate": 2.2, "entradaSegundos": 0.3,
             "saidaSegundos": 0.3, "lado": 1, "anguloGraus": 0, "centro": {"x": 290, "y": 960}, "larguraPx": 500,
             "alturaPx": 1700, "bordaPx": 10, "raio": dict(PAINEL_RAIO, lado=1), "linhasAnguloGraus": -18,
             "linhas": LINHAS_PAINEL, "corridaPxPorSegundo": 750, "sentido": 1,
             "atores": [{"tipo": "perseguidor", "indice": 0, "x": -40, "y": 640, "escala": 2.1, "chapeu": False}]}]},
        "sons": [{"em": 0.3, "nome": "pano", "nota": "ele arranca o jaleco e larga no ar"},
                 {"em": 0.45, "nome": "passos-correndo", "nota": "dispara"},
                 {"em": 0.75, "nome": "pano-abafado", "nota": "o jaleco cai por cima do seguranca"},
                 {"em": 1.2, "nome": "whoosh-painel", "nota": "os paineis de HQ deslizam (um desce, outro sobe)"},
                 {"em": 2.55, "nome": "porta-abre", "nota": "ele entra no LAB 7"},
                 {"em": 3.8, "nome": "porta-bate", "nota": "a porta fecha"}]}

CHAVES_TEMPO = ('em', 'inicio', 'fim', 'de', 'ate', 'soltaEm', 'desde')
def desloca(o, dt):
    if isinstance(o, dict):
        # 'medidas' (a regua da parede) tem 'de'/'ate' em px, nao em segundos
        return {k: (copy.deepcopy(v) if k == 'medidas' else v + dt if (k in CHAVES_TEMPO or k.endswith('Em')) and isinstance(v, (int, float)) and not isinstance(v, bool)
                    else desloca(v, dt)) for k, v in o.items()}
    if isinstance(o, list):
        return [desloca(v, dt) for v in o]
    return o

# ---------------- cena 4: a sala do vidro (a existente) ----------------
vidro = copy.deepcopy(cb['vidro'])
# camera: vai para a porta ANTES de ela estourar (19,2 s) e para; o gancho comeca nesse enquadramento
CAM_SALA_FIM = {"x": 600, "y": 1390, "zoom": 0.84}
vidro['camera']['semente'] = 'sala-vidro-ep5'
vidro['camera']['planos'] = [{"em": 18.2, "de": {"x": 900, "y": 1420, "zoom": 1}, "para": CAM_SALA_FIM},
                             {"em": 18.95, "de": CAM_SALA_FIM}]
# os tres entram pela porta (x 140) correndo, um depois do outro, e param longe do vao escuro
SEG_FIM = [("seguranca-3", 720, 1690, 19.25, 19.95, True), ("seguranca-1", 540, 1660, 19.45, 20.1, False),
           ("seguranca-2", 360, 1630, 19.65, 20.2, True)]
def segVidro(sem, xf, y, ini, fim, chapeu):
    p = {"semente": sem, "x": 140, "y": y, "escala": 1.15, "desde": ini,
         "caminhadas": [segCorre(ini, fim, 0, xf - 140, rampa=0.15)],
         "viradas": [{"em": 0, "para": 1, "segundos": 0.01}]}
    if not chapeu: p['chapeu'] = False
    return p
vidro['perseguidores'] = [segVidro(*a) for a in SEG_FIM]
vidro['hq'] = {"pensamentos": [
    {"semente": "pensa-martelo", "em": 2.95, "ate": 4.5, "x": 760, "y": 250, "largura": 440, "altura": 320, "gomos": 10,
     "entradaSegundos": 0.05,
     "cabeca": {"x": 360, "y": 600}, "bolinhas": {"quantas": 3, "raioPx": 30, "intervaloSegundos": 0.1},
     "traco": BALAO_TRACO,
     "desenho": {"nome": "martelo", "escala": 0.5, "dx": 0, "dy": 30, "anguloGraus": -24,
                 "traco": {"pressao": {"espessura": 7, "pontas": 0.5, "variacao": 0.1},
                           "irregularidade": {"amplitude": 0.6, "ondaPx": 80}}}}]}
vidro['sons'] = vidro['sons'] + [{"em": 2.95, "nome": "plim", "nota": "o balao de pensamento: o martelo bonito, planejado"},
                                 {"em": 4.5, "nome": "pop", "nota": "a batida na porta estoura o pensamento"}]

# ---------------- cena 4: ele trava a porta com a cadeira (o comeco novo da `vidro`) ----------------
# O bloco novo ocupa [0, B) e substitui o [0, 1) antigo (a entrada correndo); tudo o que
# vinha depois de 1 s anda D = B - 1 s.
B_TRAVA = 4.6
D_TRAVA = B_TRAVA - 1.0
CAM_INI_SALA = {"x": 600, "y": 1390, "zoom": 0.86}
CAM_A = {"x": 820, "y": 1400, "zoom": 0.92}
CAM_P = {"x": 900, "y": 1420, "zoom": 1}
CAM_PORTA = {"x": 240, "y": 1230, "zoom": 1.7}   # close na porta e na cadeira
# na batida forte a cena ganha GAP s (a batida no plano aberto, o close da porta, a volta)
GAP_EM = 8.14
GAP = 0.9
CLOSE_DE, CLOSE_ATE = 8.3, 9.0

def deslocaDepois(o, t0, dt):
    if isinstance(o, dict):
        return {k: (v + dt if (k in CHAVES_TEMPO or k.endswith('Em')) and isinstance(v, (int, float))
                    and not isinstance(v, bool) and v >= t0 else deslocaDepois(v, t0, dt)) for k, v in o.items()}
    if isinstance(o, list):
        return [deslocaDepois(v, t0, dt) for v in o]
    return o
CADEIRA_X0 = 640
TEO_EMPURRA = 930        # onde ele para, a direita da cadeira, para empurrar
EMPURRA_PX = 245         # quanto a cadeira anda (pe de tras: 640 -> 395)
TEO_PARADO = 885         # onde ele fica depois de travar: ao lado do borrao (a mao direita apoia na parede)

def chave(em, **kw):
    d = {"em": em}; d.update(kw); return d

def comTrava(v):
    n = desloca(copy.deepcopy(v), D_TRAVA)
    n['duracaoSegundos'] = round(v['duracaoSegundos'] + D_TRAVA, 4)
    t = n['teo']
    t['poses'] = [chave(0, pose="neutro"),
                  chave(1.75, pose="empurraCadeira", mola="pesada"),
                  chave(3.3, pose="neutro", mola="rapida"),
                  # tapinha de "pronto": as maos batem duas vezes
                  chave(3.45, pose="batePalmas", mola="rapida"), chave(3.58, pose="neutro", mola="rapida"),
                  chave(3.7, pose="batePalmas", mola="rapida"), chave(3.83, pose="neutro", mola="rapida")] + \
                 [p for p in t['poses'] if p['em'] >= 1.0 + D_TRAVA]
    # entra correndo ja ate o lado de dentro da cadeira (passa por ela correndo, sem parar na frente)
    t['caminhadas'] = [{"inicio": 0, "fim": 0.8, "deX": 150, "paraX": TEO_EMPURRA, "rampaSegundos": 0.15},
                       {"inicio": 2.05, "fim": 2.9, "deX": TEO_EMPURRA, "paraX": TEO_EMPURRA - EMPURRA_PX, "rampaSegundos": 0.2},
                       {"inicio": 3.9, "fim": 4.45, "deX": TEO_EMPURRA - EMPURRA_PX, "paraX": TEO_PARADO, "rampaSegundos": 0.2}] + \
                      [dict(c, deX=TEO_PARADO) if c['deX'] == 560 else c for c in t['caminhadas'][1:]]
    # o balao de pensamento: a cabeca dele mais a direita; estoura na batida forte (8,1 s)
    for pz in n.get('hq', {}).get('pensamentos', []):
        pz['cabeca']['x'] += round((TEO_PARADO - 560) * 0.92)
    t['sustos'] = [chave(0.85, intensidade=0.5), chave(3.2, intensidade=-0.3)] + t['sustos']
    r = t['rosto']
    r['expressoes'] = [chave(0, olhos="arregalado", sobrancelhas="preocupadas", boca="aberta"),
                       chave(1.3, olhos="semicerrado", sobrancelhas="franzidas", boca="tensa"),
                       chave(3.35, olhos="aberto", sobrancelhas="levantadas", boca="sorriso")] + \
                      [e for e in r['expressoes'] if e['em'] >= 1.1 + D_TRAVA]
    r['olhar']['chaves'] = [chave(0.85, x=-0.95, y=0), chave(1.3, x=-0.6, y=0.5), chave(1.75, x=-0.9, y=0.2),
                            chave(3.4, x=-0.7, y=-0.1)] + \
                           [c for c in r['olhar']['chaves'] if c['em'] >= 1.1 + D_TRAVA]
    t['suor']['intensidade'] = [chave(0, valor=0.5), chave(1.0, valor=0.3), chave(3.4, valor=0)] + \
                               [s for s in t['suor']['intensidade'] if s['em'] >= 2.4 + D_TRAVA]
    lp = t['lapisNaMao']
    lp['em'] = 0
    lp['trocas'][0]['em'] = 0
    # abre o GAP na batida forte: tudo o que vem depois de GAP_EM anda GAP s
    n = deslocaDepois(n, GAP_EM, GAP)
    n['duracaoSegundos'] = round(n['duracaoSegundos'] + GAP, 4)
    t = n['teo']
    r = t['rosto']
    # a batida forte (8,1 s, no plano aberto): susto, cara de medo e suor; o balao estoura
    t['sustos'].append(chave(8.12, intensidade=0.8))
    t['sustos'].sort(key=lambda c: c['em'])
    r['expressoes'].append(chave(8.12, olhos="arregalado", sobrancelhas="preocupadas", boca="aberta"))
    r['expressoes'].sort(key=lambda c: c['em'])
    r['olhar']['chaves'].append(chave(8.15, x=-0.9, y=0))
    r['olhar']['chaves'].sort(key=lambda c: c['em'])
    t['suor']['intensidade'].append(chave(8.12, valor=0.6))
    t['suor']['intensidade'].sort(key=lambda c: c['em'])
    # no close: mais uma batida, a porta e a cadeira tremem e seguram
    n['sala']['porta']['batidas'].append(chave(8.45, intensidade=1.2))
    n['sala']['porta']['batidas'].sort(key=lambda c: c['em'])
    # camera: comeca vendo a porta e a cadeira; depois vai para o enquadramento antigo
    cam = n['camera']
    cam['de'] = CAM_INI_SALA
    cam['para'] = CAM_A
    cam['inicioSegundos'] = 3.9
    cam['fimSegundos'] = B_TRAVA + 0.6
    def entre(f):
        return {k: round(CAM_A[k] + (CAM_P[k] - CAM_A[k]) * f, 3) for k in CAM_A}
    ini, fim = B_TRAVA + 0.6, 13 + D_TRAVA + GAP
    velhos = [p for p in cam['planos'] if p['em'] > fim]
    cam['planos'] = [{"em": ini, "de": CAM_A, "para": entre((CLOSE_DE - ini) / (fim - ini - GAP))},
                     {"em": CLOSE_DE, "de": CAM_PORTA},
                     {"em": CLOSE_ATE, "de": entre((CLOSE_ATE - GAP - ini) / (fim - ini - GAP)), "para": CAM_P},
                     {"em": fim, "de": CAM_P}] + velhos
    estoura = n['sala']['porta']['estouraEm']
    n['cadeira'] = {"semente": "cadeira-porta", "x": CADEIRA_X0, "y": 1590, "escala": 0.95,
                    "traco": {"pressao": {"espessura": 9, "pontas": 0.4, "variacao": 0.15},
                              "irregularidade": {"amplitude": 1.2, "ondaPx": 70}},
                    "segue": {"de": 2.05, "ate": 2.95},
                    "chaves": [chave(2.95, segundos=0.3, giroGraus=-19)],
                    "treme": {"fator": 0.6, "grausPorPx": 0.15},
                    # os pedacos vao para a direita, para o vao entre os segurancas e o Teo, na frente deles
                    "quebra": {"em": estoura, "velocidade": [560, 820], "sentido": 1, "subida": [600, 1000],
                               "gravidade": 3200, "giroGrausPorSegundo": 540, "chaoY": [1650, 1720],
                               "deitaSegundos": 0.15}}
    onos = [{"semente": "nhec-cadeira", "em": 2.15, "ate": 2.9, "texto": "NHEC...", "x": 600, "y": 1240, "fontePx": 84,
             "anguloGraus": -4, "entrada": "letras", "segundosPorLetra": 0.08, "contornoPx": 7, "sombraPx": 6},
            {"semente": "clac-cadeira", "em": 3.2, "ate": 3.85, "texto": "CLAC!", "x": 250, "y": 660, "fontePx": 116,
             "anguloGraus": -6, "entrada": "estalo", "contornoPx": 8, "sombraPx": 7, "tremePx": 3},
            {"semente": "crac-porta", "em": estoura, "ate": estoura + 0.7, "texto": "CRAC!", "x": 470, "y": 370,
             "fontePx": 130, "anguloGraus": 7, "entrada": "estalo", "contornoPx": 9, "sombraPx": 8, "tremePx": 4}]
    n.setdefault('hq', {})['onomatopeias'] = onos
    n['sons'] = [chave(0, nome="passos-correndo", nota="entra correndo no LAB 7 (a porta ja bateu no fim da fuga)"),
                 chave(1.3, nome="ideia", nota="ve a cadeira"),
                 chave(2.1, nome="cadeira-arrastando", nota="NHEC... a cadeira arrastada no chao"),
                 chave(3.2, nome="clac", nota="o encosto trava contra a porta"),
                 chave(3.45, nome="palmas", nota="tapinha de pronto nas maos")] + \
                [s for s in n['sons'] if s['em'] >= D_TRAVA + 1.0]
    n['sons'] += [chave(8.45, nome="batida-porta", nota="no close: a porta e a cadeira tremem e seguram"),
                  chave(estoura, nome="cadeira-quebrando", nota="CRAC! a cadeira se despedaca com a porta")]
    n['sons'].sort(key=lambda c: c['em'])
    return n
vidro = comTrava(vidro)


# ================= Ep5 v3 (08/12/2026): a SALA DE TESTES com a BORRACHA NA REDOMA =================
# Mantem o comeco (0 a B_TRAVA: entra, trava a porta com a cadeira, NHEC, CLAC, tapinha; a palma suja na parede
# deixa o borrao) e o fim (batida forte com o close da porta, CRAC!, os tres entrando). No meio: le a etiqueta
# "NAO USAR" no pedestal, da de ombros, o balao com o martelo bonito, o MARTELO TORTO (o toco 25 -> 3), "ih",
# BAM! (a redoma quebra), pega a borracha, esfrega o borrao: o buraco com o seguranca espiando ("?!").
velho = vidro      # a v1 (sala do vidro com a trava): martelo, impacto, BAM, cacos
testes = {"id": "testes", "cenario": "laboratorio"}
def antes(lst, t0=B_TRAVA):
    return [c for c in lst if c['em'] < t0]

# --- lugares ---
HX, HY = 1050, 1270                 # o borrao/buraco (entre os segurancas no gancho e o Teo; sem cabeca na frente)
PED_X = 1320                        # o pedestal da redoma
X_PARADO, X_REDOMA, X_DES, X_BATE = TEO_PARADO, 1080, 640, 1822   # X_BATE: a DIREITA da redoma
X_PAREDE = HX - 165
X_FIM = 1250                        # onde ele fica quando os tres entram (e no gancho)

# --- tempos (s da cena) ---
APOIO = (4.45, 5.05)                # a palma direita apoiada na parede: o borrao nasce no toque
BAT_FRACAS = [5.2, 5.6]
ANDA_REDOMA = (7.0, 8.2)
LE = (8.6, 11.8)                    # le a etiqueta no pedestal (fala 3)
OMBROS = 12.0
ANDA_DES = (12.8, 13.9)             # volta para o meio da sala, onde ha espaco para desenhar
OLHA_TOCO = 14.1                    # olha o toco cego
PENSA = (14.4, 16.0)                # o balao: o martelo bonito, planejado
RISCO, RISCO_DUR = 16.3, 4.0        # o martelo torto (o toco 25 -> 3)
RISCO_FIM = RISCO + RISCO_DUR
CONTATO = 0.066   # 2 quadros depois da chave da marretada (medido no render: o martelo encosta no vidro)
IH = (RISCO_FIM + 0.1, RISCO_FIM + 0.9)   # olha o toquinho: "ih"
VIDA = RISCO_FIM + 0.4              # o desenho vira real
REAL = VIDA + 0.7                   # o martelo se destaca e voa para a mao esquerda
CHEGA = REAL + 0.22 + 0.5
# ele passa para o lado DIREITO da redoma: o martelo (mao esquerda da tela) fica do lado do vidro e o golpe
# desce por fora, pelo lado do ombro, sem cruzar o rosto nem ir para tras da cabeca
ANDA_BATE = (REAL + 1.6, REAL + 3.8)
ERGUE = ANDA_BATE[1] + 0.15
MARRETA = ERGUE + 0.75
# a quebra cai no quadro em que a cabeca do martelo encosta no vidro (medido no render)
BAM = MARRETA + CONTATO
SOLTA = MARRETA + 1.1               # larga o martelo no chao
ANDA_PEGA = (SOLTA, SOLTA + 1.5)    # volta para a esquerda da redoma
PEGA = ANDA_PEGA[1] + 0.05                 # a mao direita chega na borracha: sai da redoma; o toquinho vai para a esquerda
ANDA_PAREDE = (PEGA + 0.95, PEGA + 2.15)
ESFREGA = (ANDA_PAREDE[1] + 0.3, ANDA_PAREDE[1] + 1.7)
ESPIA = (ESFREGA[1] + 0.25, ESFREGA[1] + 1.5)
FORTE = ESPIA[1] + 0.7
CLOSE = (FORTE + 0.2, FORTE + 0.9)
RECUA = (CLOSE[1] + 0.05, CLOSE[1] + 0.8)
ESTOURA = RECUA[1] + 0.8
DUR_TESTES = round(ESTOURA + 2.0, 2)
R2 = lambda v: round(v, 3)
testes['duracaoSegundos'] = DUR_TESTES

def cam(x, y, z): return {"x": x, "y": y, "zoom": z}
def tela(x, y, c): return (round(540 + (x - c['x']) * c['zoom']), round(960 + (y - c['y']) * c['zoom']))

# --- a sala: a de testes (regua, prancheta, bancada, borrao) com o pedestal e a redoma da v1 ---
sala = copy.deepcopy(velho['sala'])
sala['semente'] = 'sala-testes-ep5'
for k in ('lapisRetiradoEm', 'lapis', 'areaRisco'):
    sala.pop(k, None)
sala['pedestal']['x'] = PED_X
sala['facho'] = {"larguraTopo": 170, "larguraBase": 400, "opacidade": 0.35}
sala['quebraEm'] = R2(BAM)
# os cacos ficam perto do pedestal (longe do anel que o ep. 6 apaga no chao)
sala['cacos']['espalharPx'] = 200
sala['porta']['batidas'] = [chave(BAT_FRACAS[0]), chave(BAT_FRACAS[1]), chave(R2(RISCO + 1.6)), chave(R2(REAL + 1.0)),
                            chave(R2(FORTE), intensidade=1.4), chave(R2(CLOSE[0] + 0.15), intensidade=1.2)]
sala['porta']['estouraEm'] = R2(ESTOURA)
BORRAO = {"x": HX, "y": HY, "escala": 0.85, "em": APOIO[0] + 0.15}
sala['testes'] = {"bancada": {"x0": 1520, "x1": 1950, "alturaPx": 300},
                  "prancheta": {"x": 1020, "y": 820},
                  "medidas": {"x": 470, "de": 900, "ate": 1500},
                  "borrao": BORRAO}
BORRACHA_REDOMA = {"tamanho": 100, "escala": 0.75}
sala['conteudo'] = {"borracha": BORRACHA_REDOMA, "suporteAlturaPx": 40,
                    "etiqueta": {"escala": 1.35, "dx": 70}, "retiradaEm": R2(PEGA)}
testes['sala'] = sala
BASE_REDOMA = sala['chaoY'] + sala['pedestal']['fundoPx'] - sala['pedestal']['altura']
Y_BORRACHA = BASE_REDOMA - 40 - 8 - 34 * BORRACHA_REDOMA['escala']

# --- o buraco na parede: a borracha esfrega o borrao em zigue-zague ---
FX, FY = HX + 11, HY - 9
FORMA = {"x": FX, "y": FY, "rx": 54, "ry": 70, "espessuraPx": 12}
ZZ = [(FX + (-42 if k % 2 == 0 else 42), FY - 64 + 21 * k) for k in range(7)] + [(FX - 10, FY + 70)]
APAGADO_PAREDE = {
    "semente": "apaga-parede-ep5", "inicio": R2(ESFREGA[0]), "fim": R2(ESFREGA[1]),
    "pontos": [{"x": x, "y": y} for x, y in ZZ], "forma": FORMA, "corredor": {"rodapeY": FY + 40},
    "pincel": {"rx": 27, "ry": 24}, "passoPx": 10, "bordaPx": 4,
    "farelos": {"porSegundo": 30, "vidaSegundos": 0.9, "velocidadePx": [120, 320], "gravidadePx": 1600,
                "quedaPx": [330, 420], "tamanhoPx": [7, 12]},
    "mao": {"dx": -6, "dy": 4, "entradaSegundos": 0.25},
    "fundo": "corredor",
}
testes['apagados'] = [APAGADO_PAREDE]
testes['espia'] = {"semente": "seguranca-espia", "apagado": 0, "x": HX + 4, "y": HY + 305, "escala": 0.85,
                   "em": R2(ESPIA[0]), "ate": R2(ESPIA[1]), "deslizePx": 190, "segundos": 0.22}

# --- a borracha: na redoma (sala.conteudo) ate PEGA, depois na mao direita ---
BORRACHA_MAO = {"em": R2(PEGA), "escala": 0.65, "anguloGraus": -90, "deslocamento": {"x": 0, "y": 16}}
testes['borracha'] = {"tamanhos": [chave(0, valor=100), chave(R2(ESFREGA[0]), valor=100), chave(R2(ESFREGA[1]), valor=94)],
                      "naMao": BORRACHA_MAO}
# o toquinho (3) passa para a mao esquerda quando ele pega a borracha (o objetoNaMao e o do martelo antes)
TOCO_FINAL = 3
TOCO_PONTINHA = True   # o toquinho de 3 tem uma pontinha (madeira apontada + grafite), do martelo pronto em diante
testes['tocoNaMao'] = {"comprimento": TOCO_FINAL, "semPonta": not TOCO_PONTINHA, "em": R2(PEGA), "escala": 1.6, "anguloGraus": 140}

# --- o martelo (da v1, nos tempos novos) ---
ESC_MARTELO = 0.5   # desenho = objeto real na mao (mesmo tamanho)
LAPIS_ESC = 1.5   # o toco na mao na hora do risco (com 0,5 a perda 25 -> 3 nao aparecia)
PEGADA_TOQUINHO = round((16 + 34 + 3 + 18) * LAPIS_ESC + 15 - 4, 1)   # o toquinho inteiro alem da mao (raio 15): na ponta dos dedos
PEGADA_LAPIS = round((16 + 34 + 26 * 0.6) * LAPIS_ESC * 0.85, 1)   # da ponta ate a mao (LAPIS.grafite+madeira+largura*0,6)
mt = copy.deepcopy(velho['martelo'])
dT = REAL - mt['real']['em']
mt = desloca(mt, dT)
mt['desenho']['risco']['inicio'] = R2(RISCO)
mt['desenho']['risco']['duracao'] = RISCO_DUR
mt['desenho']['vida']['em'] = R2(VIDA)
mt['desenho']['someEm'] = R2(REAL)
mt['real']['em'] = R2(REAL)
# o desenho pequeno, ao alcance da mao sem ele se inclinar nem agachar, longe da cabeca;
# o lapis inclinado para dentro (a mao a esquerda da ponta)
mt['forma'] = 'torto'            # MARTELO_TORTO: o real tem a mesma silhueta torta
mt['desenho']['escala'] = ESC_MARTELO
mt['desenho']['lapis']['pontaNoTraco'] = True   # a madeira lascada encosta no traco
mt['real']['destacarEscala'] = 1.0   # nasce do tamanho do desenho
mt['desenho']['x'] = X_DES + 240   # a borda esquerda do desenho torto alem da cabeca
mt['desenho']['lapis']['anguloGraus'] = -30
mt['desenho']['lapis']['escala'] = LAPIS_ESC
mt['desenho']['y'] = 1420   # topo em ~1291: a mao passa ao lado do queixo; o cabo curto: quase sem agachar
mt['desenho']['lapis']['encolherAte'] = TOCO_FINAL
mt['soltaEm'] = R2(SOLTA)
mt["noChao"] = {"x": 1620, "y": 1795, "anguloGraus": 96}
testes['martelo'] = mt
imp = copy.deepcopy(velho['impacto']); imp['em'] = R2(BAM)
sala['impacto'] = {"dx": 110, "dy": -20}   # o golpe vem pela direita
testes['impacto'] = imp
CAM_BATE = cam(1530, 1410, 0.95)
CAM_VOLTA = cam(1150, 1410, 0.95)
bx, by = tela(1450, 1150, CAM_BATE)   # o BAM! onde o martelo encosta no vidro
bam = copy.deepcopy(velho['bam']); bam.update({"em": R2(BAM), "x": bx, "y": by})
testes['bam'] = bam

# --- a cadeira ---
cad = copy.deepcopy(velho['cadeira'])
cad['quebra']['em'] = R2(ESTOURA)
testes['cadeira'] = cad

# --- o Teo ---
t = copy.deepcopy(velho['teo'])
t['poses'] = antes(t['poses']) + [
    chave(6.0, pose="neutro"),
    chave(OMBROS, pose="daOmbrosTeo", antecipacao=0.15, antecipacaoSegundos=0.15, mola="rapida"),
    chave(OMBROS + 0.8, pose="neutro", mola="pesada"),
    chave(OLHA_TOCO, pose="examinaObjeto", mola="pesada"),
    chave(R2(RISCO - 0.4), pose="neutro", mola="rapida"),
    chave(R2(IH[0]), pose="examinaObjeto", mola="rapida"),
    chave(R2(REAL + 0.4), pose="seguraMarteloUmaMao"),
    chave(R2(ERGUE), pose="ergueMarteloLado", mola="rapida"),
    chave(R2(MARRETA), pose="marretadaLado", mola="rapida"),
    chave(R2(SOLTA), pose="neutro"),
    chave(R2(RECUA[0] - 0.1), pose="assustado", mola="rapida"),
    chave(R2(RECUA[1] + 0.2), pose="neutro", mola="pesada"),
]
t['caminhadas'] = [c for c in t['caminhadas'] if c['inicio'] < B_TRAVA] + [
    andar(ANDA_REDOMA[0], ANDA_REDOMA[1], X_PARADO, X_REDOMA, rampa=0.25),
    andar(ANDA_DES[0], ANDA_DES[1], X_REDOMA, X_DES, rampa=0.25),
    andar(R2(ANDA_BATE[0]), R2(ANDA_BATE[1]), X_DES, X_BATE, rampa=0.25),
    andar(R2(ANDA_PEGA[0]), R2(ANDA_PEGA[1]), X_BATE, X_REDOMA, rampa=0.12),
    andar(R2(ANDA_PAREDE[0]), R2(ANDA_PAREDE[1]), X_REDOMA, X_PAREDE, rampa=0.25),
    andar(R2(RECUA[0]), R2(RECUA[1]), X_PAREDE, X_FIM, rampa=0.15),
]
t['alcances'] = [{"em": APOIO[0], "chegaSegundos": 0.2, "soltaEm": APOIO[1], "soltaSegundos": 0.25,
                  "alvo": {"x": HX + 4, "y": HY + 10}},
                 {"em": R2(PEGA - 0.3), "chegaSegundos": 0.3, "soltaEm": R2(PEGA + 0.2), "soltaSegundos": 0.4,
                  "alvo": {"x": PED_X, "y": round(Y_BORRACHA)}}]
O = t['objetoNaMao']   # o martelo na mao esquerda (v1)
O['em'] = R2(CHEGA)
# erguido: o martelo atras do corpo; no golpe o braco desce POR CIMA da cabeca, na frente do rosto
O['atras'] = []
O['escala'] = ESC_MARTELO
t['sustos'] = antes(t['sustos']) + [chave(BAT_FRACAS[0] + 0.05, intensidade=0.5), chave(R2(BAM + 0.02), intensidade=0.4),
                                   chave(R2(ESPIA[0] + 0.1), intensidade=0.7), chave(R2(FORTE + 0.02), intensidade=0.8),
                                   chave(R2(ESTOURA + 0.05), intensidade=0.7)]
r = t['rosto']
r['expressoes'] = antes(r['expressoes']) + [
    chave(BAT_FRACAS[0], olhos="arregalado", sobrancelhas="preocupadas", boca="tensa"),
    chave(6.1, olhos="aberto", sobrancelhas="preocupadas", boca="fechada"),
    chave(6.7, olhos="aberto", sobrancelhas="levantadas", boca="fechada"),
    chave(LE[0] + 0.2, olhos="semicerrado", sobrancelhas="franzidas", boca="fechada"),
    chave(OMBROS, olhos="aberto", sobrancelhas="levantadas", boca="sorrisoDeLado"),
    chave(OLHA_TOCO, olhos="aberto", sobrancelhas="franzidas", boca="fechada"),
    chave(PENSA[0], olhos="feliz", sobrancelhas="levantadas", boca="sorriso"),
    chave(R2(RISCO), olhos="semicerrado", sobrancelhas="franzidas", boca="tensa"),
    chave(R2(IH[0]), olhos="arregalado", sobrancelhas="preocupadas", boca="tensa"),
    chave(R2(IH[1]), olhos="aberto", sobrancelhas="levantadas", boca="fechada"),
    chave(R2(REAL + 0.4), olhos="aberto", sobrancelhas="franzidas", boca="sorrisoDeLado"),
    chave(R2(MARRETA), olhos="semicerrado", sobrancelhas="franzidas", boca="aberta"),
    chave(R2(PEGA + 0.3), olhos="aberto", sobrancelhas="levantadas", boca="sorriso"),
    chave(R2(ANDA_PAREDE[1]), olhos="semicerrado", sobrancelhas="franzidas", boca="sorrisoDeLado"),
    chave(R2(ESPIA[0] + 0.1), olhos="arregalado", sobrancelhas="levantadas", boca="aberta"),
    chave(R2(ESPIA[1]), olhos="arregalado", sobrancelhas="preocupadas", boca="tensa"),
    chave(R2(FORTE), olhos="arregalado", sobrancelhas="preocupadas", boca="aberta"),
]
r['olhar']['chaves'] = antes(r['olhar']['chaves']) + [
    chave(BAT_FRACAS[0] + 0.05, x=-0.95, y=0), chave(6.2, x=0.9, y=-0.3), chave(6.7, x=0.95, y=0.1),
    chave(LE[0], x=0.9, y=0.6), chave(OMBROS, x=0.1, y=0),
    chave(OLHA_TOCO, x=0.9, y=-0.2), chave(PENSA[0], x=0.4, y=-0.8),
    chave(R2(RISCO), x=0.9, y=0.1),
    chave(R2(IH[0]), x=0.9, y=-0.3),
    chave(R2(REAL + 0.2), x=-0.6, y=0.3), chave(R2(ANDA_BATE[0]), x=0.95, y=-0.2),
    chave(R2(ANDA_BATE[1] - 0.2), x=-0.95, y=-0.2), chave(R2(ANDA_PEGA[0]), x=-0.95, y=0.1),
    chave(R2(PEGA), x=0.9, y=0.1),
    chave(R2(ANDA_PAREDE[0]), x=-0.9, y=-0.4),
    chave(R2(ESFREGA[0]), x=0.9, y=-0.5),
    chave(R2(ESPIA[1] + 0.2), x=-0.9, y=0),
    chave(R2(RECUA[1] + 0.1), x=-0.95, y=0),
]
r['semPiscar'] = [{"de": R2(ESPIA[0]), "ate": R2(ESPIA[1])}]
t['suor']['intensidade'] = [c for c in t['suor']['intensidade'] if c['em'] < B_TRAVA] + [
    chave(BAT_FRACAS[0], valor=0.4), chave(6.6, valor=0), chave(R2(IH[0]), valor=0), chave(R2(IH[0] + 0.1), valor=0.5),
    chave(R2(IH[1] + 0.3), valor=0), chave(R2(FORTE - 0.05), valor=0), chave(R2(FORTE), valor=0.6),
    chave(R2(ESTOURA + 1.5), valor=0.7)]
# o toco na mao direita: 25 ate o martelo, 3 depois; some no risco (e o lapis do desenho) e quando pega a borracha
t['lapisNaMao'] = {"em": 0, "ate": R2(PEGA), "comprimento": 25, "escala": 0.5, "anguloGraus": 0,
                   "deslocamento": {"x": 0, "y": 7.5},
                   "pausas": [{"de": R2(RISCO), "ate": R2(RISCO_FIM)}],
                   # comeca do tamanho da cena 3 (0,5) e cresce aos poucos na volta para o meio da sala;
                   # a pegada acompanha a escala: a mao na madeira apontada, como no lapis do desenho
                   "trocas": [{"em": 0, "comprimento": 25, "deslocamento": {"x": 0, "y": 7.5}, "semPonta": True, "escala": 0.5},
                              {"em": ANDA_DES[0], "comprimento": 25, "deslocamento": {"x": 0, "y": PEGADA_LAPIS},
                               "semPonta": True, "escala": LAPIS_ESC, "transicaoSegundos": 1.1},
                              # o toquinho inteiro para fora da mao, na ponta dos dedos (ponteira, anel e madeira a mostra)
                              {"em": R2(RISCO_FIM), "comprimento": TOCO_FINAL, "deslocamento": {"x": 0, "y": PEGADA_TOQUINHO},
                               "semPonta": not TOCO_PONTINHA, "escala": LAPIS_ESC}]}
testes['teo'] = t

# --- os segurancas: entram quando a porta estoura ---
segs = copy.deepcopy(velho['perseguidores'])
for k, p in enumerate(segs):
    dur = p['caminhadas'][0]['fim'] - p['caminhadas'][0]['inicio']
    ini = round(ESTOURA + 0.05 + 0.2 * k, 3)
    p['desde'] = ini
    p['caminhadas'][0]['inicio'] = ini
    p['caminhadas'][0]['fim'] = round(ini + dur, 3)
testes['perseguidores'] = segs

# --- camera ---
DER = velho['camera']['deriva']
CAM_LE = cam(1240, 1230, 2.0)
CAM_FURO = cam(HX, HY + 80, 1.45)
CAM_TESTES_FIM = cam(740, 1390, 0.8)   # o plano do arrombamento: a porta a esquerda, o Teo (x 1250) a direita
CAM_DES = cam(820, 1400, 0.92)
testes['camera'] = {"de": CAM_INI_SALA, "para": CAM_A, "inicioSegundos": 3.9, "fimSegundos": B_TRAVA + 0.6,
                    "deriva": DER, "semente": "sala-testes-ep5",
                    "planos": [
                        {"em": B_TRAVA + 0.6, "de": CAM_A, "para": cam(860, 1410, 0.95)},
                        {"em": ANDA_REDOMA[0], "de": cam(860, 1410, 0.95), "para": cam(1020, 1420, 1.0)},
                        {"em": LE[0], "de": CAM_LE, "para": cam(1242, 1225, 2.08)},
                        {"em": LE[1], "de": cam(1020, 1420, 1.0)},
                        {"em": ANDA_DES[0], "de": cam(1020, 1420, 1.0), "para": CAM_DES},
                        {"em": ANDA_DES[1] + 0.2, "de": CAM_DES},
                        # "ih": close rapido no toquinho na mao (e no rosto dele)
                        {"em": R2(IH[0]), "de": cam(720, 1160, 2.2), "para": cam(730, 1160, 2.3)},
                        {"em": R2(IH[1]), "de": CAM_DES},
                        {"em": R2(ANDA_BATE[0]), "de": CAM_DES, "para": CAM_BATE},
                        {"em": R2(ANDA_BATE[1] + 0.1), "de": CAM_BATE},
                        {"em": R2(ANDA_PEGA[0]), "de": CAM_BATE, "para": CAM_VOLTA},
                        {"em": R2(ANDA_PEGA[1] + 0.1), "de": CAM_VOLTA},
                        {"em": R2(ANDA_PAREDE[0]), "de": CAM_VOLTA, "para": cam(HX - 20, 1390, 1.05)},
                        {"em": R2(ANDA_PAREDE[1] + 0.2), "de": CAM_FURO, "para": cam(HX, HY + 70, 1.55)},
                        {"em": R2(FORTE - 0.1), "de": CAM_TESTES_FIM},
                        {"em": R2(CLOSE[0]), "de": CAM_PORTA},
                        {"em": R2(CLOSE[1]), "de": CAM_TESTES_FIM},
                    ]}
fx, fy = tela(HX, HY, cam(HX, HY + 75, 1.5))
velhas_onos = [o for o in velho['hq']['onomatopeias'] if o['semente'] in ('nhec-cadeira', 'clac-cadeira')]
crac = [o for o in velho['hq']['onomatopeias'] if o['semente'] == 'crac-porta'][0]
crac = dict(crac, em=round(ESTOURA + 0.05, 2), ate=round(ESTOURA + 0.75, 2), x=crac["x"] - 120)
# o balao de pensamento (o martelo bonito), apontando para a cabeca dele no meio da sala
pz = copy.deepcopy(velho['hq']['pensamentos'][0])
hx, hy = tela(X_DES + 90, 1023, CAM_DES)
pz.update({"em": PENSA[0], "ate": PENSA[1], "x": hx + 330, "y": 300, "cabeca": {"x": hx, "y": hy}})
testes['hq'] = {"pensamentos": [pz], "onomatopeias": velhas_onos + [
    {"semente": "interroga-saida", "em": 6.25, "ate": 7.0, "texto": "?", "x": 760, "y": 560, "fontePx": 130,
     "entrada": "estalo", "contornoPx": 8, "sombraPx": 7, "tremePx": 2},
    {"semente": "fsssh", "em": R2(ESFREGA[0] + 0.05), "ate": R2(ESFREGA[1] - 0.05), "texto": "FSSSH", "x": fx + 60, "y": fy - 330,
     "fontePx": 110, "anguloGraus": -6, "entrada": "letras", "segundosPorLetra": 0.12, "contornoPx": 8, "sombraPx": 7,
     "tremePx": 3},
    {"semente": "interroga-furo", "em": R2(ESPIA[0] + 0.15), "ate": R2(ESPIA[1] - 0.1), "texto": "?!", "x": fx + 20, "y": fy - 250,
     "fontePx": 130, "entrada": "estalo", "contornoPx": 8, "sombraPx": 7, "tremePx": 3},
    crac]}
testes['sons'] = [s0 for s0 in velho['sons'] if s0['em'] < B_TRAVA] + [
    chave(APOIO[0] + 0.15, nome="palma-parede", nota="apoia a mao suja na parede: fica o borrao"),
    chave(BAT_FRACAS[0], nome="batidas-porta", nota="os segurancas do lado de fora"),
    chave(6.25, nome="hein", nota="procura uma saida e ve a redoma"),
    chave(OMBROS, nome="hmpf", nota="da de ombros"),
    chave(PENSA[0], nome="plim", nota="o balao de pensamento: o martelo bonito, planejado"),
    chave(R2(RISCO), nome="lapis-riscando-grosso", nota="toco cego: som mais rouco"),
    chave(R2(IH[0]), nome="ih", nota="sobrou um toquinho"),
    chave(R2(VIDA), nome="magia", nota="o martelo vira real"),
    chave(R2(BAM), nome="bam-vidro", nota="marretada, vidro estourando; som de HQ"),
    chave(R2(SOLTA), nome="martelo-chao", nota="larga o martelo"),
    chave(R2(PEGA), nome="pega", nota="pega a borracha da redoma quebrada"),
    chave(R2(ESFREGA[0]), nome="borracha-esfregando", nota="FSSSH, farelos caindo"),
    chave(R2(ESPIA[0]), nome="silencio", nota="o buraco: um seguranca espiando de volta"),
    chave(R2(FORTE), nome="batida-porta-forte", nota="batida forte"),
    chave(R2(CLOSE[0] + 0.15), nome="batida-porta", nota="no close: a porta e a cadeira tremem e seguram"),
    chave(R2(ESTOURA), nome="porta-estourando"),
    chave(R2(ESTOURA), nome="cadeira-quebrando", nota="CRAC! a cadeira se despedaca com a porta"),
]
vidro = testes

# ---------------- cena 5: o gancho ----------------
DUR_VIDRO = vidro['duracaoSegundos']
gancho = {"id": "gancho", "cenario": "laboratorio", "duracaoSegundos": 8.0}
gancho['camera'] = {"de": CAM_TESTES_FIM, "para": {"x": 900, "y": 1250, "zoom": 0.88}, "semente": "sala-testes-ep5",
                    "inicioSegundos": 0.3, "fimSegundos": 4.8, "deriva": DER}
for k in ('sala', 'cadeira', 'apagados', 'borracha', 'tocoNaMao', 'martelo'):
    gancho[k] = desloca(copy.deepcopy(vidro[k]), -DUR_VIDRO)
tg = desloca(copy.deepcopy(vidro['teo']), -DUR_VIDRO)
gancho['teo'] = tg
tg['suor']['relogioSegundos'] = DUR_VIDRO   # as gotas no ar no corte continuam (mesmo sorteio da cena 4)
tg['poses'].append({"em": 4.0, "pose": "ergueTocoEBorracha", "antecipacao": 0.2, "antecipacaoSegundos": 0.25, "mola": "rapida"})
tg['suor']['intensidade'].append({"em": 2.6, "valor": 0})
tg['rosto']['expressoes'] += [{"em": 2.1, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"},
                              {"em": 2.9, "olhos": "semicerrado", "sobrancelhas": "franzidas", "boca": "sorrisoDeLado"}]
tg['rosto']['olhar']['chaves'] += [{"em": 2.0, "x": 0.2, "y": 0.6}, {"em": 2.8, "x": -0.95, "y": 0}]
tg['rosto']['semPiscar'] = []
gancho['perseguidores'] = []
for k, p0 in enumerate(vidro['perseguidores']):
    p = desloca(copy.deepcopy(p0), -DUR_VIDRO)
    p.pop('desde', None)
    andou = p['caminhadas'][-1]['paraX']
    p['caminhadas'].append(segAnda(0.3 + 0.1 * k, 2.9, andou, andou + 160, rampa=0.4, passo=80))
    gancho['perseguidores'].append(p)
gancho['impacto'] = {"em": 4.75, "congelaSegundos": 10, "tremida": {"segundos": 0.01, "amplitudePx": 0, "grausMax": 0,
                     "passoSegundos": 0.0666, "soco": 0}, "semente": "corte-gancho"}
gancho['hq'] = {"linhasFoco": [{"semente": "foco-teo", "em": 3.3, "ate": 99, "centro": {"x": 850, "y": 850},
                                "raioLivrePx": 300, "variacaoRaio": 0.35, "quantas": 70, "larguraPx": [10, 38],
                                "entradaSegundos": 0.3, "saidaSegundos": 0.01, "opacidade": 0.9}],
                "recordatorios": [{"semente": "continua", "em": 5.0, "texto": "CONTINUA...", "x": 690, "y": 1740,
                                   "largura": 640, "altura": 150, "fontePx": 104, "anguloGraus": -2, "entraDe": 1,
                                   "entradaSegundos": 0.3, "segundosPorLetra": 0.07, "bordaPx": 8, "sombraPx": 12, "estalo": [1.08, 0.97, 1.01]}]}
gancho['sons'] = [{"em": 0.2, "nome": "passos-pesados", "nota": "os tres avancam devagar"},
                  {"em": 2.9, "nome": "sorriso", "nota": "ele sorri de lado"},
                  {"em": 3.3, "nome": "whoosh-foco", "nota": "linhas de foco"},
                  {"em": 4.0, "nome": "ergue", "nota": "ergue o toco numa mao e a borracha na outra"},
                  {"em": 4.75, "nome": "corte-seco", "nota": "congela antes do gesto"},
                  {"em": 5.0, "nome": "maquina-escrever", "nota": "CONTINUA..."}]

# vinheta: o toquinho de 3 sem ponta (o martelo gastou o resto)
vin = copy.deepcopy(cb['vinheta'])
vin['vinheta']['lapis']['comprimento'] = TOCO_FINAL
vin['vinheta']['lapis']['semPonta'] = not TOCO_PONTINHA

# ---------------- montar ----------------
cenas = [arm, sai, disf, fuga, vidro, gancho, vin]
d = dict(base); d['cenas'] = cenas
f = open(P + 'storyboard.json', 'w', encoding='utf-8'); json.dump(d, f, ensure_ascii=False, indent=2); f.write(chr(10)); f.close()

# ---------------- narracao provisoria ----------------
def ini(cid):
    t = 0
    for c in cenas:
        if c['id'] == cid: return t
        if c.get('ativa', True): t += round(c['duracaoSegundos'] * FPS) / FPS
    raise KeyError(cid)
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
vid = ini('testes')
palavras = frase("O Téo esperou até não ouvir mais nada.", ini('armario-escuro') + 0.35)
palavras += frase("O disfarce era perfeito. Quase.", ini('disfarce') + 3.0)
palavras += frase('Estava escrito "não usar". O Téo nunca foi bom com instruções.', vid + LE[0] + 0.3)
palavras += frase("Não era uma borracha qualquer. Ela apagava de verdade.", vid + ESPIA[0] + 0.55)
nota = ("PROVISORIO: tempos estimados (sem audio), 0,12 s + 0,055 s por letra, 0,04 s entre palavras e 0,6 s entre "
        "frases. Ep5 v2 (mudanca de historia de 08/12/2026, roteiro-ep5.md v2): narr-1 e narr-2 como antes; narr-3 "
        "(lendo a etiqueta da borracha) e narr-4 (depois que a parede some) sao as falas novas da sala de testes.")
f = open(P + 'timestamps.json', 'w', encoding='utf-8')
json.dump({"provisorio": True, "nota": nota, "palavras": palavras}, f, ensure_ascii=False, indent=2); f.write(chr(10)); f.close()
inicio = 0
for c in cenas:
    n = round(c['duracaoSegundos'] * FPS)
    print(c['id'], c['duracaoSegundos'], 'quadro', inicio, 's', round(inicio / FPS, 2))
    inicio += n
print('total', inicio, inicio / FPS, 'testes', vid)
