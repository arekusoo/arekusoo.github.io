"""Dez bichos do Brasil para representar cada jogador (24x24)."""
from px import *
T = '#3d1d3c'; N = 24; C = 12
def nova(): return Tela(N, N)
def s(t, y, hws, c, cx=C):
    for j, h in enumerate(hws):
        if h > 0: t.ret(cx-h, y+j, 2*h, 1, c)
def p(t, dx, y, c, w=1, h=1, cx=C):
    t.ret(cx+dx, y, w, h, c); t.ret(cx-dx-w, y, w, h, c)
def olho(t, x, y, h=3): t.ret(x, y, 2, h, T); t.p(x, y, '#ffffff')
def olhos(t, dx, y, h=3): olho(t, C+dx, y, h); olho(t, C-dx-2, y, h)

def onca():
    t = nova(); a, A, l = '#ffc04f', '#eb9a35', '#ffe08f'
    p(t, 5, 2, a, w=5, h=5); p(t, 6, 3, '#6b3a52', w=3, h=3); p(t, 9, 2, (0,0,0,0)); 
    s(t, 4, [6,8,9,10,10,10,10,10,10,10,10,10,9,8,7,5], a)
    for j in range(8, 19): t.ret(C+8 if j < 16 else C+6, j, 2, 1, A)
    s(t, 13, [4,5,6,6,5,4], '#fff1dc'); t.ret(C+4, 14, 2, 3, '#f0d3bd')
    s(t, 13, [2,2,1], T); t.p(C-2, 13, '#ff8fb0'); t.ret(C-1, 13, 2, 1, '#ff8fb0'); t.p(C+1, 13, '#ff8fb0'); t.ret(C-1, 15, 2, 2, T); p(t, 1, 17, T, w=2)
    olhos(t, 4, 9)
    for x, y in [(-1,5),(0,5),(-4,5),(3,5),(-2,7),(1,7),(-10,9),(9,9),(-10,12),(9,12),(-9,15),(8,15),(-7,6),(6,6)]: t.p(C+x, y, T)
    for x, y in [(-9,10),(8,10),(-9,13),(8,13),(-3,6),(2,6)]: t.p(C+x, y, '#a85a2a')
    t.ret(C-6, 5, 2, 1, l)
    return t
def arara():
    t = nova(); a, A, l = '#3f8fe0', '#2a6cbd', '#9fd0ff'
    s(t, 2, [3,6,8,9,10,10,10,10,10,10,10,10,10,9], a)
    for j in range(5, 16): t.ret(C+7, j, 3, 1, A)
    s(t, 15, [10,10,10,9,8,7], '#ffcf5c'); t.ret(C+5, 15, 5, 3, '#eba63c'); t.ret(C+4, 18, 4, 2, '#eba63c')
    s(t, 2, [3,5,5], '#6fd08a'); t.ret(C-4, 3, 3, 1, '#c5f2c9')
    p(t, 2, 7, '#fff6ef', w=7, h=8); p(t, 3, 6, '#fff6ef', w=5); p(t, 3, 15, '#fff6ef', w=4)
    for y in (12, 14): p(t, 5, y, T, w=3)
    olhos(t, 5, 8)
    s(t, 7, [2,3,4,4,4,4,4,3,3,2,2,1], '#4a3358'); t.ret(C-2, 8, 2, 4, '#77588a'); t.ret(C-1, 18, 2, 1, T)
    t.ret(C+2, 9, 2, 5, '#33203f')
    return t
def boto():
    t = nova(); a, A, l = '#ff9dbb', '#e8769b', '#ffd8e3'
    t.mascara(poligono(N, N, [(1,14),(6,12),(7,18),(4,23),(1.5,23),(2.5,18)]), A)               # nadadeira
    corpo = elipse(N, N, 9.6, 9.8, 8.8, 8.2) | poligono(N, N, [(12,10.5),(21,11),(23.2,12.6),(23.2,16.4),(20,18),(10,18.4)])
    t.mascara(corpo, a); t.mascara(corpo & ~elipse(N, N, 9, 7.2, 13.5, 9.2), A)
    baixo = corpo & poligono(N, N, [(9,15),(24,14.6),(24,20),(6,20)]); t.mascara(baixo, l); t.mascara(erode(baixo, 0) & poligono(N, N, [(10,17),(24,16.6),(24,20),(8,20)]), '#f7b3c8')
    for x in range(11, 23): t.p(x, 14, '#c24f7b')
    t.p(10, 13, '#c24f7b'); t.p(9, 12, '#c24f7b')
    olho(t, 11, 8); t.ret(7, 12, 2, 1, '#ff6f97'); t.ret(5, 11, 2, 1, '#ff6f97') if False else None
    t.mascara(poligono(N, N, [(6,16),(12,16),(11,21),(7,22.5)]), A); t.ret(7, 17, 1, 4, '#f59ab8')
    t.ret(4, 4, 3, 1, '#ffffff'); t.ret(3, 5, 1, 3, '#ffffff'); t.ret(10, 2, 2, 1, '#c24f7b')
    return t
def capivara():
    t = nova(); a, A, l = '#c08455', '#9c6540', '#dba679'
    p(t, 5, 4, A, w=3, h=3); p(t, 6, 5, '#6b3a35')
    s(t, 5, [6,8,8,9,9,9,9,9,9,9,9,9,9,9,8,7], a)
    for j in range(8, 20): t.ret(C+7 if j < 18 else C+6, j, 2, 1, A)
    s(t, 13, [6,7,7,7,7,6], '#8a5540'); s(t, 12, [4], '#8a5540'); p(t, 2, 14, T, w=2, h=1); t.ret(C-1, 16, 2, 2, '#5e3440'); p(t, 1, 18, '#5e3440', w=2); t.ret(C-5, 13, 3, 1, '#b07a5e')
    p(t, 4, 9, T, w=2, h=2); t.p(C+4, 9, '#ffffff'); t.p(C-6, 9, '#ffffff'); p(t, 3, 8, '#84523a', w=4); p(t, 7, 11, '#e58f6e', w=2)
    # mexerica na cabeça
    t.mascara(elipse(N, N, C, 2.8, 3.2, 2.9), '#ff9a3d'); t.p(C+2, 4, '#e8762c'); t.ret(C+1, 5, 2, 1, '#e8762c'); t.p(C-2, 2, '#ffd9ae'); t.ret(C, 0, 2, 1, '#4fae6c')
    return t
def preguica():
    t = nova(); a, A, l = '#b48c6a', '#937052', '#d2ae8d'
    s(t, 2, [5,8,9,10,10,11,11,11,11,11,11,11,11,10,10,9,8,6], a)
    for j in range(5, 19): t.ret(C+8, j, 2 if j < 6 or j > 14 else 3, 1, A)
    s(t, 6, [6,8,8,9,9,9,8,8,7,6,4], '#fbe6cc'); t.ret(C+6, 8, 2, 6, '#edcfb0')
    p(t, 3, 9, '#7a5344', w=5, h=2); p(t, 3, 11, '#7a5344', w=6); p(t, 6, 12, '#7a5344', w=3); p(t, 3, 8, '#7a5344', w=3)
    olho(t, C+3, 9, 2); olho(t, C-5, 9, 2)
    s(t, 11, [2,2,1], T); t.p(C-1, 11, '#a5788a')
    p(t, 0, 15, T, w=2); p(t, 2, 14, T); p(t, 6, 14, '#ff9aa6', w=2)
    for x in (-5, -3, 2, 4): t.p(C+x, 4, l)
    t.ret(C-7, 4, 2, 1, l)
    return t
def tucano():
    t = nova(); a, A, l = '#40345e', '#2b2246', '#6a5c90'
    corpo = elipse(N, N, 8.6, 9, 8.2, 8.4) | poligono(N, N, [(.8,10),(15,10),(15.5,18),(14.5,24),(1.5,24),(.6,18)])
    t.mascara(corpo, a); t.mascara(corpo & ~elipse(N, N, 6.6, 11, 7.6, 14), A)
    peito = elipse(N, N, 8, 16.6, 5.4, 4.4); t.mascara(peito, '#fff6ef'); t.mascara(peito & ~elipse(N, N, 6.8, 15.6, 5, 4.2), '#ecd5dc'); t.mascara(peito & (np.mgrid[0:N,0:N][0] > 18), '#e2486a')
    b = poligono(N, N, [(11,4.6),(17,3.6),(21,5.6),(23.6,10),(23.6,16.4),(21.4,16),(20,12.6),(15,12.8),(11,12.8)]); t.mascara(b, '#ff9a3d')
    yy, xx = np.mgrid[0:N, 0:N]
    t.mascara(b & poligono(N, N, [(11,9.5),(20,9.5),(24,17),(11,17)]), '#e8622c'); t.mascara(b & (yy >= 12) & (xx >= 20), T); t.ret(12, 5, 5, 1, '#ffe0b8'); t.ret(11, 5, 1, 8, T)
    t.mascara(elipse(N, N, 7, 8, 3.4, 3.4), '#5cc3e6'); olho(t, 6, 7, 3)
    t.ret(3, 3, 3, 1, l); t.ret(2, 4, 1, 2, l)
    return t
def jacare():
    t = nova(); a, A, l = '#7ecb6b', '#57a957', '#c8f0a8'
    p(t, 4, 2, a, w=5, h=6); p(t, 3, 3, a, w=7, h=4)
    s(t, 6, [9,10,10,10,9,9,10,11,11,11,11,11,10,8], a)
    for j in range(7, 19): t.ret(C+8 if j < 12 else C+9, j, 2, 1, A)
    p(t, 4, 3, '#fff6c9', w=5, h=4); p(t, 5, 3, T, w=2, h=4); t.p(C+5, 3, '#ffffff'); t.p(C-7, 3, '#ffffff')
    p(t, 2, 11, A, w=2); s(t, 16, [10], '#3f8a4c'); p(t, 10, 15, '#3f8a4c')
    for dx in (1, 4, 7): p(t, dx, 17, '#ffffff', w=2); p(t, dx, 18, '#ffffff')
    for x, y in [(-3,8),(2,8),(-7,9),(6,9),(0,9)]: t.p(C+x, y, A)
    t.ret(C-9, 12, 1, 3, l); t.ret(C-8, 11, 2, 1, l); p(t, 6, 13, '#a6e08c', w=2)
    return t
def mico():
    t = nova(); a, A, l = '#ff9a3d', '#e2702a', '#ffcf94'
    s(t, 1, [3,6,8,9,10,11,11,12,12,12,12,12,11,12,11,11,10,9,9,7,6,4], a)
    for j in range(4, 20): t.ret(C+8, j, 2 if j < 6 else 3, 1, A)
    for x, y in [(1,5),(0,8),(0,13),(2,18),(5,21),(9,23),(4,2),(8,0),(14,0),(18,1),(22,5),(23,8),(23,13),(21,18),(18,21),(14,23)]: t.ret(x, y, 1, 2, A if x > 15 else a)
    for x, y in [(2,8),(3,6),(3,14),(4,18),(1,11)]: t.ret(x, y, 1, 2, A) if x == 1 else t.ret(x, y, 1, 3, l)
    for x, y in [(8,3),(11,2),(14,3)]: t.ret(x, y, 1, 3, l)
    s(t, 7, [5,7,7,7,7,7,7,6,6,5,4], '#7a4352'); t.p(C-1, 7, a); t.p(C, 7, a); t.ret(C-1, 8, 2, 1, a); s(t, 12, [3,4,4,4,3], '#b3737a')
    olhos(t, 3, 9); t.ret(C-1, 13, 2, 1, T); p(t, 0, 15, T, w=2); t.p(C-3, 14, T); t.p(C+2, 14, T); p(t, 5, 13, '#d0707e')
    return t
def tatu():
    t = nova(); a, A, l = '#b79fd0', '#9178b0', '#ded0ee'
    casco = elipse(N, N, 12, 12, 11.6, 11.2); casco[19:] = False
    t.mascara(casco, a); t.mascara(casco & ~elipse(N, N, 10.4, 10.5, 11.2, 10.4), A)
    yy, xx = np.mgrid[0:N, 0:N]
    for r in (10.2, 7.6): t.mascara(casco & elipse(N, N, 12, 13.5, r+1.2, r+1.6) & ~elipse(N, N, 12, 13.5, r+.2, r+.6), '#7f679e')
    t.ret(5, 3, 3, 1, l); t.ret(3, 5, 2, 1, l); t.ret(8, 6, 3, 1, l)
    p(t, 4, 6, '#f2b8c6', w=4, h=5); p(t, 5, 7, '#ff8fae', w=2, h=3); p(t, 7, 6, a)                 # orelhas
    s(t, 9, [5,7,7,7,7,7,6,6,5,4,4,3,3,2], '#f7d3cf'); t.ret(C+5, 11, 2, 4, '#e3b0b4'); t.ret(C+3, 16, 2, 3, '#e3b0b4')
    s(t, 9, [4,5], '#e3b0b4'); olhos(t, 3, 12); p(t, 5, 15, '#ff8fae')
    s(t, 20, [3,3,2], '#8a5a70'); t.p(C-2, 20, '#ffffff')
    return t
def lobo():
    t = nova(); a, A, l = '#ef7f45', '#cf5f2c', '#ffb487'
    for k in range(9): p(t, 4+(k//3), k, a, w=6-(k//4)) if False else None
    for y, x0, w in [(0,9,1),(1,8,2),(2,7,4),(3,7,4),(4,6,5),(5,6,5),(6,5,6),(7,5,6)]: p(t, x0, y, a, w=w)
    for y, x0, w in [(2,8,1),(3,8,2),(4,7,3),(5,7,3),(6,7,2)]: p(t, x0, y, '#5a2f45', w=w)
    s(t, 7, [6,9,10,10,10,10,9,9,8,7,6,5,5,4,3], a)
    for j in range(8, 20): t.ret(C+[9,10,10,10,10,9,9,8,7,6,5,5][j-8]-2, j, 2, 1, A)
    p(t, 5, 14, '#fff1dc', w=4); p(t, 4, 15, '#fff1dc', w=4); p(t, 3, 16, '#fff1dc', w=4); p(t, 2, 17, '#fff1dc', w=4); s(t, 18, [5,5,4,3], '#fff1dc')
    s(t, 15, [2,3,3,3,3,2,1], '#5a2f45'); t.ret(C-1, 15, 2, 1, '#8a5a70'); s(t, 18, [2,1], T); t.p(C-1, 18, '#ffffff')
    olhos(t, 4, 11); t.ret(C-5, 8, 4, 1, l)
    return t
BICHOS = [('onca','Onça',onca,'#ffe6b8'),('arara','Arara',arara,'#ffd0d8'),('boto','Boto',boto,'#c9ecf7'),('capivara','Capivara',capivara,'#d6efc4'),('preguica','Preguiça',preguica,'#ffd9ae'),
          ('tucano','Tucano',tucano,'#fff0a8'),('jacare','Jacaré',jacare,'#ffd3e2'),('mico','Mico-leão',mico,'#c6ebdc'),('tatu','Tatu',tatu,'#ffe0d0'),('lobo','Lobo-guará',lobo,'#e4d6f7')]
