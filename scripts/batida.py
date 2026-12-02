# Geradores de "maos de batida" (para desafios de yaku e pontuacao)
from motor import *
def _ok(c,g): return all(c[t]+g.count(t)<=4 for t in set(g))
def _add(c,g):
    for t in g:c[t]+=1
def seq(b,i): return [b+i,b+i+1,b+i+2]
def montar(rng,pick_grupos,pick_par,tentativas=200):
    for _ in range(tentativas):
        c=[0]*34; ok=True
        for g in pick_grupos(rng):
            if not _ok(c,g): ok=False;break
            _add(c,g)
        if not ok: continue
        p=pick_par(rng)
        if c[p]>2: continue
        c[p]+=2
        if shanten(c)==-1: return c
    return None
def r_naipe(rng): return 9*rng.randrange(3)
MODELOS={}
def modelo(nome,dif):
    def d(f): MODELOS[nome]=(dif,f); return f
    return d
@modelo("tanyao",1)
def _(rng): return montar(rng,lambda r:[ (seq(r_naipe(r),r.randint(1,5)) if r.random()<.8 else [r_naipe(r)+r.randint(1,7)]*3) for _ in range(4)],lambda r:r_naipe(r)+r.randint(1,7))
@modelo("yakuhai",1)
def _(rng):
    def g(r):
        l=[[r.choice([31,32,33])]*3]
        for _ in range(3): l.append(seq(r_naipe(r),r.randrange(7)) if r.random()<.75 else [r_naipe(r)+r.randrange(9)]*3)
        return l
    return montar(rng,g,lambda r:r_naipe(r)+r.randrange(9))
@modelo("pinfu",1)
def _(rng): return montar(rng,lambda r:[seq(r_naipe(r),r.randrange(7)) for _ in range(4)],lambda r:r_naipe(r)+r.randrange(9))
@modelo("iipeikou",2)
def _(rng):
    def g(r):
        b=r_naipe(r);i=r.randrange(7); return [seq(b,i),seq(b,i)]+[seq(r_naipe(r),r.randrange(7)) for _ in range(2)]
    return montar(rng,g,lambda r:r_naipe(r)+r.randrange(9))
@modelo("sanshoku",2)
def _(rng):
    def g(r):
        i=r.randrange(7); return [seq(0,i),seq(9,i),seq(18,i), seq(r_naipe(r),r.randrange(7)) if r.random()<.7 else [27+r.randrange(7)]*3]
    return montar(rng,g,lambda r:r.randrange(34))
@modelo("ittsu",2)
def _(rng):
    def g(r):
        b=r_naipe(r); return [seq(b,0),seq(b,3),seq(b,6), seq(r_naipe(r),r.randrange(7)) if r.random()<.6 else [27+r.randrange(7)]*3]
    return montar(rng,g,lambda r:r.randrange(34))
@modelo("honitsu",2)
def _(rng):
    b=r_naipe(rng)
    def g(r):
        l=[[27+r.randrange(7)]*3]
        for _ in range(3): l.append(seq(b,r.randrange(7)) if r.random()<.7 else [b+r.randrange(9)]*3)
        return l
    return montar(rng,g,lambda r:(b+r.randrange(9)) if r.random()<.6 else 27+r.randrange(7))
@modelo("chiitoitsu",2)
def _(rng):
    for _ in range(100):
        ts=rng.sample(range(34),7); c=[0]*34
        for t in ts:c[t]=2
        return c
@modelo("toitoi",3)
def _(rng):
    def g(r): return [[t]*3 for t in r.sample(range(34),4)]
    return montar(rng,g,lambda r:r.randrange(34))
@modelo("chinitsu",3)
def _(rng):
    b=r_naipe(rng)
    return montar(rng,lambda r:[seq(b,r.randrange(7)) if r.random()<.75 else [b+r.randrange(9)]*3 for _ in range(4)],lambda r:b+r.randrange(9))
@modelo("chanta",3)
def _(rng):
    def g(r):
        l=[]
        for _ in range(4):
            x=r.random()
            if x<.5: l.append(seq(r_naipe(r),r.choice([0,6])))
            elif x<.75: l.append([r_naipe(r)+r.choice([0,8])]*3)
            else: l.append([27+r.randrange(7)]*3)
        return l
    return montar(rng,g,lambda r:r.choice([0,8,9,17,18,26]+list(range(27,34))))
@modelo("misto",3)
def _(rng):
    def g(r):
        b=r_naipe(r);i=r.randint(1,4)
        return [seq(b,i),seq(b,i),seq(r_naipe(r),r.randint(1,5)),seq(r_naipe(r),r.randint(1,5))]
    return montar(rng,g,lambda r:r_naipe(r)+r.randint(1,7))

def gerar_batida(rng,dif,tipo):
    nomes=[n for n,(d,_) in MODELOS.items() if d==dif]
    while True:
        nm=rng.choice(nomes); c=MODELOS[nm][1](rng)
        if not c: continue
        ts=[t for t in range(34) if c[t]]
        venc=rng.choice(ts)
        tsumo=rng.random()<.4; riichi=rng.random()<.6
        if not tsumo and not riichi: riichi=True   # garante yaku (mao sempre fechada)
        rodada=rng.choice([27,28]); assento=27+rng.randrange(4)
        usados=list(c)
        def indicador():
            while True:
                t=rng.randrange(34)
                if usados[t]<4: usados[t]+=1; return nome(t)
        dora=indicador(); ura=indicador() if riichi else None
        info={"modelo":nm,"pedraVencedora":nome(venc),"vitoria":"tsumo" if tsumo else "ron",
              "ventoRodada":nome(rodada),"ventoAssento":nome(assento),"oya":assento==27,
              "riichi":riichi,"indicadorDora":dora,"indicadorUra":ura,"honba":rng.choice([0,0,0,1,2]) if tipo=="pontuacao" else 0,
              "resposta":None}
        return c,info
