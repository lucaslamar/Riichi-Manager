# Motor de shanten / esperas / ukeire (34 tipos: 0-8 m, 9-17 p, 18-26 s, 27-33 z)
from functools import lru_cache
def nome(t): return f"{t%9+1}{'mpsz'[t//9]}"
def compacto(c):
    out=""
    for s,b in (('m',0),('p',9),('s',18),('z',27)):
        n=9 if s!='z' else 7
        d="".join(str(i+1)*c[b+i] for i in range(n))
        if d: out+=d+s
    return out
def parse(s):
    c=[0]*34;n=[]
    for ch in s:
        if ch.isdigit(): n.append(int(ch))
        else:
            b={'m':0,'p':9,'s':18,'z':27}[ch]
            for d in n: c[b+d-1]+=1
            n=[]
    return c

@lru_cache(None)
def opc_naipe(v, honra=False):
    """conjunto de (grupos, taatsu, par) nao dominados para um naipe"""
    v=list(v); res=set()
    def rec(i,m,t,p):
        while i<len(v) and v[i]==0: i+=1
        if i==len(v): res.add((m,t,p)); return
        if v[i]>=3:
            v[i]-=3; rec(i,m+1,t,p); v[i]+=3
        if not honra and i+2<len(v) and v[i+1] and v[i+2]:
            v[i]-=1;v[i+1]-=1;v[i+2]-=1; rec(i,m+1,t,p); v[i]+=1;v[i+1]+=1;v[i+2]+=1
        if v[i]>=2:
            v[i]-=2
            if not p: rec(i,m,t,1)
            rec(i,m,t+1,p); v[i]+=2
        if not honra and i+1<len(v) and v[i+1]:
            v[i]-=1;v[i+1]-=1; rec(i,m,t+1,p); v[i]+=1;v[i+1]+=1
        if not honra and i+2<len(v) and v[i+2]:
            v[i]-=1;v[i+2]-=1; rec(i,m,t+1,p); v[i]+=1;v[i+2]+=1
        v[i]-=1; rec(i+1,m,t,p); v[i]+=1
    rec(0,0,0,0)
    # poda dominados
    lst=sorted(res,reverse=True); keep=[]
    for a in lst:
        if not any(b[0]>=a[0] and b[1]>=a[1] and b[2]>=a[2] for b in keep): keep.append(a)
    return tuple(keep)

def sh_normal(c, abertos=0):
    partes=[opc_naipe(tuple(c[0:9])),opc_naipe(tuple(c[9:18])),opc_naipe(tuple(c[18:27])),opc_naipe(tuple(c[27:34]),True)]
    melhor=8
    comb={(abertos,0,0)}
    for op in partes:
        novo=set()
        for (m,t,p) in comb:
            for (m2,t2,p2) in op:
                if p and p2:
                    # segundo par vira taatsu
                    novo.add((m+m2,t+t2+1,1))
                else: novo.add((m+m2,t+t2,p|p2))
        comb=novo
    for (m,t,p) in comb:
        t=min(t,4-m); melhor=min(melhor,8-2*m-t-p)
    return melhor
def sh_chiitoi(c):
    pares=sum(1 for x in c if x>=2); tipos=sum(1 for x in c if x>=1)
    return 6-pares+max(0,7-tipos)
def sh_kokushi(c):
    y=[0,8,9,17,18,26]+list(range(27,34))
    tipos=sum(1 for i in y if c[i]); par=any(c[i]>=2 for i in y)
    return 13-tipos-(1 if par else 0)
def shanten(c): return min(sh_normal(c),sh_chiitoi(c),sh_kokushi(c))

def esperas(c13):
    c=list(c13); r=[]
    for t in range(34):
        if c[t]<4:
            c[t]+=1
            if shanten(c)==-1: r.append(t)
            c[t]-=1
    return r
def ukeire(c13):
    c=list(c13); s=shanten(c); tiles=[]; tot=0
    for t in range(34):
        if c[t]<4:
            c[t]+=1
            if shanten(c)<s: tiles.append(t); tot+=4-(c[t]-1)
            c[t]-=1
    return s,tiles,tot
def descartes(c14):
    c=list(c14); res=[]
    for t in range(34):
        if c[t]:
            c[t]-=1; s,tiles,tot=ukeire(c); res.append({"t":t,"s":s,"uk":tot,"tiles":tiles}); c[t]+=1
    res.sort(key=lambda x:(x["s"],-x["uk"]))
    return res
