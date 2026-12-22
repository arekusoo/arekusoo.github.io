"""Verso da carta e logotipo"""
from figuras import *
def icone_chapeu(ch=('#d22754','#b01743','#ff9db8'), fita=('#ffd3d8','#f2a4b6'), pena=('#f07c9f','#fff0f2','#d22754'), metal=('#fff6ef','#f2a4b6','#ffffff')):
    t = Tela(W, H); chapeu(t, *ch, fita, *pena, metal)
    ys, xs = np.where(t.alfa()); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    o = Tela(x1-x0+3, y1-y0+3); o.a[1:-1, 1:-1] = t.a[y0:y1+1, x0:x1+1]
    return o
def verso():
    t = Tela(W, H); m = moldura_mask(); t.mascara(m, '#fff6ef')
    dentro = erode(m)
    for y in range(H):
        for x in range(W):
            if m[y, x] and not dentro[y, x]: t.p(x, y, '#e8a29a' if (x < 3 and y > 2) or y > H-4 else '#f3d3dc')
    campo = np.zeros((H, W), bool); campo[4:H-4, 4:W-4] = True
    for (a, b) in [(4,4),(4,W-5),(H-5,4),(H-5,W-5)]: campo[a, b] = False
    t.mascara(campo, '#d22754')
    miolo = erode(campo)
    yy, xx = np.mgrid[0:H, 0:W]
    t.mascara(miolo, '#ee7a9d')
    faixa = (xx + (yy//4)) ; t.mascara(miolo & (faixa < 24), '#f48dac'); t.mascara(miolo & (faixa > 46), '#e2698f')
    # treliça
    P = 10
    u, w_ = (xx-26+0) , (yy-37)
    treli = ((np.abs((u+w_) % P) == 0) | (np.abs((u-w_-1) % P) == 0))
    t.mascara(miolo & treli, '#ffb9cd')
    for cy in range(37-30, 37+31, P):
        for cx in range(26-20, 26+21, P):
            for (dx, dy) in [(0,0),(P//2,P//2)]:
                x, y = cx+dx-1, cy+dy+4
                pts = [(-1,-1),(1,-1),(-1,0),(0,0),(1,0),(0,1)] if (cx//P+cy//P) % 2 == 0 or True else []
                if all(0 <= x+a < W and 0 <= y+b < H and miolo[y+b, x+a] for a, b in pts):
                    for a, b in pts: t.p(x+a+0, y+b, '#c9305c' if dx == 0 else '#fff0e6')
    # medalhão central: a boina do Valete
    R = 19.6
    med = elipse(W, H, 26, 37, R, R) & miolo
    t.mascara(med, '#d22754'); t.mascara(elipse(W, H, 26, 37, R-1.2, R-1.2), '#fff6ef'); t.mascara(elipse(W, H, 26, 37, R-1.2, R-1.2) & (faixa > 42), '#ffe6e3')
    t.mascara(elipse(W, H, 26, 37, R-1.2, R-1.2) & ~elipse(W, H, 26, 37, R-2.3, R-2.3), '#f6a3bb')
    c = icone_chapeu(); o = Tela(c.w+2, c.h+2); o.colar(c, 1, 1); o.contorno('#fff6ef', True)
    t.colar(o, 26-o.w//2+1, 37-o.h//2-1)
    for y in range(9, 20): t.p(8 if y < 15 else 7, y, '#ffe0e8')
    return t
