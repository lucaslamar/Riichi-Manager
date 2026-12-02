"""Gera desafios diarios do Riichi Manager. Uso: python3 gerar_desafios.py 2026-12-01 1826 saida/"""
import sys,json,random,datetime,os,hashlib
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(__file__))
from motor import *
from batida import gerar_batida

COMPOSICAO=[("esperas",2),("shanten",1),("ukeire",1),("descarte",2),("yaku",2),("pontuacao",2)]
BASE_SEMANA=[1,1,2,2,2,3,3]  # seg..dom

def grupo(rng,c,naipes,honras):
    for _ in range(50):
        if honras and rng.random()<0.18:
            t=27+rng.randrange(7)
            if c[t]<=1: return [t,t,t]
            continue
        b=9*rng.choice(naipes)
        if rng.random()<0.7:
            i=rng.randrange(7); g=[b+i,b+i+1,b+i+2]
        else:
            i=rng.randrange(9); g=[b+i]*3
        if all(c[t]+g.count(t)<=4 for t in set(g)): return g
    return None
def mao_completa(rng,dif):
    while True:
        if dif==3 and rng.random()<0.6: naipes=[rng.randrange(3)]; honras=rng.random()<0.3
        elif dif==2: naipes=rng.sample(range(3),2); honras=rng.random()<0.5
        else: naipes=[0,1,2]; honras=True
        c=[0]*34; ok=True
        for _ in range(4):
            g=grupo(rng,c,naipes,honras)
            if not g: ok=False;break
            for t in g:c[t]+=1
        if not ok: continue
        cand=[t for t in range(34) if c[t]<=2 and (t//9 in naipes or (honras and t>=27))]
        if not cand: continue
        p=rng.choice(cand); c[p]+=2
        return c
def tira(rng,c,k):
    for _ in range(k):
        ts=[t for t in range(34) for _ in range(c[t])]; c[rng.choice(ts)]-=1
def poe(rng,c,k):
    for _ in range(k):
        while True:
            t=rng.randrange(34)
            if c[t]<4: c[t]+=1;break

def nivel_esperas(n,c):
    maxn=max(sum(c[b:b+9]) for b in (0,9,18))
    if n>=3 or (maxn>=8 and n>=2): return 3
    if n==2: return 2 if maxn>=6 else 1
    return 1
def p_esperas(rng,dif):
    for _ in range(400):
        c=mao_completa(rng,dif); tira(rng,c,1)
        w=esperas(c)
        if not w or len(w)>9: continue
        if nivel_esperas(len(w),c)!=dif: continue
        return c,{"resposta":[nome(t) for t in w]}
def p_shanten(rng,dif):
    alvo={1:[0,1],2:[1,2],3:[2,3]}[dif]
    for _ in range(400):
        c=mao_completa(rng,max(1,dif-1)); k=rng.choice([1,2,3,4]); tira(rng,c,k+1); poe(rng,c,k)
        s=shanten(c)
        if s not in alvo: continue
        tipo="normal"
        if sh_chiitoi(c)<sh_normal(c): tipo="chiitoitsu"
        return c,{"resposta":s,"opcoes":[0,1,2,3,4],"formaMaisProxima":tipo}
def p_descarte(rng,dif):
    margem={1:8,2:4,3:2}[dif]
    for _ in range(600):
        c=mao_completa(rng,dif); k=2 if dif<3 else rng.choice([2,3]); tira(rng,c,k); poe(rng,c,k)
        s0=shanten(c)
        if s0<1 or s0>2: continue
        d=descartes(c)
        a,b=d[0],d[1]
        unico= a["s"]<b["s"] or (a["uk"]-b["uk"]>=margem)
        if not unico: continue
        if dif<3 and a["s"]==b["s"] and a["uk"]-b["uk"]>=16: pass
        if dif==3 and a["uk"]-b["uk"]>6 and a["s"]==b["s"]: continue
        aceit=[nome(x["t"]) for x in d[1:] if x["s"]==a["s"] and a["uk"]-x["uk"]<=2]
        analise=[{"pedra":nome(x["t"]),"shanten":x["s"],"ukeire":x["uk"],"pedrasUteis":[nome(t) for t in x["tiles"]]} for x in d[:4]]
        return c,{"resposta":nome(a["t"]),"aceitaveis":aceit,"shantenInicial":s0,"analise":analise}
def p_ukeire(rng,dif):
    faixa={1:(1,4),2:(5,8),3:(9,13)}[dif]
    for _ in range(600):
        c=mao_completa(rng,dif); tira(rng,c,2); poe(rng,c,1)
        s,tiles,tot=ukeire(c)
        if s!=1: continue
        if not(faixa[0]<=len(tiles)<=faixa[1]): continue
        return c,{"resposta":[nome(t) for t in tiles],"total":tot,"shanten":1}
GERA={"yaku":lambda r,d:gerar_batida(r,d,"yaku"),"pontuacao":lambda r,d:gerar_batida(r,d,"pontuacao"),"esperas":p_esperas,"shanten":p_shanten,"descarte":p_descarte,"ukeire":p_ukeire}

def dia(data):
    d=datetime.date.fromisoformat(data)
    base=BASE_SEMANA[d.weekday()]
    seed=int(hashlib.sha256(("riichi-manager-"+data).encode()).hexdigest()[:12],16)
    rng=random.Random(seed); lista=[]; vistos=set(); n=0
    for tipo,q in COMPOSICAO:
        for j in range(q):
            dif=max(1,min(3,base+(-1 if j==0 and base>1 else 0)))
            while True:
                c,info=GERA[tipo](rng,dif)
                m=compacto(c)
                if m not in vistos: vistos.add(m);break
            n+=1
            lista.append({"id":f"{data.replace('-','')}-{n:02d}","tipo":tipo,"dificuldade":dif,"mao":m,**info})
    return data,lista

if __name__=="__main__":
    ini=datetime.date.fromisoformat(sys.argv[1]); total=int(sys.argv[2]); out=sys.argv[3]
    os.makedirs(out,exist_ok=True)
    datas=[(ini+datetime.timedelta(days=i)).isoformat() for i in range(total)]
    with Pool() as p: res=p.map(dia,datas,chunksize=8)
    anos={}
    for data,l in res: anos.setdefault(data[:4],{})[data]=l
    for ano,dias in anos.items():
        json.dump({"versao":1,"ano":int(ano),"notacao":"m p s z (1z Leste..7z Chun)","dias":dias},open(f"{out}/desafios-{ano}.json","w"),ensure_ascii=False,separators=(",",":"))
    print("ok",len(res))
