"""Cartas 52x74: moldura, fundo em faixas, naipe duplo e índices, seguindo a imagem de referência."""
from px import *
from glifos import *
W, H = 52, 74
# baralho em duas famílias: copas e ouros em tons de vermelho, paus e espadas em tons de preto
VERMELHO = dict(claro='#f07c9f', claroS='#e2698f', brilho='#ffc4d4', escuro='#d22754', escuroS='#b91a46', idx='#c4204c', f1='#ffdfdd', f2='#ffedec', f3='#fff6ef', fio='#e8a29a', lado='#f3d3dc', canto='#ffd9d9', halo='#ffbfcd', haloS='#f9a9bb', haloB='#fff0f2')
PRETO    = dict(claro='#a19aa7', claroS='#8b8492', brilho='#d8d3da', escuro='#302935', escuroS='#1f1a24', idx='#2b2530', f1='#e6e1e4', f2='#f1edec', f3='#fbf7f2', fio='#b9b1bb', lado='#dfd9de', canto='#e2dce0', halo='#cfc9d1', haloS='#bcb5bf', haloB='#f4f1f4')
NAIPES = {'c': VERMELHO, 'o': VERMELHO, 'e': PRETO, 'p': PRETO}
RAMPA = {'v': ['#4f0a22','#861039','#b91a46','#d22754','#e6537c','#f28aa8','#ffb9ca','#ffdedf','#fff8f3'],
         'p': ['#1a161e','#302935','#4b4451','#6a636f','#8d8692','#b0a9b4','#d0cbd3','#e9e5e8','#fffdfb']}
def monocromo(t, familia, niveis=None):
    """troca cada cor pelo tom de mesma claridade dentro da família"""
    lum = lambda c: .3*c[0]+.59*c[1]+.11*c[2]
    r = [cor(h) for h in RAMPA[familia]]
    cortes = niveis or [44, 72, 100, 128, 156, 184, 210, 236]
    for y in range(t.h):
        for x in range(t.w):
            c = t.a[y, x]
            if c[3]:
                l = lum([int(v) for v in c[:3]]); t.a[y, x] = r[sum(l >= k for k in cortes)]
    return t
VAL = ['A','2','3','4','5','6','7','8','9','10','J','Q','K']
F = fonte_jersey('0123456789')

def moldura_mask(w=W, h=H, r=3):
    m = np.ones((h, w), bool)
    cortes = {3: [3, 1, 1], 2: [2, 1], 4: [4, 2, 1, 1]}[r]
    for j, n in enumerate(cortes):
        m[j, :n] = m[j, w-n:] = m[h-1-j, :n] = m[h-1-j, w-n:] = False
    return m

def fundo(n):
    """papel com faixas diagonais em degraus: rosa à esquerda, creme à direita"""
    c = NAIPES[n]; t = Tela(W, H); m = moldura_mask()
    for y in range(H):
        a = 17 - (y//7) if y < 40 else 12 + (y-40)//9     # 1ª divisa
        b = 28 - (y//6) if y < 30 else 23 + (y-30)//5     # 2ª divisa
        for x in range(W):
            if m[y, x]: t.p(x, y, c['f1'] if x < a else c['f2'] if x < b else c['f3'])
    # espessura da carta: fio à esquerda e embaixo, como na referência
    dentro = erode(m)
    for y in range(H):
        for x in range(W):
            if m[y, x] and not dentro[y, x]:
                t.p(x, y, c['fio'] if (x < 3 and y > 2) or y > H-4 else c['lado'])
    # brilhos
    for y in range(52, 64): t.p(4 if y > 57 else 5, y, '#fbffec')
    t.ret(W-10, 3, 5, 1, c['canto']); t.ret(W-6, 4, 2, 1, c['canto']); t.ret(W-5, 5, 1, 5, c['canto'])
    return t

def indices(t, n, v):
    c = NAIPES[n]['idx']; g = G[v]
    k = Tela(W, H)
    x = 4 if v != '10' else 3
    k.ascii(x, 5, g, {'#': c})
    s = NAIPE7[n]; k.ascii(4, 15, s, {'#': NAIPES[n]['escuro']})
    t.colar(k, 0, 0); t.colar(k.giro180(), 0, 0)

def naipe_grande(n, w=38, h=38, halo=False):
    """naipe duplo com sombra diagonal e traços de brilho"""
    c = dict(NAIPES[n]); t = Tela(w, h); m = FORMA[n](w, h)
    if halo: c.update(claro=c['halo'], claroS=c['haloS'], brilho=c['haloB'])
    t.mascara(m, c['claro'])
    luz = elipse(w, h, w*.36, h*.28, w*.62, h*.60)
    t.mascara(m & ~luz, c['claroS'])
    # brilho: arco no alto à esquerda, 2px para dentro da borda
    e1, e2 = erode(m, 2, True), erode(m, 3, True)
    arco = e1 & ~e2
    yy, xx = np.mgrid[0:h, 0:w]
    if n in 'c': z = (xx < w*.30) & (yy < h*.52) & (yy > h*.05)
    elif n == 'o': z = (xx < w*.42) & (yy < h*.44) & (yy > h*.14)
    elif n == 'e': z = (xx < w*.34) & (yy > h*.24) & (yy < h*.62)
    else: z = ((xx < w*.42) & (yy < h*.24)) | ((xx < w*.20) & (yy > h*.44) & (yy < h*.66))
    t.mascara(arco & z, c['brilho'])
    if n in 'co':
        z2 = (xx > w*.60) & (xx < w*.76) & (yy > h*.60)
        t.mascara(arco & z2, c['brilho'])
    return t, m

def carta(n, v):
    t = fundo(n)
    g, m = naipe_grande(n)
    dy = {'c': 19, 'o': 18, 'e': 17, 'p': 17}[n]
    t.colar(g, 7, dy)
    c = NAIPES[n]
    iw = ih = 24
    im = FORMA[n](iw, ih); it = Tela(iw, ih); it.mascara(im, c['escuro'])
    it.mascara(im & ~elipse(iw, ih, iw*.36, ih*.28, iw*.62, ih*.62), c['escuroS'])
    ox, oy = 14, dy + {'c': 5, 'o': 7, 'e': 7, 'p': 6}[n]
    t.colar(it, ox, oy)
    if v not in 'AJQK':
        d = texto_jersey(v, F); h, w = d.shape
        x = 26 - w//2; y = oy + {'c': 6, 'o': 7, 'e': 7, 'p': 8}[n]
        t.mascara(d, '#fff6ef', x, y)
    indices(t, n, v)
    return t
