"""Valete, Dama e Rei: bustos à frente do naipe, desenhados em 9 tons.
A família do naipe (vermelho ou preto) dá a cor de cada tom. T[0] é o mais escuro, T[8] o mais claro."""
from cartas import *
CX = 26
T = ['#141414','#3a3a3a','#565656','#727272','#8e8e8e','#aaaaaa','#c5c5c5','#dfdfdf','#fafafa']
PELE = {1: (T[8],T[7],T[6]), 2: (T[7],T[6],T[5]), 3: (T[6],T[5],T[4]), 4: (T[4],T[3],T[5])}
CAB = {'escuro': (T[1],T[0],T[3]), 'medio': (T[2],T[1],T[4]), 'claro': (T[4],T[3],T[6]), 'neve': (T[8],T[6],T[8])}
TINTA = T[0]

def sim(t, y, hws, c, cx=CX):
    for j, h in enumerate(hws):
        if h > 0: t.ret(cx-h, y+j, 2*h, 1, c)
def par(t, dx, y, c, w=1, h=1, cx=CX):
    t.ret(cx+dx, y, w, h, c); t.ret(cx-dx-w, y, w, h, c)
def meia(t, y, linhas, pal, cx=CX):
    """desenha a metade esquerda e espelha"""
    for j, l in enumerate(linhas):
        n = len(l)
        for i, ch in enumerate(l):
            if ch in pal: t.p(cx-n+i, y+j, pal[ch]); t.p(cx+n-1-i, y+j, pal[ch])

ROSTO = [7,8,9,10,10,10,10,10,10,10,9,9,8,6]
Y0 = 27
def cabeca(t, pele):
    s, S, b = PELE[pele]
    sim(t, Y0, ROSTO, s)
    for j, h in enumerate(ROSTO):
        if j > 8: t.ret(CX+h-2, Y0+j, 2, 1, S)
    t.ret(CX-5, Y0+13, 11, 1, S)
    par(t, 6, Y0+9, b, w=2)
def pescoco(t, pele): sim(t, 40, [3,3,3,4,5], PELE[pele][1])
def olho_aberto(t, lado, y):
    x = CX+3 if lado > 0 else CX-5
    t.ret(x, y, 2, 3, TINTA); t.p(x, y, T[8])
def olhos(t, tipo, y=34, sob=None):
    if tipo == 'pisca':
        olho_aberto(t, -1, y); t.p(CX+3, y+1, TINTA); t.p(CX+4, y, TINTA); t.p(CX+5, y+1, TINTA)
    elif tipo == 'feliz':
        for x in (CX-6, CX+3): t.p(x, y+1, TINTA); t.p(x+1, y, TINTA); t.p(x+2, y+1, TINTA)
    elif tipo == 'dama':
        olho_aberto(t, -1, y); olho_aberto(t, 1, y); par(t, 5, y, TINTA)
    elif tipo == 'lado':
        for x in (CX-5, CX+3): t.ret(x, y, 2, 3, TINTA); t.p(x+1, y, T[8])
    else: olho_aberto(t, -1, y); olho_aberto(t, 1, y)
    if sob: par(t, 3, y-3, sob, w=3)
def boca(t, tipo, y=38):
    if tipo == 'sorriso': t.p(CX-2, y, TINTA); t.p(CX+1, y, TINTA); t.ret(CX-1, y+1, 2, 1, TINTA)
    elif tipo == 'aberta': t.ret(CX-2, y, 4, 1, TINTA); t.ret(CX-1, y+1, 2, 1, T[3])
    elif tipo == 'labios': t.p(CX-2, y, T[1]); t.p(CX+1, y, T[1]); t.ret(CX-1, y, 2, 1, T[3]); t.ret(CX-1, y+1, 2, 1, T[1])
OMBRO = [5,8,10,12,13,14,14] + [14]*24
def tronco(t, c, S, y=43):
    sim(t, y, OMBRO, c)
    for j, h in enumerate(OMBRO):
        if y+j < H: t.ret(CX+h-4, y+j, 4, 1, S)
def braços(t, S, y=53): par(t, 9, y, S, h=H-y)

def chapeu(t, c, S, L, fita, pena, penaL, penaS, metal=(T[6],T[4],T[8])):
    # pluma atrás do chapéu: haste clara e barbas recortadas
    eixo = [(36,24),(37,23),(38,22),(39,20),(40,18),(41,16),(41,14),(41,12),(40,10),(39,8),(37,6),(35,5)]
    dentro_ = [1,1,2,3,4,5,5,5,5,4,3,2]; fora_ = [1,2,3,4,4,4,4,4,3,3,3,2]
    for i, (x, y) in enumerate(eixo):
        a_, b_ = dentro_[i], fora_[i]
        t.ret(x-a_, y, a_, 2, pena); t.ret(x, y, b_, 2, penaS)
        t.p(x-a_-1, y+1, pena); t.p(x+b_, y, penaS)
    for i in range(3, 11, 2):      # recortes entre as barbas
        x, y = eixo[i]; t.p(x-dentro_[i], y, penaS); t.p(x-dentro_[i]+1, y+1, penaS)
    for (x0, y0), (x1, y1) in zip(eixo[:-2], eixo[1:-1]): t.linha(x0, y0, x1, y1, penaL)
    # boina com caimento para a esquerda
    m = poligono(W, H, [(11.5,24),(12,19.5),(15,15.5),(20,13),(27,12.2),(34,14.2),(38.5,18),(40,22.5),(39,26),(13,26)])
    luz = poligono(W, H, [(11,24),(12,19),(15,15),(20,12),(28,12),(33,15),(35.5,20),(35,26),(11,26)])
    t.mascara(m, S); t.mascara(m & luz, c)
    for pts in ([(20,25),(18,22),(17,20)], [(27,25),(27,21),(28,18)], [(33,25),(34,22)]):
        for (a, b), (d, e) in zip(pts, pts[1:]): t.linha(a, b, d, e, S)
    for x, y in [(15,18),(16,17),(17,16),(18,16),(20,15),(21,15)]: t.p(x, y, L)
    sim(t, 25, [12,12,11], fita[0]); t.ret(CX+4, 27, 7, 1, fita[1]); t.ret(CX+8, 25, 4, 2, fita[1])
    t.ret(35, 23, 4, 4, metal[0]); t.ret(37, 25, 2, 2, metal[1]); t.p(35, 23, metal[2]); t.p(36, 24, metal[2])

def gola_rufo(t, c, S, y=42):
    sim(t, y, [8,10,10,9], c)
    for x in range(CX-10, CX+10, 3): t.p(x, y+1, S); t.p(x, y+2, S); t.p(x+1, y+3, S)
    t.ret(CX-6, y, 12, 1, S)

def valete(n):
    v = {'c': dict(pele=1, cab='escuro', ch=(T[3],T[2],T[6]), fita=(T[8],T[6]), pena=(T[2],T[7],T[1]), r=(T[3],T[2]), l=(T[8],T[6]), botao=(T[8],T[8]), olho='pisca'),
         'o': dict(pele=3, cab='escuro', ch=(T[2],T[1],T[5]), fita=(T[7],T[5]), pena=(T[4],T[8],T[3]), r=(T[2],T[1]), l=(T[7],T[5]), botao=(T[7],T[8]), olho='aberto'),
         'e': dict(pele=4, cab='escuro', ch=(T[2],T[1],T[5]), fita=(T[8],T[6]), pena=(T[4],T[8],T[3]), r=(T[2],T[1]), l=(T[8],T[6]), botao=(T[8],T[8]), olho='lado'),
         'p': dict(pele=1, cab='claro', ch=(T[1],T[0],T[4]), fita=(T[6],T[4]), pena=(T[3],T[7],T[2]), r=(T[1],T[0]), l=(T[6],T[4]), botao=(T[6],T[8]), olho='feliz')}[n]
    t = Tela(W, H); h, hS, hL = CAB[v['cab']]
    sim(t, 26, [10,11,12,12,12,12,12,12,12,12,12,12,12,12,12,11,10], hS)
    pescoco(t, v['pele'])
    # gibão com mangas listradas
    tronco(t, *v['r'])
    for dx in (10, 12): par(t, dx, 47, v['l'][0], h=11)
    par(t, 9, 58, v['l'][0], w=5, h=2); par(t, 9, 60, v['r'][1], h=14)
    t.ret(CX+10, 47, 1, 11, v['l'][1]); t.ret(CX+12, 47, 1, 11, v['l'][1]); t.ret(CX+10, 58, 4, 2, v['l'][1])
    t.ret(CX-1, 47, 2, 27, v['r'][1])
    for y in range(49, 72, 5): t.ret(CX-1, y, 2, 2, v['botao'][0]); t.p(CX-1, y, v['botao'][1])
    # faixa
    for k in range(20): t.ret(CX-9+k, 50+k, 3, 3, v['l'][0]) if CX-9+k < CX+9 and 50+k < H else None
    gola_rufo(t, T[8], T[6])
    cabeca(t, v['pele'])
    par(t, 9, 28, h, w=3, h=12); par(t, 9, 40, h, w=2); par(t, 11, 30, hL, h=5); par(t, 11, 38, hS, h=2)
    if n == 'c':
        t.ret(CX-10, 28, 20, 2, h); t.ret(CX-10, 30, 13, 1, h); t.ret(CX-10, 31, 9, 1, h); t.ret(CX-10, 32, 5, 1, h); t.ret(CX+6, 30, 4, 1, h); t.ret(CX-7, 29, 6, 1, hL)
    elif n == 'o':
        t.ret(CX-10, 28, 20, 3, h)
        for x in range(CX-10, CX+10, 4): t.ret(x, 31, 3, 1, h); t.p(x+1, 32, h); t.p(x+1, 29, hL)
        for y in (29, 33, 37): par(t, 12, y, h, h=3)
    elif n == 'e':
        t.ret(CX-10, 28, 20, 3, h); par(t, 0, 31, h, w=3); par(t, 6, 31, h, w=4); par(t, 7, 32, h, w=3); t.ret(CX-7, 29, 6, 1, hL)
    else:
        t.ret(CX-10, 28, 20, 2, h); t.ret(CX-3, 30, 13, 1, h); t.ret(CX+1, 31, 9, 1, h); t.ret(CX+5, 32, 5, 1, h); t.ret(CX-10, 30, 4, 1, h); t.ret(CX+1, 29, 6, 1, hL)
    olhos(t, v['olho']); boca(t, 'aberta' if v['olho'] in ('pisca', 'feliz') else 'sorriso')
    chapeu(t, *v['ch'], v['fita'], *v['pena'])
    return t

COROA_R = [".........gg",".........gg","gg.......oo","gg..gg..ooo","oo..gg..ooo","oo..oo.oooo","ooo.oo.oooo","oooooooooLo","oLoooLooLLo","oooooooooooo"[:11],"OOOOOOOOOOO","OwwOOggOOww","OOOOOOOOOOO"]
COROA_D = [".......g",".......o","g..g..oo","o..o..oo","oo.oo.oo","oLooLooL","oooooooo","OgOOwOOg"]
def coroa(t, y, tipo, gema, metal):
    pal = {'g': gema, 'o': metal[0], 'O': metal[1], 'L': metal[2], 'w': T[8]}
    meia(t, y, COROA_R if tipo == 'rei' else COROA_D, pal)
    a = t.a  # sombra do lado direito
    for j in range(y, y+13):
        for x in range(CX+5, CX+12):
            pass

def dama(n):
    v = {'c': dict(pele=3, cab='escuro', r=(T[8],T[6]), leque=(T[6],T[4]), gema=T[3], det=T[3], joia=T[8], metal=(T[3],T[2],T[7])),
         'o': dict(pele=1, cab='medio', r=(T[3],T[2]), leque=(T[8],T[5]), gema=T[2], det=T[8], joia=T[3], metal=(T[4],T[3],T[8])),
         'e': dict(pele=1, cab='claro', r=(T[1],T[0]), leque=(T[7],T[4]), gema=T[1], det=T[7], joia=T[2], metal=(T[1],T[0],T[6])),
         'p': dict(pele=4, cab='escuro', r=(T[7],T[5]), leque=(T[8],T[5]), gema=T[1], det=T[1], joia=T[8], metal=(T[3],T[2],T[7]))}[n]
    t = Tela(W, H); h, hS, hL = CAB[v['cab']]
    # gola em leque
    m = elipse(W, H, CX, 48, 18, 17); m[47:] = False
    t.mascara(m, v['leque'][0])
    yy, xx = np.mgrid[0:H, 0:W]; ang = np.degrees(np.arctan2(48-(yy+.5), xx+.5-CX))
    t.mascara(m & (np.floor(ang/10) % 2 == 0), v['leque'][1]); t.mascara(m & ~elipse(W, H, CX, 48, 16.4, 15.4), T[8])
    if n == 'c':
        sim(t, 24, [8,10,11,12,12,12]+[13]*17+[13,12,12,13,13,13,12,12,11,10,8], hS); par(t, 13, 37, hS, h=4); par(t, 13, 44, hS, h=3)
    elif n == 'o':
        t.mascara(elipse(W, H, CX+.5, 15, 7.5, 6.5), hS); t.mascara(elipse(W, H, CX-.7, 14.2, 6.3, 5.3), h); t.ret(CX-4, 11, 4, 1, hL)
        sim(t, 24, [9,10,11]+[11]*12+[10,9], hS)
    elif n == 'e':
        sim(t, 24, [8,10,11,12]+[12]*34, hS)
    else:
        t.mascara(elipse(W, H, CX+.6, 30, 16.4, 15), hS); t.mascara(elipse(W, H, CX-.8, 29, 14.8, 13.4), h)
    pescoco(t, v['pele'])
    s, S, _ = PELE[v['pele']]
    # vestido
    tronco(t, *v['r'])
    sim(t, 43, [6,8,9,8,7,5,3], s); t.ret(CX+4, 45, 4, 2, S)
    sim(t, 45, [9], s) if False else None
    par(t, 9, 47, v['det'], w=5, h=2); par(t, 9, 49, v['r'][1], h=25)
    for k in range(5): par(t, k, 50-k if k < 5 else 46, v['det']); 
    par(t, 5, 45, v['det'], w=3); par(t, 8, 44, v['det'])
    for y in range(54, 72, 4): par(t, 0, y, v['det'], w=3); par(t, 3, y-1, v['det']); par(t, 3, y+1, v['r'][1])
    # colar
    for dx, y in [(4,43),(3,44),(2,45),(1,45)]: par(t, dx, y, v['joia'])
    t.ret(CX-1, 46, 2, 2, v['gema']); t.p(CX-1, 46, T[8])
    cabeca(t, v['pele'])
    if n == 'c':
        sim(t, 25, [9,10,10], h); par(t, 0, 28, h, w=2); par(t, 3, 28, h, w=7); par(t, 5, 29, h, w=5); par(t, 7, 30, h, w=3); par(t, 8, 31, h, w=2, h=3); par(t, 10, 27, h, w=2, h=17); par(t, 10, 44, h, w=3, h=8); par(t, 11, 32, hL, h=5); par(t, 12, 46, hL, h=3); t.ret(CX-7, 26, 5, 1, hL)
    elif n == 'o':
        sim(t, 25, [9,10,10], h); t.ret(CX-10, 28, 9, 1, h); t.ret(CX-10, 29, 6, 1, h); t.ret(CX-10, 30, 3, 2, h); t.ret(CX+1, 28, 9, 1, h); t.ret(CX+4, 29, 6, 1, h); t.ret(CX+7, 30, 3, 2, h); par(t, 10, 28, h, h=7); t.ret(CX-7, 26, 5, 1, hL)
    elif n == 'e':
        sim(t, 25, [9,10,10,10,10,10], h); par(t, 10, 28, h, w=2, h=30); par(t, 9, 31, h, h=6); t.ret(CX-8, 27, 6, 1, hL); par(t, 11, 34, hL, h=9)
        for x in range(CX-9, CX+9, 3): t.ret(x, 31, 2, 1, h)
    else:
        sim(t, 25, [9,10,10], h); par(t, 2, 28, h, w=8); par(t, 5, 29, h, w=5); par(t, 8, 30, h, w=2, h=3)
        for x, y in [(14,24),(17,20),(21,18),(33,20),(38,28),(12,31),(13,37),(39,34),(36,40)]: t.p(x, y, hL); t.p(x+1, y, hL)
    olhos(t, 'dama', sob=hS); boca(t, 'labios')
    par(t, 10, 37, T[8]); par(t, 10, 38, v['gema'] if n != 'p' else T[8], h=2)
    coroa(t, {'c':17,'o':19,'e':17,'p':10}[n], 'dama', T[8] if n in 'co' else T[0], v['metal'])
    if n == 'p':
        for x, y in [(36,20),(38,20),(36,22),(38,22),(37,19),(37,23),(35,21),(39,21)]: t.p(x, y, T[7])
        t.ret(36, 20, 3, 3, T[8]); t.p(37, 21, T[2])
    # rosa na mão
    t.linha(15, 73, 17, 62, T[2] if n != 'e' else T[6]); t.p(18, 67, T[2] if n != 'e' else T[6]); t.p(19, 66, T[2] if n != 'e' else T[6])
    ro = {'c':(T[3],T[6]),'o':(T[8],T[5]),'e':(T[8],T[5]),'p':(T[1],T[4])}[n]; t.ret(15, 57, 5, 5, ro[0]); t.ret(16, 56, 3, 7, ro[0]); t.p(16, 58, ro[1]); t.p(17, 59, ro[1]); t.p(18, 58, ro[1]); t.ret(16, 57, 2, 1, ro[1])
    t.ret(14, 66, 5, 5, s); t.ret(15, 71, 3, 1, S); t.ret(14, 70, 5, 1, S); t.p(14, 66, v['r'][0]); t.p(18, 69, S); t.p(17, 68, S)
    return t

def rei(n):
    v = {'c': dict(pele=2, cab='neve', r=(T[2],T[1]), gema=T[3], olho='feliz', metal=(T[2],T[1],T[6])),
         'o': dict(pele=4, cab='escuro', r=(T[3],T[2]), gema=T[2], olho='aberto', metal=(T[3],T[2],T[7])),
         'e': dict(pele=1, cab='medio', r=(T[1],T[0]), gema=T[1], olho='aberto', metal=(T[1],T[0],T[5])),
         'p': dict(pele=3, cab='escuro', r=(T[2],T[1]), gema=T[1], olho='feliz', metal=(T[3],T[2],T[7]))}[n]
    t = Tela(W, H); h, hS, hL = CAB[v['cab']]
    sim(t, 26, [10,11,12,12,12,12,12,12,12,12,12,12,12,12,11,10], hS)
    pescoco(t, v['pele']); tronco(t, *v['r'])
    # manto de arminho
    par(t, 6, 45, T[8], w=8, h=9); par(t, 4, 44, T[8], w=6, h=6); par(t, 3, 50, T[8], w=5, h=24); par(t, 13, 45, v['r'][0], h=3); par(t, 12, 45, v['r'][0]); par(t, 8, 54, T[6], w=6); t.ret(CX+7, 50, 1, 24, T[6])
    for dx, y in [(9,47),(11,51),(6,50),(4,55),(6,59),(4,63),(6,67),(4,71)]: par(t, dx, y, TINTA); par(t, dx, y+1, TINTA)
    for j, L in enumerate(OMBRO[:6]): t.ret(0, 43+j, CX-L, 1, (0,0,0,0)); t.ret(CX+L, 43+j, W-CX-L, 1, (0,0,0,0))
    # medalhão
    for k in range(5): par(t, 4-k if k < 4 else 0, 52+k, T[7])
    t.mascara(elipse(W, H, CX, 60, 3.4, 3.4), T[5]); t.mascara(elipse(W, H, CX, 59.6, 2.9, 2.9), T[7]); t.ret(CX-1, 59, 2, 2, v['gema']); t.p(CX-1, 59, T[8])
    cabeca(t, v['pele'])
    par(t, 9, 28, h, w=3, h=11); par(t, 11, 30, hL, h=4); t.ret(CX-10, 27, 20, 2, h)
    s = PELE[v['pele']][0]
    if n == 'c':
        sim(t, 36, [12,12,12,12,12,11,11,10,10,9,8,7,5,3], h); par(t, 0, 36, s, w=9); par(t, 0, 37, s, w=8)
        for x, y in [(31,42),(32,43),(33,42),(29,45),(30,46),(31,45),(27,47)]: t.p(x, y, hS)
        for x, y in [(18,41),(19,42),(20,41),(21,45),(22,46),(23,45)]: t.p(x, y, hS)
        t.ret(CX+9, 37, 3, 5, hS)
        for j, L in enumerate([12,12,12,12,12,11,11,10,10,9,8,7,5,3]):
            if j > 4: t.ret(CX+L-2, 36+j, 2, 1, hS); t.p(CX-L, 36+j, hS)
        t.ret(CX-3, 49, 6, 1, T[4]); t.ret(CX-5, 48, 2, 1, T[5]); t.ret(CX+3, 48, 2, 1, T[5])
    elif n == 'o':
        sim(t, 36, [11,11,11,11,10,10,8,6], h); par(t, 0, 36, s, w=8); par(t, 0, 37, s, w=6); t.ret(CX-7, 40, 3, 1, hL); t.ret(CX-5, 42, 3, 1, hL)
    elif n == 'e':
        sim(t, 36, [12,12,12,11,11,10,9,8,7,6,5,4,3,2,1], h); par(t, 0, 36, s, w=9); par(t, 0, 37, s, w=8)
        for x, y in [(31,41),(30,42),(31,43),(29,44),(28,46),(27,48),(21,41),(22,43),(24,45)]: t.p(x, y, hS)
        t.ret(CX+9, 37, 3, 4, hS)
    else:
        sim(t, 38, [10,10,9,8,6], h); par(t, 0, 38, s, w=7); t.ret(CX-6, 40, 3, 1, hL)
    big = hL if n in 'cep' else hL
    par(t, 0, 38, big, w=5); par(t, 1, 37, big, w=3); par(t, 4, 39, big, w=3); par(t, 6, 38, big); t.ret(CX-1, 39, 2, 1, T[1]); t.ret(CX-1, 38, 2, 1, hS)
    olhos(t, v['olho'], y=33)
    par(t, 3, 30, hS if n != 'c' else h, w=3); par(t, 6, 31, hS if n != 'c' else h)
    coroa(t, 15, 'rei', T[8] if n == 'c' else v['metal'][0], v['metal'])
    return t
FIG = {'J': valete, 'Q': dama, 'K': rei}

def carta_figura(n, v):
    t = fundo(n); g, m = naipe_grande(n, 40, 40, (n, v) != ('c','K')); dy = {'c': 17, 'o': 17, 'e': 14, 'p': 15}[n]
    c = NAIPES[n]
    t.colar(g, 6, dy)
    f = monocromo(FIG[v](n), 'v' if n in 'co' else 'p')
    f.recorta(erode(moldura_mask()))
    t.colar(f, 0, 0)
    indices(t, n, v)
    return t
