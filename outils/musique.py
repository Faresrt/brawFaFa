# Quatre morceaux orchestraux de brawFaFa, joués avec les instruments échantillonnés FluidR3 (CC BY 3.0).
# Il faut numpy et ffmpeg. Usage : python3 outils/musique.py DOSSIER_DES_SONS [morceau…]
# DOSSIER_DES_SONS contient les fichiers FluidR3_GM/<instrument>-mp3.js de gleitz/midi-js-soundfonts, renommés <instrument>.js.
import numpy as np, re, base64, subprocess, sys, os
SONS=sys.argv[1]; SORTIE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','musique')
SR=44100; rng=np.random.default_rng(4); NOMS=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']; cache={}; raw={}
def ech(inst,m):
    if (inst,m) in cache: return cache[inst,m]
    if inst not in raw: raw[inst]=dict(re.findall(r'"([A-G]b?\d)": "data:audio/mp3;base64,([^"]+)"',open(f'{SONS}/{inst}.js').read()))
    d=base64.b64decode(raw[inst][NOMS[m%12]+str(m//12-1)])
    p=subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','2','-ar',str(SR),'-'],input=d,capture_output=True).stdout
    a=np.frombuffer(p,np.float32).reshape(-1,2).copy(); mx=np.abs(a).max(1); s=int(np.argmax(mx>mx.max()*.01)); a=a[s:]; cache[inst,m]=a; return a
class Morceau:
    def __init__(s,bpm,mes,temps=4):
        s.b=60/bpm; s.len=int(round(mes*temps*s.b*SR)); s.sec=np.zeros((s.len+SR*8,2),np.float32); s.rev=np.zeros_like(s.sec)
    def note(s,inst,m,t,d,v=.5,pan=0,rev=.35,att=.004,rel=.12,cut=None,j=.006):
        a=ech(inst,m); n=int((d*s.b+rel)*SR); D=max(int(d*s.b*SR),1)
        if n>len(a): # tenue plus longue que l'échantillon : on le relance en fondu
            tot=np.zeros((n,2),np.float32); L=len(a); u=min(int(L*.62),int(2.1*SR)); f=int(.35*SR); seg=a[:u+f].copy(); p=0; k=0
            while p<n:
                g=seg.copy() if k==0 else a[int(.12*SR):int(.12*SR)+u+f].copy(); r=np.linspace(0,1,f)[:,None]
                if k: g[:f]*=np.sqrt(r)
                g[-f:]*=np.sqrt(1-r[:len(g[-f:])]); e=min(n,p+len(g)); tot[p:e]+=g[:e-p]; p+=len(g)-f; k+=1
            a=tot
        else: a=a[:n].copy()
        env=np.ones(len(a),np.float32); A=min(int(att*SR),len(a)); env[:A]=np.linspace(0,1,A); 
        if len(a)>D: env[D:]*=np.linspace(1,0,len(a)-D)**1.6
        a=a*env[:,None]*v; l,r=np.cos((pan+1)*np.pi/4)*1.3,np.sin((pan+1)*np.pi/4)*1.3; a=a*np.array([l,r],np.float32)
        p=int(max(0,(t*s.b+(rng.random()-.5)*2*j)*SR)); p%=s.len; e=min(len(s.sec),p+len(a)); s.sec[p:e]+=a[:e-p]; s.rev[p:e]+=a[:e-p]*rev
    def bruit(s,t,dur,v,lo,hi,mont=0,pan=0,rev=.4):
        n=int(dur*SR); x=rng.standard_normal((n,2)).astype(np.float32); X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(n,1/SR); X*=((f>lo)*np.exp(-np.maximum(0,f-hi)/hi))[:,None]; x=np.fft.irfft(X,n,axis=0)
        x/=np.abs(x).max(); u=np.arange(n)/n; env=(u**3) if mont else np.exp(-u*6)*np.minimum(1,np.arange(n)/60); x=(x*env[:,None]*v).astype(np.float32); p=int(t*s.b*SR)%s.len; p=int((t*s.b-(dur if mont else 0))*SR)%s.len; e=min(len(s.sec),p+n); s.sec[p:e]+=x[:e-p]; s.rev[p:e]+=x[:e-p]*rev
    def rendre(s,nom,wet=.5,rt=2.3,vise=.16):
        n=int(rt*1.3*SR); t=np.arange(n)/SR; ir=rng.standard_normal((n,2)); I=np.fft.rfft(ir,axis=0); f=np.fft.rfftfreq(n,1/SR); I*=(1/(1+(f/3800)**2)*(f>160))[:,None]; ir=np.fft.irfft(I,n,axis=0)*np.exp(-6.9*t/rt)[:,None]; ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
        N=1<<int(np.ceil(np.log2(len(s.rev)+n))); w=np.fft.irfft(np.fft.rfft(s.rev,N,axis=0)*np.fft.rfft(ir,N,axis=0),N,axis=0)[:len(s.rev)+n]
        x=np.zeros((len(w),2)); x[:len(s.sec)]=s.sec; x+=w*wet
        b=np.zeros((s.len,2)); 
        for k in range(0,len(x),s.len): q=x[k:k+s.len]; b[:len(q)]+=q # la fin résonne sur le début : la boucle est invisible
        F=np.fft.rfft(b,axis=0); f=np.fft.rfftfreq(len(b),1/SR); F*=((f>42)*(1+.9/(1+(2200/np.maximum(f,1))**2)))[:,None]; b=np.fft.irfft(F,len(b),axis=0)
        b*=vise/np.sqrt((b**2).mean()); 
        # limiteur doux
        e=np.abs(b).max(1); k=int(.01*SR); e=np.maximum.reduceat(e,np.arange(0,len(e),k)); g=np.minimum(1,.82/np.maximum(e,1e-6)); g=np.minimum.reduce([np.roll(g,i) for i in(-2,-1,0,1,2)]); g=np.convolve(np.concatenate([g[-4:],g,g[:4]]),np.ones(9)/9,'valid'); g=np.interp(np.arange(len(b)),np.arange(len(g))*k+k/2,g); b*=g[:,None]
        P=int(.1*SR); y=np.concatenate([b[-P:],b,b[:int(.25*SR)]]); y=np.clip(y,-.98,.98)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','96k','-joint_stereo','1',f'{SORTIE}/{nom}.mp3'],input=y.astype(np.float32).tobytes(),check=True)
        print(nom,'durée',round(s.len/SR,4),'crête',round(np.abs(b).max(),2),'rms',round(np.sqrt((b**2).mean()),3))
def H(n): # 'D4' -> midi
    m=re.match(r'([A-G]b?)(#?)(-?\d)',n); return NOMS.index(m[1])+len(m[2])+12*(int(m[3])+1)
def melodie(M,txt,t0,joue):
    t=t0
    for q in txt.split():
        if q=='|': continue
        n,d=q.split(':'); d=float(d)
        if n!='-': joue(H(n),t,d)
        t+=d
    return t
AC={'m':[0,3,7],'M':[0,4,7]}
def acc(c): r=c[:-1]; return H(r+'2'),AC[c[-1]]
def cordes(M,c,t,d,v,cho=0,oct=1):
    r,i=acc(c); fond=r if r<43 else r-12
    M.note('contrabass',fond-0,t,d,v*.9,.25,.3,att=.05,rel=.3); M.note('cello',fond+12,t,d,v*.7,.3,.4,att=.05,rel=.3)
    for k,n in enumerate(sorted(((r+x)%12)+55 for x in i)): M.note('string_ensemble_1',n,t,d,v*.55,-.35+.3*k,.5,att=.09,rel=.4); oct and M.note('string_ensemble_1',n+12,t,d,v*.35,-.5+.4*k,.5,att=.09,rel=.4)
    if cho:
        for k,n in enumerate(sorted(((r+x)%12)+57 for x in i)): M.note('choir_aahs',n,t,d,cho,-.3+.3*k,.9,att=.12,rel=.5)
        M.note('choir_aahs',((r)%12)+48,t,d,cho*.9,0,.9,att=.12,rel=.5)
def cor(M,v=.5,o=0):
    def j(m,t,d):
        M.note('french_horn',m+o,t,d*.97,v,-.3,.6,att=.03,rel=.25); M.note('french_horn',m+o,t+.02,d*.97,v*.6,.1,.6,att=.04,rel=.25)
    return j
def tutti(M,v=.5,tp=.4):
    def j(m,t,d):
        M.note('french_horn',m,t,d*.97,v,-.35,.6,att=.02,rel=.25); M.note('trombone',m-12,t,d*.95,v*.55,.35,.5,att=.02,rel=.2)
        M.note('trumpet',m+(12 if m<67 else 0),t,d*.92,v*tp,.2,.55,att=.015,rel=.2)
        M.note('violin',m+12,t,d*.97,v*.45,-.5,.6,att=.05,rel=.25); M.note('string_ensemble_1',m+12,t,d*.97,v*.45,.0,.6,att=.05,rel=.3)
    return j
def cuivres(M,c,t,d,v):
    r,i=acc(c); f=r if r<45 else r-12; M.note('tuba',f,t,d,v*.9,.2,.4,rel=.12); M.note('trombone',f+12,t,d,v*.8,.4,.45,rel=.12)
    for k,n in enumerate(sorted(((r+x)%12)+52 for x in i)): M.note('brass_section',n,t,d,v*.55,-.2+.3*k,.5,rel=.12); 
def frappe(M,t,v): M.note('taiko_drum',36,t,3,v*.55,-.1,.6,j=.004); M.note('taiko_drum',43,t,3,v*.5,.25,.6,j=.008)
def timb(M,c,t,v,d=2): v*=.75; r,_=acc(c); r=(r%12)+36; r=r if r>=38 else r+12; M.note('timpani',r,t,d,v,.1,.6)
def cymbale(M,t,v=.3): M.bruit(t,2.6,v,3500,7000)
def monte(M,t,v=.22,s=1.6): M.bruit(t,s,v,2500,6000,1)
def roul(M,t,n,pas,v0,v1,m=45):
    for k in range(n): v=v0+(v1-v0)*k/max(1,n-1); M.note('melodic_tom',m+(k%3)*0,t+k*pas,1,v,-.3+.6*(k%2),.4); M.note('taiko_drum',41,t+k*pas,1,v*.8,.1,.4)
def ost(M,c,t,motif,pas,v,o=0,acc_=4): # cordes piquées
    r,i=acc(c); base=((r)%12)+48+o; base=base if base<56+o else base-12; ech_=[0,i[1],7,12,12+i[1],-5]
    for k,x in enumerate(motif):
        if x=='.': continue
        n=base+ech_[int(x)]; a=1.35 if k%acc_==0 else .85
        M.note('viola',n,t+k*pas,pas*.55,v*a,-.25,.35,rel=.07); M.note('cello',n-12,t+k*pas,pas*.55,v*a*.9,.35,.35,rel=.07); M.note('violin',n+12,t+k*pas,pas*.5,v*a*.45,-.55,.4,rel=.06)

def heros():
    M=Morceau(140,32); P='Dm BbM FM CM Dm BbM Gm AM'.split(); Q='BbM CM Dm Dm BbM CM FM AM'.split(); R='Gm Dm EbM BbM Gm Dm EM AM'.split()
    A='D4:1.5 E4:.5 F4:1 A4:1 | Bb4:1.5 A4:.5 F4:2 | C5:1.5 Bb4:.5 A4:1 F4:1 | G4:3 E4:1 | F4:1.5 E4:.5 D4:1 A4:1 | D5:2 C5:1 Bb4:1 | Bb4:1.5 A4:.5 G4:1 Bb4:1 | A4:2 A4:.5 B4:.5 C#5:.5 E5:.5'
    B='D5:2 F5:1 D5:1 | E5:2.5 D5:.5 C5:1 | F5:1.5 E5:.5 D5:1 A4:1 | D5:3 A4:.5 C5:.5 | D5:2 F5:1 G5:1 | G5:1.5 F5:.5 E5:1 C5:1 | A5:2 F5:1 C5:1 | C#5:2 E5:2'
    C='G4:.75 G4:.25 Bb4:1 D5:2 | A4:.75 A4:.25 D5:1 F5:2 | Eb5:1.5 D5:.5 Bb4:1 G4:1 | F4:4 | G4:.75 G4:.25 Bb4:1 D5:2 | F5:1.5 E5:.5 D5:1 A4:1 | G#4:2 B4:2 | A4:1 C#5:1 E5:1 A4:1'
    for s,pr in enumerate([P,Q,R,Q]):
        for k,c in enumerate(pr):
            t=(s*8+k)*4; ost(M,c,t,'0.0010020.001030' if s!=2 else '0010012001003020',.25,.34 if s!=2 else .4)
            cordes(M,c,t,3.95,[.26,.4,.24,.44][s],[0,.42,.2,.5][s],s in(1,3))
            if s in(1,3): cuivres(M,c,t,.8,.34); cuivres(M,c,t+1.5,.4,.26); cuivres(M,c,t+3,.7,.28)
            if s==2: [cuivres(M,c,t+x,d,.36) for x,d in((0,.4),(.75,.3),(1.5,.4),(3,.3),(3.5,.35))]
            fin=k==7
            for x,v in ((0,.95),(1.5,.6),(2,.4),(3,.7),(3.5,.45)): frappe(M,t+x,v*(.75 if s==0 else 1)) if not(fin and x>2) else None
            for x in np.arange(0,4,.5): M.note('melodic_tom',50,t+x,.5,.16 if x%1 else .1,.5,.3)
            timb(M,c,t,.55); k%2 and timb(M,c,t+3,.35)
            if fin: roul(M,t+2,8,.25,.25,.8); monte(M,t+4)
        cymbale(M,s*32,.34 if s else .3); s in(1,3) and cymbale(M,s*32+16,.2)
    melodie(M,A,0,cor(M,.62)); melodie(M,B,32,tutti(M,.5)); melodie(M,C,64,cor(M,.62)); melodie(M,C,64,lambda m,t,d:M.note('string_ensemble_1',m+12,t,d,.3,-.3,.6,att=.05,rel=.3)); melodie(M,B,96,tutti(M,.56,.55))
    M.rendre('heros')
def ombre():
    M=Morceau(168,40,3); P='Cm Cm AbM AbM Fm Fm GM GM'.split(); Q='Cm EbM BbM Fm AbM Cm GM GM'.split(); R='AbM BbM Cm Cm DbM DbM GM GM'.split()
    A='C4:3 | Eb4:2 D4:1 | C4:3 | Ab4:2 G4:1 | F4:3 | Ab4:1 G4:1 F4:1 | G4:3 | B3:2 D4:1'
    B='G4:2 C5:1 | Bb4:2 G4:1 | F4:2 Bb4:1 | Ab4:3 | C5:2 Eb5:1 | Eb5:1 C5:1 G4:1 | B4:3 | D5:2 G4:1'
    C='C5:1 Bb4:1 Ab4:1 | D5:1 C5:1 Bb4:1 | Eb5:2 D5:1 | C5:3 | F5:1 Eb5:1 Db5:1 | Ab4:3 | G4:1 B4:1 D5:1 | F5:2 G5:1'
    for s,pr in enumerate([P,P,Q,R,Q]):
        for k,c in enumerate(pr):
            t=(s*8+k)*3; ost(M,c,t,['0.0100','001020','001321','010203','001321'][s],.5,[.3,.34,.38,.36,.4][s],0,3)
            cordes(M,c,t,2.95,[.3,.32,.36,.38,.44][s],[.26,.42,.46,.5,.55][s],s>1)
            if s>1: cuivres(M,c,t,1.2,.36); cuivres(M,c,t+2,.5,.26)
            elif k%2==0: r,_=acc(c); M.note('trombone',(r if r<45 else r-12)+0,t,5,.5,.3,.5,att=.05,rel=.4); M.note('tuba',r if r<43 else r-12,t,5,.5,.2,.5,att=.05,rel=.4)
            for x,v in ((0,1),(2,.55)) if s<2 else ((0,1),(1,.35),(1.5,.5),(2,.75),(2.5,.45)): frappe(M,t+x,v*(.8 if s<1 else 1))
            timb(M,c,t,.6)
            if k==7: roul(M,t+1,6,.334,.25,.8,43); monte(M,t+3)
            if s==1: M.note('celesta',[72,75,79,80,77,79,83,79][k],t+1,2,.2,.4,.9); M.note('tremolo_strings',[72,75,72,80,77,80,79,83][k],t,3,.22,-.5,.6,att=.1,rel=.3)
        cymbale(M,s*24,.3)
    melodie(M,A,24,cor(M,.78)); melodie(M,A,24,lambda m,t,d:M.note('cello',m-12,t,d,.4,.3,.5,att=.05,rel=.3)); melodie(M,B,48,tutti(M,.6,.4)); melodie(M,C,72,tutti(M,.58,.45)); melodie(M,B,96,tutti(M,.7,.55))
    M.rendre('ombre',.6,2.8)
def cavale():
    M=Morceau(156,40); P='Em CM GM DM Em CM Am BM'.split(); Q='CM DM Em Em CM DM GM BM'.split(); R='Am Em FM CM Am Em BM BM'.split()
    A='E4:1 G4:.5 A4:.5 B4:2 | G4:1.5 E4:.5 C5:2 | B4:1 A4:.5 G4:.5 D5:2 | A4:3 B4:.5 A4:.5 | G4:1 A4:.5 B4:.5 E5:2 | E5:1.5 D5:.5 C5:1 G4:1 | A4:1 B4:.5 C5:.5 E5:1 C5:1 | B4:2 D#5:2'
    B='E5:1.5 D5:.5 C5:1 E5:1 | F#5:1.5 E5:.5 D5:1 A4:1 | G5:2 E5:1 B4:1 | E5:3 D5:.5 E5:.5 | G5:1.5 E5:.5 C5:1 G5:1 | F#5:1.5 G5:.5 A5:1 D5:1 | B5:2 A5:1 G5:1 | F#5:2 D#5:2'
    C='E4:2 A4:1 C5:1 | B4:3 G4:1 | A4:2 C5:1 F5:1 | E5:4 | E5:2 D5:1 C5:1 | B4:2 G4:1 E4:1 | F#4:2 A4:2 | B4:1 A4:1 F#4:1 D#4:1'
    def frm(s): return [P,P,Q,R,Q][s]
    for s in range(5):
        for k,c in enumerate(frm(s)):
            t=(s*8+k)*4; ost(M,c,t,'0.000.000.000.12' if s!=3 else '0...0...0.0.0.0.',.25,.36 if s!=3 else .26) # galop
            cordes(M,c,t,3.95,[.2,.28,.4,.34,.46][s],[0,0,.36,.44,.5][s],s>1)
            if s in(2,4): [cuivres(M,c,t+x,d,.34) for x,d in((0,.5),(.75,.2),(1,.5),(2.5,.4),(3,.6))]
            r,i=acc(c)
            if s in(0,1): [M.note('orchestral_harp',((r+z)%12)+60+(12 if q>2 else 0),t+q*.5,1.5,.26,.5,.5) for q,z in enumerate([0,i[1],7,0,i[1],7,0,7])]
            pat=((0,1),(.75,.4),(1,.6),(1.75,.4),(2,.9),(2.75,.4),(3,.65),(3.5,.5)) if s!=3 else ((0,1),(3,.6))
            for x,v in pat:
                if not(k==7 and x>=2): frappe(M,t+x,v*(.6 if s==0 else .95))
            if s!=3: [M.bruit(t+x,.16,.13,900,4500,0,.2,.3) for x in(1,3)]
            timb(M,c,t,.5)
            if k==7: roul(M,t+2,8,.25,.25,.85,47); monte(M,t+4)
        cymbale(M,s*32,.32)
    def tp(m,t,d): M.note('trumpet',m,t,d*.95,.55,.15,.6,att=.012,rel=.2); M.note('french_horn',m,t,d*.95,.5,-.35,.6,att=.02,rel=.2)
    melodie(M,A,32,tp); melodie(M,B,64,tutti(M,.58,.5)); melodie(M,C,96,cor(M,.72)); melodie(M,C,96,lambda m,t,d:M.note('string_ensemble_1',m+12,t,d,.36,-.2,.6,att=.06,rel=.3)); melodie(M,B,128,tutti(M,.68,.6))
    M.rendre('cavale',.45,2)
def accueil():
    M=Morceau(84,20); P='Dm BbM FM CM Dm BbM Gm AM BbM CM Dm Dm BbM CM FM FM Gm BbM Dm AM'.split()
    A='D4:1.5 E4:.5 F4:1 A4:1 | Bb4:1.5 A4:.5 F4:2 | C5:1.5 Bb4:.5 A4:1 F4:1 | G4:4 | F4:1.5 E4:.5 D4:1 A4:1 | D5:2 C5:1 Bb4:1 | Bb4:1.5 A4:.5 G4:2 | A4:4'
    B='D5:2 F5:1 D5:1 | E5:2.5 D5:.5 C5:1 | F5:1.5 E5:.5 D5:1 A4:1 | D5:4 | D5:2 F5:1 G5:1 | G5:1.5 F5:.5 E5:1 C5:1 | A5:3 G5:1 | F5:4 | G5:1.5 F5:.5 D5:2 | F5:1.5 D5:.5 Bb4:2 | A4:4 | C#5:4'
    for k,c in enumerate(P):
        t=k*4; r,i=acc(c); f=(r%12)+48; L=[0,7,12,12+i[1],19,12+i[1],12,7]
        for q,z in enumerate(L): M.note('orchestral_harp',f+z,t+q*.5,2.5,.42 if q%4==0 else .32,.35,.6)
        cordes(M,c,t,3.95,.24 if k<8 else .34,0 if k<4 else .16 if k<8 else .32,k>7)
        if k>7: timb(M,c,t,.34,3); frappe(M,t,.4); k%2 and frappe(M,t+3,.25)
        if k in(8,16): cymbale(M,t,.2)
        if k in(7,15): monte(M,t+4,.12,2.4)
    melodie(M,A,0,cor(M,.5)); melodie(M,B,32,lambda m,t,d:(M.note('string_ensemble_1',m,t,d,.5,-.25,.6,att=.08,rel=.4),M.note('violin',m,t,d,.3,-.4,.6,att=.06,rel=.3),M.note('french_horn',m-12,t,d,.42,.2,.6,att=.04,rel=.3),M.note('flute',m,t,d,.2,.4,.7,att=.04,rel=.3)))
    M.rendre('accueil',.65,3,.13)
for n in sys.argv[2:] or ['heros','ombre','cavale','accueil']: globals()[n]()
