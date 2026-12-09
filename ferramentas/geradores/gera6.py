# Gera o storyboard e os timestamps do Ep6 (roteiro-ep6.md).
# A cena 1 abre no ULTIMO quadro do gancho do Ep5: a mesma cena com todos os
# tempos deslocados (o quadro congelado do Ep5 vira o quadro 0 do Ep6).
import json, copy, re
P5 = r'E:/Projetos/o-lapis/public/episodios/ep5/'
P6 = r'E:/Projetos/o-lapis/public/episodios/ep6/'
ep5 = json.load(open(P5 + 'storyboard.json', encoding='utf-8'))
c5 = {c['id']: c for c in ep5['cenas']}
FPS = 30
gancho = c5['gancho']
# o Ep5 congela em round(4.75 * 30) = quadro 143 do gancho (Freeze), que comeca no quadro 1527
Q_CONGELA = 143
D = Q_CONGELA / FPS
# quadro em que o gancho comeca no Ep5 (soma das cenas antes dele; o Ep5 v3 ficou mais longo)
INICIO_GANCHO = 0
for _c in ep5['cenas']:
    if _c['id'] == 'gancho':
        break
    if _c.get('ativa', True):
        INICIO_GANCHO += round(_c['duracaoSegundos'] * FPS)
RELOGIO_EP5 = (INICIO_GANCHO + Q_CONGELA) / FPS

CHAVES_TEMPO = ('em', 'inicio', 'fim', 'de', 'ate', 'soltaEm', 'desde', 'inicioSegundos', 'fimSegundos')
def desloca(o, dt):
    if isinstance(o, dict):
        # 'medidas' (a regua da parede) tem 'de'/'ate' em px, nao em segundos
        return {k: (copy.deepcopy(v) if k == 'medidas' else round(v + dt, 4) if (k in CHAVES_TEMPO or k.endswith('Em')) and isinstance(v, (int, float))
                    and not isinstance(v, bool) else desloca(v, dt)) for k, v in o.items()}
    if isinstance(o, list):
        return [desloca(v, dt) for v in o]
    return o

R = lambda x: round(x, 4)
TRACO = {"pressao": {"espessura": 5, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1.2, "ondaPx": 70}}
TRACO_LEVE = {"pressao": {"espessura": 3, "pontas": 0.4, "variacao": 0.15}, "irregularidade": {"amplitude": 1, "ondaPx": 60}}

# ============ duracoes (segundos) ============
DUR = {'corrida': 7.4, 'uiii': 10.2, 'mural': 16.0, 'cerco': 12.4, 'vinheta': 4.0}
ORDEM = ['corrida', 'uiii', 'mural', 'cerco', 'vinheta']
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
N1 = frase("Apagar gastava a borracha. Mas era bem mais rápido que desenhar.", 1.4)
N2 = frase("E não deixava nada para trás.", 13.9)
MURAL_LE = 4.4       # o close na folha central (s da cena mural)
MURAL_SERIO = 11.0   # a cara muda
N3 = frase("Alguém já sabia o que aqueles dois faziam.", INI['mural'] + MURAL_LE + 0.4)
N4 = frase("E só existia um de cada.", INI['mural'] + MURAL_SERIO + 0.7)
palavras = N1 + N2 + N3 + N4
def ref(i, **kw):
    d = {"palavra": i, "texto": palavras[i]['palavra']}; d.update(kw); return d
IDX = {}
for i, p in enumerate(palavras):
    IDX.setdefault(p['palavra'].lower(), i)

# ============ a sala do vidro: cena 1 (traco) e cena 2 (uiii) ============
# tudo em TEMPO DO EP6 (T, segundos desde o inicio do episodio); cada cena desloca -INI
sala = desloca(copy.deepcopy(gancho['sala']), -D)
cadeira = desloca(copy.deepcopy(gancho['cadeira']), -D)
teo = desloca(copy.deepcopy(gancho['teo']), -D)
apagados = desloca(copy.deepcopy(gancho['apagados']), -D)    # o buraco da parede (Ep5) continua la
borracha = desloca(copy.deepcopy(gancho['borracha']), -D)
martelo = desloca(copy.deepcopy(gancho['martelo']), -D)    # o martelo torto largado no chao (Ep5 v3)
toco = copy.deepcopy(gancho['tocoNaMao'])
segs = [desloca(copy.deepcopy(p), -D) for p in gancho['perseguidores']]  # seg-3 (880), seg-1 (700), seg-2 (520)

# --- o buraco: o Teo CORRE em volta dos tres esfregando a borracha no chao (duas voltas) ---
# (posicoes dos segurancas no fim do gancho: x 880/700/520, pes em y 1690/1660/1630)
import math
XT, YT = 700, 1660
VOLTA1 = (320, 88)       # raios do caminho da borracha na 1a volta (por fora)
VOLTA2 = (266, 76)       # e na 2a (por dentro)
PINCEL = (30, 12)
BOCA = (350, 100)        # a boca inteira (uniao das duas voltas)
DISCO = (236, 64)        # o disco de chao de dentro (o que sobra no meio)
RISCO_INI, RISCO_DUR = 0.6, 2.2
RISCO_FIM = RISCO_INI + RISCO_DUR
REAL = 6.25              # o disco cai
TEO_FORA = 1370          # longe do buraco da parede (x 1000-1110): a cabeca dele nunca fica na frente
TEO_X_GANCHO = 1250      # onde ele esta no fim do gancho do Ep5
QUEDA = [7.3, 7.36, 7.42]
def volta(rx, ry, n=72):
    # direita -> fundo -> esquerda -> frente -> direita
    return [(XT + rx * math.cos(2 * math.pi * i / n), YT - ry * math.sin(2 * math.pi * i / n)) for i in range(n + 1)]
CAMINHO = volta(*VOLTA1) + volta(*VOLTA2)
ANEL = {
    "semente": "anel-chao-ep6", "inicio": RISCO_INI, "fim": RISCO_FIM,
    "pontos": [{"x": round(x, 1), "y": round(y, 1)} for x, y in CAMINHO],
    "pincel": {"rx": PINCEL[0], "ry": PINCEL[1]}, "passoPx": 9, "bordaPx": 4,
    "limite": {"y": sala['chaoY'], "lado": "abaixo"},
    "farelos": {"porSegundo": 45, "vidaSegundos": 0.7, "velocidadePx": [160, 380], "gravidadePx": 1800,
                "quedaPx": [8, 40], "tamanhoPx": [7, 12]},
    "mao": {"dx": 0, "dy": -14, "entradaSegundos": 0.15},
    "fundo": "escuro",
    "escuro": {"lateralSegundos": 0.35},   # a lateral clara do disco entra com o anel fechando
}
apagados.append(ANEL)
ACUM = [0]
for (x0, y0), (x1, y1) in zip(CAMINHO, CAMINHO[1:]):
    ACUM.append(ACUM[-1] + math.hypot(x1 - x0, y1 - y0))
def teo_em(t):
    f = min(1, max(0, (t - RISCO_INI) / RISCO_DUR)) * ACUM[-1]
    i = next(k for k in range(len(ACUM)) if ACUM[k] >= f)
    return CAMINHO[i]
borracha['tamanhos'] += [{"em": RISCO_INI, "valor": 94}, {"em": RISCO_FIM, "valor": 40}]
buraco = {
    "x": XT, "y": YT, "rx": BOCA[0], "ry": BOCA[1], "anel": len(apagados) - 1,
    "disco": {"rx": DISCO[0], "ry": DISCO[1], "espessuraPx": 26, "caiEm": REAL, "quedaSegundos": 0.45, "quedaPx": 520},
    "corrida": {"pesPx": {"x": 60, "y": 6}, "transicaoSegundos": 0.25,
                "fantasmas": {"quantos": 3, "atrasoSegundos": 0.035, "opacidade": 0.35},
                "linhas": {"quantas": 5, "comprimentoPx": 260, "espessuraPx": 7}},
    "engole": [],
}

SEG_X = [880, 700, 520]
for k, p in enumerate(segs):
    xs = SEG_X[k]
    vir = []
    # seguem o Teo com a cabeca durante a corrida (meio tontos)
    tt = RISCO_INI
    while tt < RISCO_FIM:
        tx, ty = teo_em(tt)
        alvo = max(-1, min(1, (tx - xs) / 140))
        if ty < YT - 30:   # ele passando atras: viram mais de lado
            alvo = -1 if tx < xs else 1
        vir.append({"em": R(tt + 0.04 * k), "para": R(alvo), "segundos": 0.09})
        tt += 0.11
    # tontos: balancam a cabeca e param
    for j, (dt, v) in enumerate([(0.05, -0.7), (0.2, 0.6), (0.38, -0.4), (0.58, 0.3), (0.8, 1)]):
        vir.append({"em": R(RISCO_FIM + dt + 0.05 * k), "para": v, "segundos": 0.14})
    # se olham (depois de olhar o anel): seg-3 (direita) olha para a esquerda; seg-2 para a direita; o do meio alterna
    olhar = [[(4.0, -1)], [(4.0, -1), (4.25, 1), (4.5, -1)], [(4.0, 1)]][k]
    vir += [{"em": a, "para": b, "segundos": 0.1} for a, b in olhar]
    # o chao some: olham para baixo e depois para a camera
    vir += [{"em": 6.8, "para": 0, "segundos": 0.1}]
    p['viradas'] = p['viradas'] + vir
    p['cabecaBaixa'] = [{"em": 3.5, "valor": 1, "segundos": 0.3},
                        {"em": 3.95, "valor": 0, "segundos": 0.2},
                        {"em": 5.65, "valor": 0.6, "segundos": 0.3},
                        {"em": 6.4, "valor": 1, "segundos": 0.15},
                        {"em": 6.8, "valor": -0.7, "segundos": 0.07},
                        {"em": 6.9, "valor": 0, "segundos": 0.12}]
    p['ombros'] = [{"em": [4.5, 4.65, 4.8][k], "segundos": 0.75, "abertura": [1.0, 0.45, 1.0][k]}]
    buraco['engole'].append({"quem": p['semente'], "em": QUEDA[k], "quedaSegundos": 0.5, "profundidadePx": 1100,
                             "suspensao": {"em": R(REAL), "alturaPx": 50, "subidaSegundos": 0.3, "juntar": 0.2, "sombraSegundos": 0.12}})
ENGOLE = [e['em'] for e in buraco['engole']]
CHAPEU_X, CHAPEU_Y = 1490, 1840
buraco['chapeu'] = {"em": 9.9, "segundos": 0.75, "alturaPx": 560, "para": {"x": CHAPEU_X, "y": CHAPEU_Y},
                    "voltas": 2, "escala": 1.15}

# --- o Teo ---
POLEGAR_GRAUS = 180
T = teo
T['caminhadas'] += [
    {"inicio": RISCO_FIM, "fim": RISCO_FIM + 0.3, "deX": TEO_X_GANCHO, "paraX": TEO_FORA, "rampaSegundos": 0.1},
    {"inicio": 16.0, "fim": 16.95, "deX": TEO_FORA, "paraX": 260, "rampaSegundos": 0.15},
]
# pulo comprido por cima da boca: decola antes da borda direita, pousa alem da esquerda
buraco['pulo'] = {"inicio": 16.07, "fim": 16.92, "alturaPx": 330}
T['poses'] += [
    {"em": 0.25, "pose": "agachadoRiscaEsq", "mola": "rapida"},
    {"em": RISCO_INI - 0.1, "pose": "correRisca", "mola": "rapida"},
    {"em": RISCO_FIM, "pose": "neutro", "mola": "pesada"},
    {"em": 10.75, "pose": "espiaBuraco", "mola": "pesada"},
    {"em": 12.4, "pose": "neutro", "mola": "pesada"},
    {"em": 12.9, "pose": "joinha", "antecipacao": 0.15, "antecipacaoSegundos": 0.15, "mola": "rapida"},
    {"em": 15.4, "pose": "neutro", "mola": "rapida"},
]
POLEGAR = {"em": 13.45, "ate": 15.4, "escala": 1.6, "anguloGraus": POLEGAR_GRAUS}
T['sustos'] += [{"em": 6.25, "intensidade": 0.25}, {"em": 11.35, "intensidade": 0.3}]
T['suor']['intensidade'] = [c for c in T['suor']['intensidade'] if c['em'] < 0] + [{"em": 0.0, "valor": 0}]
T['rosto']['expressoes'] += [
    {"em": 0.25, "olhos": "aberto", "sobrancelhas": "franzidas", "boca": "sorrisoDeLado"},
    {"em": RISCO_INI, "olhos": "aberto", "sobrancelhas": "franzidas", "boca": "sorrisao"},
    {"em": RISCO_FIM + 0.2, "olhos": "feliz", "sobrancelhas": "levantadas", "boca": "sorrisoDeLado"},
    {"em": 7.5, "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "sorrisao"},
    {"em": 9.2, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"},
    {"em": 10.8, "olhos": "aberto", "sobrancelhas": "preocupadas", "boca": "tensa"},
    {"em": 11.4, "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "fechada"},
    {"em": 12.0, "olhos": "feliz", "sobrancelhas": "levantadas", "boca": "sorrisao"},
    # (olhos abertos no joinha: a piscadela fecha um so)
    {"em": 12.9, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "sorrisao"},
    {"em": 16.0, "olhos": "aberto", "sobrancelhas": "franzidas", "boca": "sorriso"},
]
T['rosto']['olhar']['chaves'] += [
    {"em": RISCO_FIM + 0.3, "x": -0.9, "y": 0.4},
    {"em": 4.6, "x": -0.95, "y": 0.1},
    {"em": 6.3, "x": -0.9, "y": 0.5},
    {"em": 7.4, "x": -0.8, "y": 0.8},
    {"em": 9.9, "x": -0.6, "y": -0.6},
    {"em": 10.5, "x": -0.9, "y": 0.3},
    {"em": 10.85, "x": -0.6, "y": 0.9},
    {"em": 12.4, "x": 0.15, "y": 0},
    {"em": 16.0, "x": -0.95, "y": 0},
]
T['rosto'].setdefault('piscadelas', []).append(
    {"em": 13.35, "lado": "direito", "fecharSegundos": 0.08, "segurarSegundos": 0.3, "abrirSegundos": 0.12})
T['rosto']['semPiscar'] = [{"de": 13.2, "ate": 13.9}]

def emCena(o, cid):
    return desloca(copy.deepcopy(o), -INI[cid])

# --- camera da sala ---
C5 = gancho['camera']
LARGO = {"x": 830, "y": 1400, "zoom": 0.85}
PERTO = {"x": 1130, "y": 1520, "zoom": 1.2}   # o Teo em TEO_FORA (1370) e o buraco do chao a esquerda
MEDIO = {"x": 900, "y": 1420, "zoom": 0.9}   # depois da corrida: chega mais perto devagar
DERIVA_SALA = C5['deriva']
cam_traco = {
    "de": C5['de'], "para": C5['para'], "semente": C5['semente'],
    "inicioSegundos": R(C5['inicioSegundos'] - D), "fimSegundos": R(C5['fimSegundos'] - D),
    "deriva": DERIVA_SALA,
    "planos": [
        {"em": 0.3, "de": C5['para'], "para": LARGO},
        {"em": 0.9, "de": LARGO},
        {"em": R(RISCO_FIM + 0.5), "de": LARGO, "para": MEDIO},
    ],
}
U = INI['uiii']
cam_uiii = {
    "de": MEDIO, "semente": C5['semente'], "deriva": DERIVA_SALA,
    "planos": [
        {"em": R(10.6 - U), "de": PERTO, "para": {"x": 1125, "y": 1515, "zoom": 1.26}},
        {"em": R(15.95 - U), "de": {"x": 1040, "y": 1400, "zoom": 0.95}, "para": {"x": 620, "y": 1400, "zoom": 0.95}, "curva": "linear"},
    ],
}

def sala_cena(cid, camera, hq, sons):
    c = {
        "id": cid, "cenario": "laboratorio", "duracaoSegundos": DUR[cid],
        "relogioSegundos": R(RELOGIO_EP5 + INI[cid]),
        "camera": camera,
        "sala": emCena(sala, cid), "perseguidores": [emCena(p, cid) for p in segs],
        "teo": emCena(T, cid), "cadeira": emCena(cadeira, cid),
        "apagados": emCena(apagados, cid), "buraco": emCena(buraco, cid), "borracha": emCena(borracha, cid),
        "martelo": emCena(martelo, cid),
        "tocoNaMao": toco, "polegar": emCena(POLEGAR, cid),
        "hq": hq, "sons": sons,
    }
    return c

def cam_tela(x, y, cam):
    return (round(540 + (x - cam['x']) * cam['zoom']), round(960 + (y - cam['y']) * cam['zoom']))

# HQ da cena 1: as linhas de foco do fim do Ep5 saem; ZUUUM! na arrancada
foco5 = copy.deepcopy(gancho['hq']['linhasFoco'][0])
foco5['em'] = R(foco5['em'] - D); foco5['ate'] = 0.35; foco5['saidaSegundos'] = 0.25
zx, zy = cam_tela(XT, YT - 620, LARGO)
hq_traco = {"linhasFoco": [foco5],
            "onomatopeias": [{"semente": "zuuum", "em": RISCO_INI + 0.05, "ate": RISCO_INI + 1.5, "texto": "ZUUUM!",
                              "x": zx + 60, "y": zy - 80, "fontePx": 150, "anguloGraus": -6, "entrada": "estalo",
                              "contornoPx": 9, "sombraPx": 10, "tremePx": 4},
                             {"semente": "interroga", "em": 6.8, "ate": 7.3, "texto": "?!",
                              "x": cam_tela(XT, YT - 730, MEDIO)[0], "y": cam_tela(XT, YT - 730, MEDIO)[1], "fontePx": 90, "anguloGraus": 4, "entrada": "estalo",
                              "contornoPx": 6, "tremePx": 2}]}
sons_traco = [
    {"em": 0.25, "nome": "preparar", "nota": "ele se abaixa, a borracha encosta no chao"},
    {"em": RISCO_INI, "nome": "zuuum", "nota": "arrancada; corre duas voltas em volta dos tres esfregando o chao, FSSSH continuo e farelos (ate %.2f s)" % RISCO_FIM},
    {"em": R(RISCO_FIM), "nome": "freada", "nota": "derrapa e para fora do circulo"},
    {"em": 4.6, "nome": "ombros", "nota": "os tres dao de ombros (hmpf, e so um risco no chao)"},
    {"em": R(REAL), "nome": "creck-tum", "nota": "o disco de chao se solta e cai no escuro"},
]
# HQ da cena 2: um UIIII grande que ecoa (depois que as cabecas somem), o "...iiii" la do fundo
bx, by = cam_tela(XT - 90, YT, MEDIO)
onos = [{"semente": "uiii", "em": R(QUEDA[-1] + 0.62 - U), "ate": R(QUEDA[-1] + 1.95 - U), "texto": "UÍÍÍÍ!",
         "x": bx, "y": by - 520, "fontePx": 150, "anguloGraus": -5,
         "entrada": "estalo", "contornoPx": 9, "sombraPx": 10, "tremePx": 3, "acentosSeparados": True,
         "eco": {"escalaFinal": 0.2, "dx": 0, "dy": 260}}]
px, py = cam_tela(XT + 120, YT, PERTO)
onos.append({"semente": "iiii-fundo", "em": R(11.4 - U), "ate": R(12.6 - U), "texto": "...íííí",
             "x": px, "y": py - 130, "fontePx": 72, "anguloGraus": -4, "entrada": "letras",
             "segundosPorLetra": 0.1, "contornoPx": 5, "tremePx": 1.5, "acentosSeparados": True})
hq_uiii = {"onomatopeias": onos}
sons_uiii = [
    {"em": R(6.45 - U) if 6.45 > U else 0, "nome": "pausa", "nota": "suspensos no ar, olham para baixo e para a camera"},
    {"em": R(QUEDA[0] - U), "nome": "uiii-caindo", "nota": "caem juntos pelo buraco, grito se afastando"},
    {"em": R(9.3 - U), "nome": "silencio", "nota": "nada"},
    {"em": R(9.9 - U), "nome": "fuuup", "nota": "o chapeu sai voando do buraco"},
    {"em": R(10.65 - U), "nome": "chapeu-cai", "nota": "plof no chao"},
    {"em": R(11.4 - U), "nome": "uiii-longe", "nota": "...iiii bem baixinho la do fundo"},
    {"em": R(12.9 - U), "nome": "plim", "nota": "joinha com piscadela"},
    {"em": R(16.0 - U), "nome": "correndo", "nota": "sai correndo e pula o buraco ate a porta arrombada"},
]

cenas = [
    sala_cena('corrida', cam_traco, hq_traco, emCena(sons_traco, 'corrida') if False else sons_traco),
    sala_cena('uiii', cam_uiii, hq_uiii, sons_uiii),
]

# ============ cena 3: o mural de experimentos ============
TEO_BASE = {k: copy.deepcopy(v) for k, v in gancho['teo'].items() if k in (
    'semente', 'escala', 'acompanhamentoSegundos', 'cabelo', 'idle', 'deformacao', 'marcha', 'molaAcompanhamento')}
# o toquinho na mao esquerda (no gancho o objetoNaMao ainda e o do martelo)
TOCO_ESQ = {"mao": "esquerda", "em": 0, "escala": toco.get('escala', 0.8), "anguloGraus": toco.get('anguloGraus', 70),
            "deslocamento": {"x": 0, "y": 2}}
BORRACHA_40 = {"tamanhos": [{"em": 0, "valor": 40}],
               "naMao": dict(copy.deepcopy(gancho['borracha']['naMao']), em=0)}   # a etiqueta ficou no pedestal
def folha(x, y, l, a, ang, tipo):
    return {"x": x, "y": y, "largura": l, "altura": a, "anguloGraus": ang, "tipo": tipo}
MURAL = {
    "semente": "mural-ep6", "esquerda": -600, "direita": 2600, "topoY": -400, "chaoY": 1500, "fundoY": 2600,
    "central": {"x": 1000, "y": 680, "largura": 480, "altura": 330, "fontePx": 40,
                "linhas": ["O LÁPIS CRIA.", "A BORRACHA APAGA.", "SÓ EXISTE UM DE CADA.", "NÃO DEIXAR USAR."]},
    "folhas": [folha(420, 330, 260, 180, -4, "lapis"), folha(1580, 330, 240, 180, 3, "borracha"),
               folha(380, 770, 210, 190, 5, "fotoCaneca"), folha(1610, 800, 210, 190, -6, "fotoCubo"),
               folha(660, 1210, 220, 200, -3, "lista"), folha(1380, 1210, 240, 200, 2, "prancheta"),
               folha(130, 1160, 200, 200, 4, "lista"), folha(1950, 460, 200, 180, -2, "fotoCaneca"),
               folha(-80, 520, 200, 170, 3, "lapis"), folha(2050, 1050, 220, 200, -4, "lista")],
    "setas": [{"de": {"x": 560, "y": 390}, "para": {"x": 755, "y": 560}, "curva": 50},
              {"de": {"x": 1450, "y": 390}, "para": {"x": 1245, "y": 560}, "curva": 50},
              {"de": {"x": 1500, "y": 820}, "para": {"x": 1250, "y": 790}, "curva": -40},
              {"de": {"x": 490, "y": 800}, "para": {"x": 755, "y": 820}, "curva": 30}],
    "circulos": [{"x": 1580, "y": 330, "rx": 170, "ry": 125}, {"x": 380, "y": 770, "rx": 150, "ry": 130}],
    "traco": TRACO, "tracoLeve": TRACO_LEVE,
}
YM = 1800
t3 = copy.deepcopy(TEO_BASE)
t3.update({
    "x": 0, "y": YM, "alcanceAutomatico": False,
    # as maos na frente do peito; a cabeca vai para o toco, depois para a borracha, depois volta (sem dar de ombros)
    "poses": [{"em": 0, "pose": "neutro"},
              {"em": 8.7, "pose": "olhaAsMaos", "mola": "pesada"},
              {"em": 9.0, "pose": "olhaToco", "mola": "pesada"},
              {"em": 9.85, "pose": "olhaBorracha", "mola": "pesada"},
              {"em": 10.7, "pose": "olhaAsMaos", "mola": "pesada"}],
    "caminhadas": [{"inicio": 0.0, "fim": 3.2, "deX": -150, "paraX": 700, "rampaSegundos": 0.4}],
    "sustos": [{"em": MURAL_SERIO, "intensidade": 0.35}],
    "objetoNaMao": TOCO_ESQ,
    "rosto": {"trocaSegundos": 0.12, "piscar": {},
              "expressoes": [
                  {"em": 0, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "sorriso"},
                  {"em": 3.3, "olhos": "arregalado", "sobrancelhas": "levantadas", "boca": "fechada"},
                  {"em": 8.8, "olhos": "aberto", "sobrancelhas": "levantadas", "boca": "fechada"},
                  {"em": MURAL_SERIO, "olhos": "semicerrado", "sobrancelhas": "franzidas", "boca": "tensa"},
              ],
              "semPiscar": [{"de": MURAL_SERIO, "ate": MURAL_SERIO + 2.0}],
              "olhar": {"inicial": {"x": 0.9, "y": 0}, "cabecaSegue": 0.6, "atrasoCabecaSegundos": 0.12,
                        "chaves": [{"em": 1.5, "x": 0.6, "y": -0.6}, {"em": 3.3, "x": 0.7, "y": -0.9},
                                   {"em": 9.0, "x": -1, "y": 1}, {"em": 9.85, "x": 1, "y": 1},
                                   {"em": 10.7, "x": 0, "y": 0.6}, {"em": MURAL_SERIO + 0.1, "x": 0, "y": 0}]}},
})
CAM_MURAL_LONGE = {"x": 900, "y": 1000, "zoom": 0.85}
CAM_FOLHA = {"x": 1000, "y": 700, "zoom": 2.05}
CAM_TEO = {"x": 700, "y": 1430, "zoom": 1.75}   # mais fechado: o toco e a borracha leem
cam3 = {
    "de": {"x": 480, "y": 1000, "zoom": 0.85}, "para": CAM_MURAL_LONGE, "curva": "suave",
    "inicioSegundos": 0, "fimSegundos": 3.4,
    "deriva": {"amplitudePx": 3, "grausMax": 0.08, "cicloSegundos": 7},
    "planos": [{"em": MURAL_LE, "de": CAM_FOLHA, "para": {"x": 1000, "y": 705, "zoom": 2.15}},
               {"em": 8.6, "de": CAM_TEO, "para": {"x": 700, "y": 1420, "zoom": 1.9}}],
}
fx, fy = cam_tela(700, YM - 470, CAM_TEO)
cenas.append({
    "id": "mural", "cenario": "mural", "duracaoSegundos": DUR['mural'], "camera": cam3,
    "mural": MURAL, "teo": t3, "borracha": BORRACHA_40, "tocoNaMao": toco,
    "hq": {"linhasFoco": [{"semente": "foco-um-de-cada", "em": MURAL_SERIO, "ate": 15.6, "centro": {"x": fx, "y": fy},
                            "raioLivrePx": 330, "variacaoRaio": 0.3, "quantas": 56, "larguraPx": [10, 30],
                            "entradaSegundos": 0.25, "saidaSegundos": 0.3, "opacidade": 0.85}]},
    "sons": [{"em": 0.0, "nome": "ambiente-sala", "nota": "zumbido baixo"},
             {"em": 3.3, "nome": "silencio", "nota": "ele ve o mural"},
             {"em": MURAL_LE, "nome": "papel", "nota": "close na folha batida a maquina"},
             {"em": MURAL_SERIO, "nome": "whoosh-foco", "nota": "so existe um de cada"}],
})

# ============ cena 4: o cerco ============
t5 = copy.deepcopy(TEO_BASE)
t5.update({
    "x": 540, "y": 1900, "alcanceAutomatico": False,
    "poses": [{"em": 0, "pose": "neutro"}],
    "caminhadas": [],
    "deCostas": [{"de": 0, "ate": 5.2}],
    "sustos": [{"em": 6.45, "intensidade": -0.25}],
    "objetoNaMao": TOCO_ESQ,
    "suor": copy.deepcopy(gancho['teo']['suor']) | {"intensidade": [{"em": 0, "valor": 0}, {"em": 5.15, "valor": 0}, {"em": 5.3, "valor": 0.5}, {"em": 7.3, "valor": 0}], "semente": "suor-cerco"},
    "rosto": {"trocaSegundos": 0.12, "piscar": {},
              "expressoes": [
                  {"em": 0, "olhos": "aberto", "sobrancelhas": "preocupadas", "boca": "fechada"},
                  {"em": 5.2, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "tensa"},
                  {"em": 6.35, "olhos": "fechado", "sobrancelhas": "preocupadas", "boca": "tensa"},
                  {"em": 6.6, "olhos": "arregalado", "sobrancelhas": "preocupadas", "boca": "fechada"},
              ],
              "olhar": {"inicial": {"x": 0, "y": 0}, "cabecaSegue": 0.5, "atrasoCabecaSegundos": 0.12,
                        "chaves": [{"em": 5.2, "x": 0.1, "y": -0.1}, {"em": 6.0, "x": -0.5, "y": 0.1}, {"em": 6.7, "x": 0.1, "y": 0}]}},
})
LUZ_ZS = [19, 16.2, 13.6, 11.2, 9.0, 7.0, 5.3, 3.8]
LUZ_EM = [0.9, 1.35, 1.75, 2.1, 2.45, 2.75, 3.05, 3.35]
cerco = {
    "semente": "cerco-ep6",
    "corredor": {"larguraM": 4.2, "alturaM": 3.2, "comprimentoM": 22, "pertoM": 0.6},
    "vista": {"alturaM": 2.15, "xM": 0, "focoPx": 920, "centro": {"x": 540, "y": 860}},
    "pisoM": 1.2,
    "luzes": {"zs": LUZ_ZS, "acendeEm": LUZ_EM, "piscaSegundos": 0.18, "piscaPorSegundo": 15, "piscaLimiar": 0.35, "larguraM": 1.2, "profundidadeM": 0.5, "cone": 0.14},
    "multidao": {"semente": "multidao-ep6", "quantas": 46, "deZ": 4.4, "ateZ": 19.5, "cientistas": 0.45,
                 "alturaM": 1.9, "margemM": 0.35,
                 "livreTela": {"x": 300, "meiaLarguraPx": 150, "ateZ": 9}},
    "saida": {"larguraM": 1.9, "alturaM": 0.6, "yM": 2.75, "texto": "SAÍDA"},
    "planos": [
        {"em": 0, "tipo": "corredor", "teo": {"x": 300, "y": 2080, "escala": 1.3}},
        {"em": 5.2, "tipo": "reacao", "teo": {"x": 540, "y": 2700, "escala": 2.15}},
        {"em": 7.4, "tipo": "mao"},
    ],
    "reacao": {"porta": {"larguraM": 1.4, "alturaM": 2.3},
               "sombras": {"quantas": 4, "em": 5.3, "segundos": 1.9, "comprimentoM": 18, "larguraM": 0.8}},
    "mao": {"x": 540, "y": 1180, "escala": 1.7, "lapis": {"comprimento": toco['comprimento'], "escala": 2.6, "inclinacaoGraus": 60, "semPonta": toco['semPonta']},
            "borracha": {"tamanho": 40, "escala": 2.6, "afastamentoPx": 190, "escalaPunho": 0.8},
            "aperta": {"em": 7.6, "segundos": 0.45, "quanto": 0.07}, "treme": {"px": 4, "porSegundo": 12}},
    "traco": TRACO, "tracoLeve": TRACO_LEVE,
}
cam4 = {
    "de": {"x": 540, "y": 835, "zoom": 3.2}, "para": {"x": 540, "y": 1000, "zoom": 1.0},
    "inicioSegundos": 0.5, "fimSegundos": 4.6, "curva": "suave",
    "deriva": {"amplitudePx": 3, "grausMax": 0.08, "cicloSegundos": 7},
    "planos": [
        {"em": 5.2, "de": {"x": 540, "y": 960, "zoom": 1.0}, "para": {"x": 540, "y": 940, "zoom": 1.06}},
        {"em": 7.4, "de": {"x": 540, "y": 1000, "zoom": 1.0}, "para": {"x": 540, "y": 990, "zoom": 1.08}},
    ],
}
cenas.append({
    "id": "cerco", "cenario": "cerco", "duracaoSegundos": DUR['cerco'], "camera": cam4,
    "cerco": cerco, "teo": t5, "pretoEm": 9.6, "borracha": BORRACHA_40, "tocoNaMao": toco,
    "hq": {
        "onomatopeias": [{"semente": "glup", "em": 6.35, "ate": 7.2, "texto": "GLUP.", "x": 820, "y": 1500,
                          "fontePx": 70, "anguloGraus": 6, "entrada": "estalo", "contornoPx": 6, "tremePx": 1.5}],
        "linhasFoco": [{"semente": "foco-mao", "em": 7.55, "ate": 9.6, "centro": {"x": 540, "y": 1180},
                        "raioLivrePx": 420, "variacaoRaio": 0.3, "quantas": 64, "larguraPx": [10, 34],
                        "entradaSegundos": 0.25, "saidaSegundos": 0.01, "opacidade": 0.8}],
        "recordatorios": [{"semente": "proximo", "em": 9.75, "texto": "NO PRÓXIMO E\nÚLTIMO EPISÓDIO...",
                           "x": 540, "y": 960, "largura": 900, "altura": 270, "fontePx": 98, "entrelinha": 1.02,
                           "anguloGraus": -2, "entraDe": 1, "entradaSegundos": 0.3, "segundosPorLetra": 0.025,
                           "bordaPx": 8, "sombraPx": 12, "estalo": [1.08, 0.97, 1.01]}],
    },
    "sons": [
        {"em": 0.0, "nome": "silencio-escuro", "nota": "so a placa de SAIDA acesa"},
        {"em": LUZ_EM[0], "nome": "luz-clac", "nota": "uma por uma, cada vez mais perto (%s)" % ", ".join("%.2f" % x for x in LUZ_EM)},
        {"em": 4.2, "nome": "passos-atras", "nota": "mais gente chegando por tras"},
        {"em": 6.35, "nome": "glup", "nota": "engole seco"},
        {"em": 7.6, "nome": "aperto", "nota": "as maos apertam o toco e a borracha"},
        {"em": 9.6, "nome": "corte-seco", "nota": ""},
        {"em": 9.75, "nome": "maquina-escrever", "nota": "NO PROXIMO E ULTIMO EPISODIO..."},
    ],
})

# ============ vinheta: o toquinho de 3 sem ponta (igual a do Ep5 v3) ============
vin = copy.deepcopy(c5['vinheta'])
cenas.append(vin)

sb = {"fps": FPS, "largura": 1080, "altura": 1920, "cenas": cenas}
import os
os.makedirs(P6, exist_ok=True)
with open(P6 + 'storyboard.json', 'w', encoding='utf-8') as f:
    json.dump(sb, f, ensure_ascii=False, indent=2); f.write(chr(10))
nota = ("PROVISORIO: tempos estimados (sem audio), 0,12 s + 0,055 s por letra, 0,04 s entre palavras e 0,6 s entre "
        "frases. Ep6 v2 (mudanca de historia de 08/12/2026, roteiro-ep6.md v2): as quatro falas novas.")
with open(P6 + 'timestamps.json', 'w', encoding='utf-8') as f:
    json.dump({"provisorio": True, "nota": nota, "palavras": palavras}, f, ensure_ascii=False, indent=2); f.write(chr(10))
for k in ORDEM:
    print('%-10s inicio %6.2f s  quadro %5d  dur %5.2f' % (k, INI[k], round(INI[k] * FPS), DUR[k]))
print('total', acc, 'sem vinheta', acc - DUR['vinheta'])
for nome, n in (('narr-1', N1), ('narr-2', N2), ('narr-3', N3), ('narr-4', N4)):
    print(nome, n[0]['inicio'], n[-1]['fim'])
