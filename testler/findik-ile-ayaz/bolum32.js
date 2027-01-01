/* Kuzey Işıkları */
module.exports = require('./bolum-yol')(32, 'kuzey', {
  tahta: 'levhasına', kim: ['Fenek', 'Paytak', 'Kral'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<60;i++){const a=Y.AKIS.asama[i%3],L=Y.AKIS.kur(a,f);if(L[0]!==0||L[a.n-1]!==a.n-1||Y.AKIS.tamam(L)||new Set(L).size!==a.n)return'akış'}for(let i=0;i<15;i++){const a=Y.GUNGECE.asama[i%3],q=Y.GUNGECE.kur(a,f);if(!Y.GUNGECE.tamam(q.s,q.n)||q.g.some((v,j)=>v&&v!==q.s[j])||Y.GUNGECE.say(q.g,q.n,2).c!==1||q.d>a.v+3)return'gün gece '+q.d}for(let i=0;i<30;i++){const a=Y.PENGU.asama[i%3];let g=Y.PENGU.kur(a,f);if(Y.PENGU.say(g)!==a.k+1)return'penguen sayısı';const h=Y.PENGU.coz(g);if(!h)return'penguen çözüm';h.forEach(m=>{g=Y.PENGU.oyna(g,m)});if(Y.PENGU.say(g)!==1)return'penguen'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq();if(a.b>0)return null;let i;if(a.s>=0)i=a.q.findIndex((v,j)=>j===a.q[a.s]);else i=a.q.findIndex((v,j)=>v!==j);return i<0?null:[T.aC[i].x,T.aC[i].z,a.s<0?'seç':'değiştir']}`, bekle: 12 },
    { hamle: `(T,q)=>{const b=T.bq();if(b.b>0)return null;const i=b.g.findIndex((v,j)=>v!==b.q.s[j]);if(i<0)return null;const[x,z]=T.bXZ(i);return[x,z,['Güneş','Ay','Boşalt'][b.g[i]]]}`, bekle: 22 },
    { hamle: `(T,q)=>{const c=T.cq(),w=window.YN=window.YN||{};if(c.b>0)return null;const h=K.yil.PENGU.coz(c.g);if(!h||!h.length)return null;const m=c.s>=0?h.find(m=>m[0]===c.s)||h[0]:h[0],i=c.s<0?m[0]:m[2];const[x,z]=T.cXZ(i);return[x,z,c.s<0?'seç':'zıplat']}`, bekle: 9 },
    { her: `(T,q,git)=>{const d=T.dq(),x=g.p.x-T.DX,z=g.p.z-T.OZ,D=d.d,w=window;w.HY=(w.HY||0)+1;if(D.z>.3){const h=(w.HY/90|0)%2?1.1:-1.1,a=h-D.x,b=-5.6-D.z,l=Math.hypot(a,b),tx=D.x-a/l*1.15,tz=D.z-b/l*1.15;if(w.VU>0){w.VU--;git(T.DX+D.x+a/l*.5,T.OZ+D.z+b/l*.5,4)}else if(z>D.z&&Math.hypot(x-tx,z-tz)<.3)w.VU=14;else if(z<D.z+.5)git(T.DX+tx+(x>D.x?.9:-.9),T.OZ+Math.min(4.9,tz+.2),4);else git(T.DX+tx,T.OZ+Math.min(4.9,tz),4)}else{w.VU=0;git(T.DX+D.x*.5,T.OZ+4.2,4)}}`, bekle: 200 }
  ]
});
