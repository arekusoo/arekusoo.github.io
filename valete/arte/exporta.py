"""Gera os PNGs usados pelo jogo em ../img"""
import os
from figuras import *
from verso import verso, icone_chapeu
from logo import logo
from bichos import BICHOS
from robos import ROBOS
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img'); os.makedirs(SAIDA, exist_ok=True)
MW, MH = 15, 21
def mini_base(papel, fio, lado):
    t = Tela(MW, MH); m = np.ones((MH, MW), bool)
    for a, b in [(0,0),(0,1),(1,0)]:
        for y, x in [(a, b), (a, MW-1-b), (MH-1-a, b), (MH-1-a, MW-1-b)]: m[y, x] = False
    t.mascara(m, papel); d = erode(m)
    for y in range(MH):
        for x in range(MW):
            if m[y, x] and not d[y, x]: t.p(x, y, fio if x < 2 or y > MH-3 else lado)
    return t, d
def mini(n, v):
    c = NAIPES[n]; t, d = mini_base('#fff9f3', c['fio'], c['lado'])
    for y in range(MH):
        for x in range(MW):
            if d[y, x] and x < 8-(y//6): t.p(x, y, c['f1'] if x < 5-(y//8) else c['f2'])
    t.ascii(2 if v != '10' else 2, 3, P[v], {'#': c['idx']}); t.ascii(2, 12, NAIPE5[n], {'#': c['escuro']})
    big = FORMA[n](7, 7)
    return t
def mini_verso():
    t, d = mini_base('#fff6ef', '#e8a29a', '#f3d3dc')
    t.ret(2, 2, MW-4, MH-4, '#d22754'); t.ret(3, 3, MW-6, MH-6, '#ee7a9d')
    for y in range(3, MH-3):
        for x in range(3, MW-3):
            if (x+y) % 4 == 0 or (x-y) % 4 == 0: t.p(x, y, '#ffb9cd')
            elif x+y//3 > 13: t.p(x, y, '#e2698f')
    t.ascii(5, 8, NAIPE5['c'], {'#': '#d22754'})
    return t
UW, UH = 11, 15
def micro(v, n):
    """carta minúscula ao lado de cada jogador: só o valor"""
    c = NAIPES[n]; t = Tela(UW, UH); m = np.ones((UH, UW), bool)
    for y, x in [(0,0),(0,UW-1),(UH-1,0),(UH-1,UW-1)]: m[y, x] = False
    t.mascara(m, '#fff9f3'); d = erode(m)
    for y in range(UH):
        for x in range(UW):
            if m[y, x] and not d[y, x]: t.p(x, y, c['fio'] if x == 0 or y == UH-1 else c['lado'])
    if v is None:
        t.ret(1, 1, UW-2, UH-2, '#fff6ef'); t.ret(2, 2, UW-4, UH-4, '#d22754')
        for y in range(3, UH-3):
            for x in range(3, UW-3): t.p(x, y, '#ffb9cd' if (x+y) % 3 == 0 else '#ee7a9d')
    else: t.ascii(3 if v != '10' else 2, 4, P[v], {'#': c['idx']})
    return t
def rotaciona(t, graus):
    """gira mantendo a grade de pixels (amplia, gira e escolhe a cor dominante de cada bloco)"""
    from collections import Counter
    k = 8; im = t.img().resize((t.w*k, t.h*k), 0).rotate(graus, Image.NEAREST, expand=True)
    w, h = im.width//k, im.height//k; a = np.asarray(im)[:h*k, :w*k]; o = Tela(w, h)
    for y in range(h):
        for x in range(w):
            b = a[y*k+1:(y+1)*k-1, x*k+1:(x+1)*k-1].reshape(-1, 4); c, n = Counter(map(tuple, b.tolist())).most_common(1)[0]
            if c[3] > 128 and (b[:, 3] > 128).mean() > .5: o.p(x, y, tuple(int(v) for v in c))
    ys, xs = np.where(o.alfa()); r = Tela(xs.max()-xs.min()+1, ys.max()-ys.min()+1); r.a = o.a[ys.min():ys.max()+1, xs.min():xs.max()+1].copy()
    return r
def leque(n, v, g):
    t = rotaciona(carta_figura(n, v), g)
    if (n, v) == ('c', 'J'):  # refaz a piscada, que é fina demais para girar
        for x in range(32, 38):
            for y in range(35, 39): t.p(x, y, '#fff8f3')
        for x, y in [(33,37),(34,36),(35,36),(36,37)]: t.p(x, y, '#4f0a22')
    return t
def grade(telas, cols, w, h, pad=1):
    rows = (len(telas)+cols-1)//cols; s = Tela(cols*(w+2*pad), rows*(h+2*pad))
    for k, t in enumerate(telas): s.colar(t, (k % cols)*(w+2*pad)+pad, (k//cols)*(h+2*pad)+pad)
    return s
ICONES = {
 'robo':       [".....##.....",".....##.....","..########..",".##########.","##..####..##","##..####..##","############","############",".##......##.",".##########.","..########..","............"],
 'engrenagem': ["....####....",".##.####.##.",".##########.","..########..","####....####","###......###","###......###","####....####","..########..",".##########.",".##.####.##.","....####...."],
 'som':        ["......#.....",".....##...#.","....###....#","######..#..#","######...#.#","######...#.#","######...#.#","######...#.#","######..#..#","....###....#",".....##...#.","......#....."],
 'mudo':       ["......#.....",".....##.....","....###.....","######......","######.#...#","######..#.#.","######...#..","######..#.#.","######.#...#","....###.....",".....##.....","......#....."],
 'nota':       ["....########","....########","....#......#","....#......#","....#......#","....#......#","....#......#",".####...####","#####..#####","#####..#####",".###....###.","............"],
 'sair':       ["#######.....","#.....#.....","#.....#..#..","#.....#..##.","#...........","#...#######.","#...########","#...#######.","#........##.","#.....#..#..","#.....#.....","#######....."],
 'coroa':      ["............",".....##.....",".....##.....","##..####..##","##.######.##","############","############","############",".##########.","............",".##########.","............"],
 'certo':      ["............","..........##",".........###","........###.",".......###..","##....###...","###..###....",".######.....","..####......","...##.......","............","............"],
 'mao':        ["....##.##...",".##.##.##...",".##.##.##.##",".##.##.##.##",".##.##.##.##",".###########",".###########","############","############",".##########.","..########..","...######..."],
 'seta':       ["....####....","....####....","....####....","....####....","....####....","############",".##########.","..########..","...######...","....####....",".....##.....","............"],
 'link':       ["......####..",".....##..##.","....##....##","....#..#...#","..##..##..##",".##..##..##.","##..##..##..","#...#..#....","##....##....",".##..##.....","..####......","............"],
 'fechar':     ["##........##","###......###",".###....###.","..###..###..","...######...","....####....","....####....","...######...","..###..###..",".###....###.","###......###","##........##"],
 'ajuda':      ["...######...","..########..",".###....###.",".##......##.",".......####.","......####..",".....###....",".....##.....","............",".....##.....",".....##.....","............"],
 'relogio':    ["...######...","..##....##..",".##..##..##.","##...##...##","#....##....#","#....##....#","#....####..#","#.....###..#","##........##",".##......##.","..##....##..","...######..."],
 'olho':       ["............","...######...",".##......##.","##..####..##","#..##..##..#","#..#....#..#","#..##..##..#","##..####..##",".##......##.","...######...","............","............"],
}
def main():
    telas = [carta(n, v) if v not in 'JQK' else carta_figura(n, v) for n in 'coep' for v in VAL]
    grade(telas, 13, W, H).img().save(f'{SAIDA}/cartas.png')
    verso().img().save(f'{SAIDA}/verso.png')
    grade([mini(n, v) for n in 'coep' for v in VAL], 13, MW, MH).img().save(f'{SAIDA}/minis.png')
    mini_verso().img().save(f'{SAIDA}/mini-verso.png')
    grade([micro(v, n) for n in 'ce' for v in VAL], 13, UW, UH).img().save(f'{SAIDA}/micros.png')
    micro(None, 'c').img().save(f'{SAIDA}/micro-verso.png')
    for i, (n, v, g) in enumerate([('e','J',17), ('o','J',5), ('c','J',-7)]): leque(n, v, g).img().save(f'{SAIDA}/leque{i+1}.png')
    grade([f() for _, _, f, _ in BICHOS], 10, 24, 24).img().save(f'{SAIDA}/bichos.png')
    grade([f() for _, _, f, _ in ROBOS], 3, 24, 24).img().save(f'{SAIDA}/robos.png')
    logo().img().save(f'{SAIDA}/logo.png')
    f = Tela(56, 9)      # naipes que passam na faixa do "quero parar"
    for i, n in enumerate('cepo'): f.ascii(4+i*14, 0 if n == 'p' else 1, NAIPE7[n], {'#': '#a81843'})
    f.img().save(f'{SAIDA}/naipes.png')
    c = icone_chapeu(); o = Tela(48, 48); o.ret(0, 0, 48, 48, '#2f8f6b'); o.colar(c, 24-c.w//2, 24-c.h//2); o.img().resize((192, 192), 0).save(f'{SAIDA}/icone-app.png')
    m = Tela(64, 64); m.ret(0, 0, 64, 64, '#2f8f6b'); m.colar(c, 32-c.w//2, 32-c.h//2); m.img().resize((512, 512), 0).save(f'{SAIDA}/icone-app-512.png')
    for f in sorted(os.listdir(SAIDA)): print(f, Image.open(f'{SAIDA}/{f}').size, os.path.getsize(f'{SAIDA}/{f}'))
if __name__ == '__main__': main()
