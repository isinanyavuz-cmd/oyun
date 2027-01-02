/* Mantar Ormanı */
module.exports = require('./bolum-yol')(34, 'mantar', {
  tahta: 'panosuna', kim: ['Puhu', 'Zerre', 'Diken'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<45;i++){const a=Y.CADIR.asama[i%3],q=Y.CADIR.kur(a,f);if(q.c.length!==a.k||q.m.length!==a.k||Y.CADIR.coz(q.m,q.n,q.s.join()).size!==1||q.c.some(c=>q.m.includes(c)||!Y.CADIR.kom(c,q.n).some(j=>q.m.includes(j))))return'çadır'}for(let i=0;i<60;i++){const a=Y.PAY.asama[i%3],L=Y.PAY.kur(a,f),y=Y.PAY.coz(L,a.k);if(L.length!==a.n||!y||L.some(v=>v<1||v>9))return'pay'}for(let i=0;i<60;i++){const q=Y.KAPI.kur(Y.KAPI.asama[i%3],f),y=Y.KAPI.coz(q);let v=q.b;y.forEach((j,s)=>{v=Y.KAPI.uy(v,q.R[s][j])});if(v!==q.h||v<10||v>99)return'kapı'}for(let i=0;i<24;i++){const q=Y.GOLF.kur(Y.GOLF.asama[i%3],f);if(q.m.length!==Y.GOLF.asama[i%3].k||q.y>4)return'golf'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq();if(a.b>0)return null;const f=a.c.find(i=>!a.q.c.includes(i)),i=f!==undefined?f:a.q.c.find(i=>!a.c.includes(i));if(i===undefined)return null;const[x,z]=T.aXZ(i);return[x,z,f!==undefined?'kaldır':'kur']}`, bekle: 14 },
    { her: `(T,q,git)=>{const b=T.bq();if(b.b>0||b.g>=b.q.R.length)return;const y=window.YK=window.YK||{n:0};const c=K.yil.KAPI.coz(b.q)[b.g],x=T.BX+(c-1)*T.BK;git(Math.abs(g.p.x-x)>.2?x:x,Math.abs(g.p.x-x)>.2?g.p.z:T.zR(b.g)-1,3.4)}`, bekle: 55 },
    { hamle: `(T,q)=>{const c=T.cq();if(c.b>0)return null;const h=K.yil.PAY.coz(c.L,c.k),i=c.y.findIndex((v,j)=>v!==h[j]);return i<0?null:[T.cMa[i].x,T.cMa[i].z,c.y[i]+1<c.k?'sepete koy':'Geri al']}`, bekle: 26 },
    { hamle: `(T,q)=>{const d=T.dq();if(d.g||d.b>0)return null;const c=K.yil.GOLF.coz(d.q,d.t.x,d.t.z),l=.6+(c.g-1)*.5;return[T.DX+d.t.x-Math.cos(c.e)*l,T.OD+d.t.z-Math.sin(c.e)*l,'Vur']}`, bekle: 60, tam: 1 }
  ]
});
