"""Logotipo VALETE: serifa de carta de baralho, com volume de bala"""
from px import *
A_ = 34
def L(w, polis):
    m = np.zeros((A_, w), bool)
    for p in polis:
        if len(p) == 4 and not isinstance(p[0], tuple): x, y, a, b = p; m[y:y+b, x:x+a] = True
        else: m |= poligono(w, A_, p)
    return m
bico_d = lambda w, y: [(w, y), (w, y+10), (w-2, y+10), (w-3, y+6.5), (w-6, y+4), (w-10, y+3), (w-10, y)]
bico_e = lambda y: [(0, y), (0, y+10), (2, y+10), (3, y+6.5), (6, y+4), (10, y+3), (10, y)]
base_d = lambda w: [(w, A_), (w, A_-11), (w-2, A_-11), (w-3, A_-7), (w-6, A_-4.5), (w-10, A_-3), (w-10, A_)]
LETRAS = {
 'V': L(26, [(0,0,13,3), (17,0,9,3), [(2,2.5),(10.5,2.5),(16.6,25),(14.2,34),(11.8,34)], [(20,2.5),(23.2,2.5),(14.6,34),(12.2,34),(12.6,30)]]),
 'A': L(26, [(0,31,9,3), (13,31,13,3), [(11.4,0),(14.2,0),(24,31.5),(15.5,31.5)], [(11.4,0),(13.8,0),(6,31.5),(2.8,31.5)], (7,20,11,3)]),
 'L': L(21, [(0,0,14,3), (3,0,8,34), (0,31,21,3), base_d(21)]),
 'E': L(21, [(0,0,21,3), (3,0,8,34), (0,31,21,3), base_d(21), bico_d(20,0), (10,15,6,3), (14,11,2,11)]),
 'T': L(24, [(0,0,24,3), (8,0,8,34), (4,31,16,3), bico_e(0), bico_d(24,0)]),
}
def logo():
    palavra, x, pos = 'VALETE', 0, []
    kern = {'VA': -6, 'AL': -1, 'LE': 0, 'ET': 0, 'TE': 0}
    for i, ch in enumerate(palavra):
        if i: x += kern[palavra[i-1:i+1]] + 2
        pos.append(x); x += LETRAS[ch].shape[1]
    w = x; B = 6; m = np.zeros((A_+16, w+12), bool)
    for ch, px_ in zip(palavra, pos): m[4:4+A_, B+px_:B+px_+LETRAS[ch].shape[1]] |= LETRAS[ch]
    h, W = m.shape; t = Tela(W, h)
    borda = dilata(m, 2, True); borda = borda & ~(dilata(m, 2, True) & ~dilata(dilata(m, 1), 1))
    vol = borda.copy()
    for k in range(1, 6): vol[k:] |= borda[:-k]
    t.mascara(vol, '#8f1239'); 
    v2 = borda.copy()
    for k in range(1, 4): v2[k:] |= borda[:-k]
    t.mascara(v2, '#b01743'); t.mascara(borda, '#d22754')
    yy, xx = np.mgrid[0:h, 0:W]
    t.mascara(m, '#fff6ef')
    faixa = yy + (xx % 37)//9
    t.mascara(m & (faixa > 21), '#ffe3e0'); t.mascara(m & (faixa > 28), '#ffc9d6'); t.mascara(m & (yy >= 4+A_-2), '#f7a6bf')
    cima = m & ~np.roll(m, 1, 0); t.mascara(cima, '#ffffff')
    return t
