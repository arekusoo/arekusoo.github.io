"""Os três robôs que completam a mesa quando não tem ninguém (24x24, no traço dos bichos)."""
from bichos import *
m, M, ml = '#e6dcef', '#a18db8', '#ffffff'      # metal: claro, sombra e brilho

def orelhas(t, y, h=5):  # porcas dos dois lados
    t.ret(C-11, y, 2, h, m); t.ret(C-11, y+h//2, 2, 1, M); t.ret(C-11, y+h-1, 2, 1, M)
    t.ret(C+9, y, 2, h, M); t.ret(C+9, y+h//2, 2, 1, '#7d6a96')

def mola():
    t = nova(); a, A, l = '#ff8fb0', '#e0628c', '#ffd3e0'
    t.ret(10, 0, 4, 2, '#ffc94f'); t.ret(13, 0, 1, 2, '#eb9a35'); t.p(10, 0, '#fff0b8')                 # bolinha na ponta da mola
    t.ret(9, 2, 5, 1, m); t.ret(10, 3, 5, 1, M); t.ret(9, 4, 5, 1, m); t.p(9, 2, ml)
    orelhas(t, 10)
    s(t, 5, [7,8,9,9,9,9,9,9,9,9,9,9,9,8,7], a)
    for j in range(6, 19): t.ret(C+7 if j < 18 else C+6, j, 2, 1, A)
    t.ret(C-7, 6, 4, 1, l); t.ret(C-8, 7, 1, 3, l)
    s(t, 8, [5,6,6,6,6,5], T); p(t, 2, 9, '#8ff0ff', w=3, h=4); t.ret(C-5, 9, 1, 2, '#ffffff'); t.ret(C+2, 9, 1, 2, '#ffffff')   # visor
    s(t, 15, [4,4,4], '#fff1dc'); t.ret(C-2, 15, 1, 3, '#7a3a5a'); t.ret(C+1, 15, 1, 3, '#7a3a5a')       # grade da boca
    s(t, 20, [4], M); s(t, 21, [7,8,8], A); s(t, 21, [6,6,6], a)
    return t

def pilha():
    t = nova(); a, A, l = '#4aa3ee', '#2c74c6', '#b9e3ff'
    t.ret(9, 0, 6, 2, m); t.ret(13, 0, 2, 2, M); t.ret(9, 0, 2, 1, ml)                                  # polo da pilha
    orelhas(t, 10)
    s(t, 2, [7,8,9,9], '#ffc94f'); s(t, 6, [9], '#eb9a35'); t.ret(C+6, 2, 1, 2, '#eb9a35'); t.ret(C+7, 3, 2, 3, '#eb9a35'); t.ret(C-7, 3, 1, 2, '#ffeaa6')
    s(t, 7, [9]*11 + [8,7], a)
    for j in range(7, 20): t.ret(C+7 if j < 18 else C+6 if j < 19 else C+5, j, 2, 1, A)
    t.ret(C-8, 8, 1, 4, l)
    for dx in (-6, 2):                                                                                 # olhos de lâmpada
        t.ret(C+dx, 9, 4, 5, T); 
        for x, y in [(0,9),(3,9),(0,13),(3,13)]: t.p(C+dx+x, y, a)
        t.ret(C+dx+1, 10, 2, 3, '#c9fff0'); t.p(C+dx+1, 10, '#ffffff')
    s(t, 16, [2], T); p(t, 2, 15, T); p(t, 5, 15, '#ff9aa6', w=2)
    s(t, 20, [4], M); s(t, 21, [7,8,8], A); s(t, 21, [6,6,6], a)
    for y, x, w in [(2,12,2),(3,11,2),(4,10,4),(5,11,2),(6,10,2)]: t.ret(x, y, w, 1, T)                  # raio
    return t

def lata():
    t = nova(); a, A, l = '#ffc94f', '#eb9a35', '#ffeaa6'
    for x, y in [(6,3),(7,4)]: t.ret(x-1, y, 2, 1, M); t.ret(23-x, y, 2, 1, M)                          # antenas
    for x in (3, 17): t.ret(x, 0, 4, 3, '#ff6f7d'); t.p(x, 0, '#ffd0d0'); t.p(x+1, 0, '#ffd0d0'); t.ret(x+3, 1, 1, 2, '#d8465e'); t.ret(x+1, 2, 3, 1, '#d8465e')
    orelhas(t, 11)
    s(t, 5, [8,9,9], m); t.ret(C+5, 5, 3, 1, M); t.ret(C+6, 6, 3, 2, M); t.ret(C-7, 5, 4, 1, ml)
    s(t, 8, [9]*9, a)
    for j in range(8, 17): t.ret(C+7, j, 2, 1, A)
    s(t, 9, [9], A); t.ret(C-8, 10, 1, 5, l)
    s(t, 17, [9,9,8], m); t.ret(C+6, 17, 3, 2, M); t.ret(C+5, 19, 3, 1, M)
    olhos(t, 3, 11); s(t, 16, [2], T); p(t, 2, 15, T); p(t, 5, 15, '#ff8f7a', w=2)
    s(t, 20, [4], M); s(t, 21, [7,8,8], A); s(t, 21, [6,6,6], a)
    return t
ROBOS = [('mola','Mola',mola,'#5b4a7d'),('pilha','Pilha',pilha,'#5b4a7d'),('lata','Lata',lata,'#5b4a7d')]
