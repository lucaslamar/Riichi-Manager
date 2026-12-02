"""Validacao independente (forca bruta, sem usar motor.py)"""
import json,glob,sys,functools,collections
from multiprocessing import Pool
def parse(s):
    c=[0]*34;n=[]
    for ch in s:
        if ch.isdigit(): n.append(int(ch))
        else:
            b={'m':0,'p':9,'s':18,'z':27}[ch]
            for d in n: c[b+d-1]+=1
            n=[]
    return c
def nm(t): return f"{t%9+1}{'mpsz'[t//9]}"
def ref(c):
    best=8
    def rec(c,i,m,t,p):
        nonlocal best
        while i<34 and c[i]==0: i+=1
        if i==34:
            tt=min(t,4-m); best=min(best,8-2*m-tt-p); return
        if c[i]>=3: c[i]-=3;rec(c,i,m+1,t,p);c[i]+=3
        if i<27 and i%9<=6 and c[i+1] and c[i+2]:
            c[i]-=1;c[i+1]-=1;c[i+2]-=1;rec(c,i,m+1,t,p);c[i]+=1;c[i+1]+=1;c[i+2]+=1
        if c[i]>=2:
            if not p: c[i]-=2;rec(c,i,m,t,1);c[i]+=2
            c[i]-=2;rec(c,i,m,t+1,p);c[i]+=2
        if i<27 and i%9<=7 and c[i+1]: c[i]-=1;c[i+1]-=1;rec(c,i,m,t+1,p);c[i]+=1;c[i+1]+=1
        if i<27 and i%9<=6 and c[i+2]: c[i]-=1;c[i+2]-=1;rec(c,i,m,t+1,p);c[i]+=1;c[i+2]+=1
        c[i]-=1;rec(c,i+1,m,t,p);c[i]+=1
    rec(list(c),0,0,0,0)
    pares=sum(1 for x in c if x>=2); tipos=sum(1 for x in c if x)
    chi=6-pares+max(0,7-tipos)
    y=[0,8,9,17,18,26]+list(range(27,34))
    ko=13-sum(1 for i in y if c[i])-(1 if any(c[i]>=2 for i in y) else 0)
    return min(best,chi,ko)
def uke(c):
    s=ref(c);r=[];tot=0
    for t in range(34):
        if c[t]<4:
            c[t]+=1
            if ref(c)<s: r.append(nm(t)); tot+=4-(c[t]-1)
            c[t]-=1
    return s,r,tot
def check(p):
    c=parse(p["mao"]); erros=[]
    if max(c)>4: erros.append("mais de 4 copias")
    n=sum(c); T=p["tipo"]
    if T=="esperas":
        if n!=13: erros.append("tamanho")
        w=[]
        for t in range(34):
            if c[t]<4:
                c[t]+=1
                if ref(c)==-1: w.append(nm(t))
                c[t]-=1
        if w!=p["resposta"]: erros.append(f"esperas {w}")
    elif T=="shanten":
        if n!=13 or ref(c)!=p["resposta"]: erros.append("shanten")
    elif T=="ukeire":
        s,r,tot=uke(c)
        if s!=1 or r!=p["resposta"] or tot!=p["total"]: erros.append("ukeire")
    elif T=="descarte":
        if n!=14: erros.append("tamanho")
        res=[]
        for t in range(34):
            if c[t]:
                c[t]-=1; s,r,tot=uke(c); res.append((s,-tot,nm(t))); c[t]+=1
        res.sort()
        if res[0][2]!=p["resposta"]: erros.append(f"descarte {res[:3]}")
        if res[0][:2]==res[1][:2]: erros.append("empate")
    elif T in ("yaku","pontuacao"):
        if n!=14 or ref(c)!=-1: erros.append("batida incompleta")
        if c[[i for i in range(34) if nm(i)==p["pedraVencedora"]][0]]==0: erros.append("vencedora fora da mao")
        u=list(c)
        for k in ("indicadorDora","indicadorUra"):
            if p.get(k):
                u[[i for i in range(34) if nm(i)==p[k]][0]]+=1
        if max(u)>4: erros.append("indicador excede 4 copias")
        if p["vitoria"]=="ron" and not p["riichi"]: erros.append("ron sem riichi pode ficar sem yaku")
    return (p["id"],erros)
if __name__=="__main__":
    todos=[]
    for f in sorted(glob.glob(sys.argv[1]+"/desafios-*.json")):
        for data,l in json.load(open(f))["dias"].items():
            assert len(l)==10,data
            todos+=l
    import random
    amostra=int(sys.argv[2]) if len(sys.argv)>2 else 0
    alvo=random.Random(7).sample(todos,amostra) if amostra else todos
    maos=collections.Counter(p["mao"] for p in todos)
    dup=sum(1 for v in maos.values() if v>1)
    with Pool() as pool: res=pool.map(check,alvo,chunksize=20)
    ruins=[r for r in res if r[1]]
    print("verificados",len(alvo),"total",len(todos),"dias",len(todos)//10,"maos repetidas entre dias",dup,"erros",len(ruins))
    for r in ruins[:10]: print(r)
    print(collections.Counter((p["tipo"],p["dificuldade"]) for p in todos))
