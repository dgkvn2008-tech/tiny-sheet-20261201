import*as f from'fs'
let{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,C,o,
J=e=>{throw e},X=v=>/^#/.test(v),T=v=>X(v)?J(v):v,n=v=>v===+v,b=v=>v===!!v,
N=v=>(v=/%$/.test(v)?v.slice(0,-1)/100:+(v??0))==v?v:J('#VALUE!'),
S=v=>v==null?'':n(v)?''+ +v.toPrecision(15):b(v)?(v+'').toUpperCase():T(v),
L=(v,l,t,k=t?l.filter(x=>x<=v).length-1:l.findIndex(x=>x==v))=>k<0?J('#N/A'):k,
V=(c,r,x=C[[c,r]],v)=>x&&(x.v??(x.p?x.z='#CIRC!':(x.p=1,v=(_=>{try{return x.f()}catch(e){return e}})(),x.v=x.z||v))),
G=([a,b,c,d],o=[],k)=>{for(;b<=d;b++)for(k=a;k<=c;)o.push(V(k++,b));return o},
U=a=>a.flatMap(x=>x.q?G(x.q).filter(v=>n(T(v))):N(x())),
A=a=>U(a).reduce((s,x)=>s+x,0),
D=k=>([x])=>+new Date((x()-25569)*864e5).toISOString().split(/-|T/)[k],
R=l=>([x,y])=>(y=y?.()??1,S(x()).substr(l?0:-y,y)),
H={SUM:A,AVERAGE:a=>A(a)/U(a).length,MIN:a=>Math.min(...U(a)),MAX:a=>Math.max(...U(a)),
COUNT:a=>a.reduce((c,x,v)=>c+(x.q?G(x.q).filter(n).length:(v=+x())==v),0),
IF:([c,x,y])=>c()==!0?x():y(),
VLOOKUP:([v,g,c,p],[a,r,w,z]=g.q)=>(c=c())>w-a+1?J('#REF!'):V(a+c-1,r+L(v(),G([a,r,a,z]),p?.()??1)),
INDEX:([g,r,c],[a,k,w,z]=g.q)=>(r=r())<1?J('#VALUE!'):r>z-k+1?J('#REF!'):V(a+(c?.()||1)-1,k+r-1),
MATCH:([v,g,p])=>L(v(),G(g.q),!p)+1,
CONCAT:a=>a.flatMap(x=>x.q?G(x.q):x()).map(S).join(''),
LEFT:R(1),RIGHT:R(0),LEN:([x])=>S(x()).length,
DATE:([y,m,d])=>(y=y())<1900?J('#NUM!'):Date.UTC(y,m()-1,d())/864e5+25569,
YEAR:D(0),MONTH:D(1),DAY:D(2)},
Y=(p,a,b)=>(x=a(),y=b(),j,k)=>p=='&'?S(x)+S(y):/[=<>]/.test(p)?(o=(j=typeof(x??=0))<(k=typeof(y??=0))?-1:j>k||(x=x.toLowerCase?.()??x)>(y=y.toLowerCase?.()??y)?1:x<y?-1:0,[...p].some(c=>c=='<'?o<0:c=='>'?o>0:!o)):(x=N(x),y=N(y),p=='+'?x+y:p=='-'?x-y:p=='*'?x*y:p=='/'?y?x/y:J('#DIV/0!'):(o=x**y)==o&&(x||y)?o:J('#NUM!')),
P=z=>{let t=z.match(/\d[\d.]*|"[^"]*"|[$A-Z][$\w:]*|[<>]=|<>|./g),i=0,
u=_=>{let k=t[i++],a=[],v
if(k=='-')return v=u(),_=>-N(v())
if(k=='(')return v=e(0),i++,v
if(/^\d/.test(k))return _=>+k
if(k[0]=='"')return _=>k.slice(1,-1)
if(/\d/.test(k))return v=k.match(/[A-Z]|\d+/g).map(z=>+z||z.charCodeAt()-64),a=_=>T(V(v[0],v[1])),a.q=v[2]&&v,a
if(t[i]!='(')return _=>k=='TRUE'
i++;do a.push(e(0));while(t[i++]==',')
return v=H[k]||(_=>J('#NAME?')),_=>v(a)},
g=(a=u())=>t[i]=='%'?(i++,_=>N(a())/100):a,
e=(l,a=g(),p,q)=>{for(;(q='000122334'['=<>&+-*/^'.indexOf((p=t[i])?.[0])])>=l;)i++,a=Y(p,a,e(+q+1));return a}
return e(0)}
for(let d of f.readdirSync(I)){C={};let q=[]
for(let l of(f.readFileSync(I+'/'+d+'/workbook.txt')+'').split('\n'))if(l){let[r,s]=l.split('\t'),k=[r.charCodeAt()-64,+r.slice(1)],x=C[k]={n:r,k}
s[0]=='='?q.push(x)&&(x.f=P(s.slice(1))):x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s!='FALSE'&&(s!=+s?s:+s)}
f.mkdirSync(d=O+'/'+d)
f.writeFileSync(d+'/values.txt',q.map(x=>x.n+'\t'+(v=>n(v)?v||0:X(v)?v:b(v)?S(v):'"'+v+'"')(V(...x.k))+'\n').join(''))}
