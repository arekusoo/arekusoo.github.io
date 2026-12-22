"""Ferramentas simples para desenhar pixel art por código (1 unidade = 1 pixel de arte)."""
from PIL import Image
import numpy as np

def cor(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2],16), int(h[2:4],16), int(h[4:6],16), a)

class Tela:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)
    def p(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = cor(c) if isinstance(c, str) else c
    def ret(s, x, y, w, h, c):
        for j in range(y, y+h):
            for i in range(x, x+w): s.p(i, j, c)
    def linha(s, x0, y0, x1, y1, c):
        dx, dy = abs(x1-x0), -abs(y1-y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        e = dx+dy
        while True:
            s.p(x0, y0, c)
            if x0 == x1 and y0 == y1: break
            e2 = 2*e
            if e2 >= dy: e += dy; x0 += sx
            if e2 <= dx: e += dx; y0 += sy
    def mascara(s, m, c, x=0, y=0):
        h, w = m.shape
        for j in range(h):
            for i in range(w):
                if m[j, i]: s.p(x+i, y+j, c)
    def ascii(s, x, y, linhas, pal):
        for j, l in enumerate(linhas):
            for i, ch in enumerate(l):
                if ch in pal and pal[ch]: s.p(x+i, y+j, pal[ch])
    def colar(s, o, x, y):
        for j in range(o.h):
            for i in range(o.w):
                if o.a[j, i, 3]: s.p(x+i, y+j, tuple(int(v) for v in o.a[j, i]))
    def recorta(s, m):
        """apaga tudo fora da máscara"""
        s.a[~m] = 0
        return s
    def alfa(s): return s.a[:, :, 3] > 0
    def copia(s):
        t = Tela(s.w, s.h); t.a = s.a.copy(); return t
    def espelho(s):
        t = Tela(s.w, s.h); t.a = s.a[:, ::-1].copy(); return t
    def giro180(s):
        t = Tela(s.w, s.h); t.a = s.a[::-1, ::-1].copy(); return t
    def img(s): return Image.fromarray(s.a, 'RGBA')
    def contorno(s, c, diag=False):
        """contorno de 1px por fora do que já está desenhado"""
        m = s.alfa(); n = np.zeros_like(m)
        n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
        if diag:
            n[1:,1:] |= m[:-1,:-1]; n[:-1,:-1] |= m[1:,1:]; n[1:,:-1] |= m[:-1,1:]; n[:-1,1:] |= m[1:,:-1]
        s.mascara(n & ~m, c)

def elipse(w, h, cx, cy, rx, ry):
    y, x = np.mgrid[0:h, 0:w]
    return ((x+.5-cx)/rx)**2 + ((y+.5-cy)/ry)**2 <= 1

def poligono(w, h, pts):
    """preenche pelo centro do pixel"""
    m = np.zeros((h, w), bool); n = len(pts)
    for j in range(h):
        yy = j+.5
        xs = []
        for k in range(n):
            (x0, y0), (x1, y1) = pts[k], pts[(k+1) % n]
            if (y0 <= yy < y1) or (y1 <= yy < y0): xs.append(x0+(yy-y0)*(x1-x0)/(y1-y0))
        xs.sort()
        for a, b in zip(xs[::2], xs[1::2]):
            for i in range(w):
                if a <= i+.5 < b: m[j, i] = True
    return m

def erode(m, n=1, diag=False):
    for _ in range(n):
        k = np.pad(m, 1)
        r = k[1:-1,1:-1] & k[:-2,1:-1] & k[2:,1:-1] & k[1:-1,:-2] & k[1:-1,2:]
        if diag: r &= k[:-2,:-2] & k[2:,2:] & k[:-2,2:] & k[2:,:-2]
        m = r
    return m

def dilata(m, n=1, diag=False): return ~erode(~np.pad(m, n), n, diag)[n:-n, n:-n] if n else m

def simetrico(m): return m | m[:, ::-1]

# ---------- naipes em qualquer tamanho ----------
def coracao(w, h):
    r = w*.27; cy = h*.29; ry = h*.29
    m = elipse(w, h, r, cy, r, ry) | elipse(w, h, w-r, cy, r, ry)
    m |= poligono(w, h, [(w*.03, h*.40), (w*.5, h*.13), (w*.97, h*.40), (w*.875, h*.60), (w*.70, h*.80), (w*.5+1, h), (w*.5-1, h), (w*.30, h*.80), (w*.125, h*.60)])
    return simetrico(m)
def ouros(w, h):
    c = .03
    return simetrico(poligono(w, h, [(w/2-.6, 0), (w/2+.6, 0), (w*(.75-c)+.8, h*(.25)), (w, h/2-.8), (w, h/2+.8), (w*(.75-c)+.8, h*.75), (w/2+.6, h), (w/2-.6, h), (w*(.25+c)-.8, h*.75), (0, h/2+.8), (0, h/2-.8), (w*(.25+c)-.8, h*.25)]))
def espadas(w, h):
    hh = h*.86
    r = w*.265; cy = hh*.70; ry = hh*.27
    m = elipse(w, h, r, cy, r, ry) | elipse(w, h, w-r, cy, r, ry)
    m |= poligono(w, h, [(w*.5-1, 0), (w*.5+1, 0), (w*.80, hh*.32), (w*.965, hh*.62), (w*.5, hh*.88), (w*.035, hh*.62), (w*.20, hh*.32)])
    m |= poligono(w, h, [(w*.5-w*.05, h*.6), (w*.5+w*.05, h*.6), (w*.5+w*.07, h*.86), (w*.5+w*.20, h), (w*.5-w*.20, h), (w*.5-w*.07, h*.86)])
    return simetrico(m)
def paus(w, h):
    r = w*.25; ry = h*.25
    m = elipse(w, h, w/2, ry, r, ry) | elipse(w, h, r, h*.60, r, ry) | elipse(w, h, w-r, h*.60, r, ry)
    m |= poligono(w, h, [(w*.38, h*.38), (w*.62, h*.38), (w*.60, h*.68), (w*.40, h*.68)])
    m |= poligono(w, h, [(w*.5-w*.05, h*.5), (w*.5+w*.05, h*.5), (w*.5+w*.07, h*.84), (w*.5+w*.20, h), (w*.5-w*.20, h), (w*.5-w*.07, h*.84)])
    return simetrico(m)
FORMA = {'c': coracao, 'o': ouros, 'e': espadas, 'p': paus}

def ampliar(img, n): return img.resize((img.width*n, img.height*n), Image.NEAREST)
def folha(imgs, cols, esp=4, fundo='#2f8f6b'):
    w, h = max(i.width for i in imgs), max(i.height for i in imgs)
    rows = (len(imgs)+cols-1)//cols
    s = Image.new('RGBA', (cols*(w+esp)+esp, rows*(h+esp)+esp), cor(fundo))
    for k, i in enumerate(imgs): s.alpha_composite(i, (esp+(k % cols)*(w+esp), esp+(k//cols)*(h+esp)))
    return s
