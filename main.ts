// Tiny spreadsheet: SPEC.md's formula subset, parsed to closures, cycles found on the static reference graph.
import{readdirSync as RD,readFileSync as RF,writeFileSync as WF,mkdirSync as MD}from'fs'
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output'
const E=e=>({e}),X=v=>v?.e,VA=()=>E('#VALUE!'),NA=()=>E('#N/A'),NM=()=>E('#NUM!'),
ty=v=>typeof v,K=v=>ty(v)=='number'?0:ty(v)=='string'?1:2,
Fn=x=>isFinite(x)?x:NM(),Z=v=>X(v)?v:Math.trunc(v),
T=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/gy
// to number, text, boolean
const N=(v,m)=>ty(v)=='number'?v:v==null?0:X(v)?v:ty(v)=='boolean'?+v:(m=/^\s*([+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v))?m[1]/(m[5]?100:1):VA(),
S=v=>ty(v)=='string'||X(v)?v:v==null?'':ty(v)=='boolean'?v?'TRUE':'FALSE':v?String(+v.toPrecision(15)):'0',
B=(v,u)=>ty(v)=='boolean'||X(v)?v:v==null?!1:ty(v)=='number'?v!=0:(u=v.toUpperCase())=='TRUE'?!0:u=='FALSE'?!1:VA()
// comparison order: number < text < boolean, blank takes the other side's type
const Q=(a,b)=>{if(a==null&&b==null)return 0
a??=[0,'',!1][K(b)];b??=[0,'',!1][K(a)]
let x=K(a),y=K(b)
if(x-y)return x<y?-1:1
if(x==1)a=a.toLowerCase(),b=b.toLowerCase()
return a<b?-1:a>b?1:0}
const L=(v,l,t)=>{let f=-1,k=0,x,o
for(;k<l.length;k++){x=l[k];if(x==null||X(x)||K(x)-K(v))continue;o=Q(x,v)
if(!t){if(!o)return k}else if(t*o<=0)f=k;else break}return f}
let C,V=(c,r,x=C[String.fromCharCode(64+c)+r])=>!x?null:!x.f?x.v:x.z?E('#CIRC!'):x.v!==undefined?x.v:(x.v=x.f()??0),
G=([a,b,c,d],o=[])=>{for(let r=b;r<=d;r++)for(let k=a;k<=c;k++)o.push(V(k,r));return o},
U=a=>{let o=[],v;for(let x of a)if(x.q){for(v of G(x.q)){if(X(v))return v;ty(v)=='number'&&o.push(v)}}else{v=N(x());if(X(v))return v;o.push(v)}return o},
SM=o=>o.reduce((s,x)=>s+x,0),
DT=(n,k)=>{n=N(n);if(X(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NM();let d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]},
LR=(a,l)=>{let t=S(a[0]());if(X(t))return t;let n=a[1]?Z(N(a[1]())):1;return X(n)?n:n<0?VA():l?t.slice(0,n):n?t.slice(-n):''}
// name: [min args, max args, fn]
const F={
SUM:[0,99,a=>(a=U(a),X(a)?a:Fn(SM(a)))],
AVERAGE:[0,99,a=>(a=U(a),X(a)?a:a.length?Fn(SM(a)/a.length):E('#DIV/0!'))],
MIN:[0,99,a=>(a=U(a),X(a)?a:a.length?Math.min(...a):0)],
MAX:[0,99,a=>(a=U(a),X(a)?a:a.length?Math.max(...a):0)],
COUNT:[0,99,a=>{let n=0,v;for(let x of a)if(x.q)for(v of G(x.q))n+=ty(v)=='number';else v=x(),n+=ty(v)=='number'||ty(v)=='boolean'||ty(v)=='string'&&!X(N(v));return n}],
IF:[2,3,a=>{let c=B(a[0]());return X(c)?c:c?a[1]():a[2]?a[2]():!1}],
VLOOKUP:[3,4,a=>{let v=a[0](),q=a[1].q,c,p,k;if(X(v))return v;if(v==null)return NA();if(!q)return VA()
c=Z(N(a[2]()));if(X(c))return c;p=a[3]?B(a[3]()):!0;if(X(p))return p
if(c<1)return VA();if(c>q[2]-q[0]+1)return E('#REF!')
k=L(v,G([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?NA():V(q[0]+c-1,q[1]+k)}],
INDEX:[2,3,a=>{let q=a[0].q,r,c=1;if(!q)return VA();r=Z(N(a[1]()));if(X(r))return r
if(a[2]){c=Z(N(a[2]()));if(X(c))return c}else if(q[1]==q[3]&&q[2]>q[0])c=r,r=1
return r<1||c<1?VA():r>q[3]-q[1]+1||c>q[2]-q[0]+1?E('#REF!'):V(q[0]+c-1,q[1]+r-1)}],
MATCH:[2,3,a=>{let v=a[0](),q=a[1].q,t=1,k;if(X(v))return v;if(v==null)return NA();if(!q)return VA()
if(a[2]){t=Z(N(a[2]()));if(X(t))return t;t=Math.sign(t)}
if(q[1]!=q[3]&&q[0]!=q[2])return NA();k=L(v,G(q),t);return k<0?NA():k+1}],
CONCAT:[0,99,a=>{let s='',t;for(let x of a)for(let v of x.q?G(x.q):[x()]){t=S(v);if(X(t))return t;s+=t}return s}],
LEFT:[1,2,a=>LR(a,1)],RIGHT:[1,2,a=>LR(a,0)],
LEN:[1,1,a=>(a=S(a[0]()),X(a)?a:a.length)],
DATE:[3,3,a=>{let p=[],x;for(x of a){x=Z(N(x()));if(X(x))return x;p.push(x)}
if(p[0]<1900||p[0]>9999)return NM();x=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return x>=61&&x<=2958465?x:NM()}],
YEAR:[1,1,a=>DT(a[0](),0)],MONTH:[1,1,a=>DT(a[0](),1)],DAY:[1,1,a=>DT(a[0](),2)]}
const BIN=(p,a,b)=>{let x,y,o
if(p=='&')return x=S(a),X(x)?x:(y=S(b),X(y)?y:x+y)
if(/[=<>]/.test(p)){if(X(a))return a;if(X(b))return b;o=Q(a,b)
return p=='='?!o:p=='<>'?!!o:p=='<'?o<0:p=='>'?o>0:p=='<='?o<=0:o>=0}
x=N(a);if(X(x))return x;y=N(b);if(X(y))return y
return p=='+'?Fn(x+y):p=='-'?Fn(x-y):p=='*'?Fn(x*y):p=='/'?y?Fn(x/y):E('#DIV/0!'):x==0&&y==0?NM():x==0&&y<0?E('#DIV/0!'):Fn(x**y)}
// formula text -> closure; D collects every rectangle it names
const P=(s,D)=>{let t=[...s.matchAll(T)],i=0,o=v=>t[i]?.[5]==v,
bn=(n,ops)=>()=>{let a=n(),p,b;while(t[i]&&ops.includes(t[i][5])){p=t[i++][5];b=n();a=((p,a,b)=>()=>BIN(p,a(),b()))(p,a,b)}return a},
pr=()=>{let k=t[i++],f,w,a=[]
if(k[1])return()=>+k[1]
if(k[2])return w=k[2].slice(1,-1).replaceAll('""','"'),()=>w
if(k[3]){let[p,q=p]=k[3].replaceAll('$','').split(':').map(z=>[z.charCodeAt()-64,+z.slice(1)]),r=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]
D.push(r);f=p==q?()=>V(p[0],p[1]):VA;f=f.bind();f.q=r;return f}
if(k[4]){w=k[4].toUpperCase();if(o('(')){i++;if(!o(')')){a.push(cm());while(o(','))i++,a.push(cm())}i++
f=F[w];return!f?()=>E('#NAME?'):a.length<f[0]||a.length>f[1]?VA:()=>f[2](a)}
return w=='TRUE'?()=>!0:w=='FALSE'?()=>!1:()=>E('#NAME?')}
f=cm();i++;return f},
un=()=>{if(o('-')||o('+')){let p=t[i++][5],a=un();return p=='+'?()=>a():()=>(a=N(a()),X(a)?a:a?-a:0)}return pr()},
pc=()=>{let a=un();while(o('%'))i++,a=(a=>()=>(a=N(a()),X(a)?a:a/100))(a);return a},
cm=bn(bn(bn(bn(bn(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>='])
return cm()}
for(const id of RD(I).sort()){C={};let fs=[]
for(const l of RF(I+'/'+id+'/workbook.txt','utf8').split('\n')){if(!l)continue
let[r,s]=l.split('\t'),x={n:r,c:r.charCodeAt()-64,r:+r.slice(1)}
if(s[0]=='=')x.D=[],x.f=P(s.slice(1),x.D),fs.push(x)
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s
C[r]=x}
for(const x of fs)x.g=fs.filter(y=>x.D.some(([a,b,c,d])=>y.c>=a&&y.c<=c&&y.r>=b&&y.r<=d))
for(const x of fs){let s=[...x.g],seen=new Set,y;while(s.length)if((y=s.pop())==x){x.z=1;break}else if(!seen.has(y))seen.add(y),s.push(...y.g)}
MD(O+'/'+id,{recursive:true})
WF(O+'/'+id+'/values.txt',fs.map(x=>{let v=V(x.c,x.r);return x.n+'\t'+(X(v)?v.e:ty(v)=='boolean'?v?'TRUE':'FALSE':ty(v)=='string'?JSON.stringify(v):String(v||0))+'\n'}).join(''))}
