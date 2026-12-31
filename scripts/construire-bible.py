# Construit bible/*.json depuis https://github.com/BibleCorps/FRA-B-LSG1910-PD-UBS (domaine public).
# Copier son dossier p.sfm dans sources/, puis lancer ce script depuis la racine du dépôt.
import re,json,pathlib,sys
S=pathlib.Path('sources/p.sfm');O=pathlib.Path('bible');O.mkdir(exist_ok=True)
fs=sorted(f for f in S.glob('*.sfm') if not re.search('FRT|INT',f.name));assert len(fs)==66
reste={}
# Coquilles de la source, corrigées seulement quand les autres copies de la Segond 1910 s'accordent.
COQ={'ezk21.32':[('aua','aura')],'job19.12':[('frayées','frayé')],'jon1.5':[('de se le rendre','de le rendre')],'zec10.4':[('ensembles','ensemble')],'mat12.34':[('bonnes chose,','bonnes choses,')],'jdg14.15':[('Persuade ton','Persuade à ton')]}
FAIT=[]
NOMS={'ezk':'Ézéchiel','sng':'Cantique des cantiques'}
def propre(t):
    t=re.sub(r'\\x .*?\\x\*','',t);t=re.sub(r'\\f .*?\\f\*','',t)
    t=t.replace('\\wj*','}').replace('\\wj ','{')
    t=re.sub(r'\\(it|qs|ord|\+\w+)\*','',t);t=re.sub(r'\\(it|qs|ord|\+\w+) ','',t)
    for m in re.findall(r'\\\S+',t): reste[m]=reste.get(m,0)+1
    return t
def typo(t):
    t=re.sub(r'\s+',' ',t).strip()
    t=re.sub(r'\s*([;!?])',lambda m:'\u202f'+m[1],t);t=re.sub(r'(?<=[^\d\s]) ?:(?!\d)','\u00a0:',t)
    t=re.sub(r'«\s*','«\u00a0',t);t=re.sub(r'\s*»','\u00a0»',t)
    return re.sub(r'([;!?])\u202f(?=[!?])',r'\1',t)
index=[]
for i,f in enumerate(fs,1):
    ch=[];cur=None;v=None;nouv=False;nom=None
    for l in f.read_text(encoding='utf-8-sig').splitlines():
        l=l.strip()
        if not l: continue
        m=re.match(r'\\(\w+)\s*(.*)',l)
        if not m: tag,r=None,l
        else: tag,r=m[1],m[2]
        if tag=='toc2': nom=r
        if tag=='c': cur=[];ch.append(cur);v=None;nouv=True;assert int(r)==len(ch),(f,l);continue
        if cur is None: continue
        if tag in('s','ms1','ms2'):
            cur.append({'s':typo(propre(r))} if tag=='s' else {'g':typo(propre(r))});nouv=True;continue
        if tag in('r','mr','rem','ie','b','tr','is1','ip','mte9','cl','cd') and tag!='tr':
            if tag=='b':nouv=True
            continue
        if tag=='tr':
            r=re.sub(r'\\tc\d ',' ',r+' ') ;tag='q'
        if tag=='v':
            n,_,r=r.partition(' ');cur.append([n,('¶' if nouv else '')+propre(r)]);v=cur[-1];nouv=False;continue
        if tag in('p','m','q','q1','q2','pi','ipi',None) :
            r=propre(r).strip()
            if tag and not r: nouv=True;continue
            mv=re.match(r'\\v (\S+) ?(.*)',r)
            if v is None: print('texte avant v',f.name,len(ch),l[:80]);continue
            v2=cur[-1]
            if isinstance(v2,dict): cur.append([v[0]+'+',r]);v=cur[-1];nouv=False;continue
            v2[1]+=('\n' if tag else ' ')+r;nouv=False;continue
        reste[tag]=reste.get(tag,0)+1
    for c in ch:
        for x in c:
            if isinstance(x,list): x[1]='\n'.join(typo(p) for p in x[1].split('\n') if p.strip())
    code=re.search(r'-(\w{3})\.p',f.name)[1].lower()
    for ci,c in enumerate(ch,1):
        for x in c:
            if not isinstance(x,list): continue
            x[1]=x[1].replace('} {',' ')
            if (code,ci)==('psa',119) and re.match('¶?5É',x[1]): x[0]='115';x[1]=x[1].replace('5É','É')
            for a,av,ap in COQ.get(f'{code}{ci}.{x[0]}',[]) and [(0,)+t for t in COQ[f'{code}{ci}.{x[0]}']]:
                assert x[1].count(av)==1,(code,ci,x);x[1]=x[1].replace(av,ap);FAIT.append((code,ci,x[0]))
    code=re.search(r'-(\w{3})\.p',f.name)[1].lower()
    nom=NOMS.get(code) or re.sub(r'^(I+) ',lambda m:f'{len(m[1])} ',nom);index.append([code,nom,[max(int(re.match(r'\d+',x[0])[0]) for x in c if isinstance(x,list)) for c in ch]]);(O/f'{code}.json').write_text(json.dumps(ch,ensure_ascii=False,separators=(',',':')))
print('reste',reste);print(FAIT);json.dump(index,open('index.json','w'),ensure_ascii=False)
