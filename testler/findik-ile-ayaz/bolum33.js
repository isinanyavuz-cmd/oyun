/* Halı Diyarı */
module.exports = require('./bolum-yol')(33, 'hali', {
  tahta: 'levhaya', kim: ['Kandil Dede', 'Zıpır', 'Aşçı'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<60;i++){const q=Y.DUGUM.kur(Y.DUGUM.asama[i%3],f);if(Y.DUGUM.kotu(q.y,q.p.map((_,j)=>j),q.ip).some(Boolean)||!Y.DUGUM.kotu(q.y,q.p,q.ip).some(Boolean))return'düğüm'}for(let i=0;i<24;i++){const a=Y.KAYDIR.asama[i%3];let g=Y.KAYDIR.kur(a,f);Y.KAYDIR.coz(g,a.h).forEach(h=>{g=Y.KAYDIR.oyna(g,h)});if(g.join()!==a.h.join())return'kaydır'}for(let i=0;i<90;i++){const a=Y.DOKU.asama[i%3],q=Y.DOKU.kur(a,f);if(q.yol.length!==a.n*a.m-a.k||new Set(q.yol).size!==q.yol.length||q.yol.some((v,j)=>j&&!Y.DOKU.komsu(q.yol[j-1],a.n,a.m).includes(v)))return'doku'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq(),P=a.q.p;if(a.b>0)return null;let i=a.s>=0?P[a.s]:P.findIndex((v,j)=>v!==j);if(a.s>=0&&i===a.s)i=a.s;return i<0?null:[T.aC[i].x,T.aC[i].z,a.s<0?'seç':a.s===i?'bırak':'değiştir']}`, bekle: 16 },
    { hamle: `(T,q)=>{const b=T.bq();if(b.b>0||b.u<1)return null;const h=K.yil.KAYDIR.coz(b.g,b.h);if(!h||!h.length)return null;const[x,z]=T.bDug[h[0]];return[x,z,'kaydır']}`, bekle: 9 },
    { her: `(T,q,git)=>{const c=T.cq();if(c.b>0)return;const j=c.y.length;if(j>=c.q.yol.length)return;const s=T.cXZ(c.y[j-1]),n=T.cXZ(c.q.yol[j]),dx=n[0]-s[0],dz=n[1]-s[1],x=g.p.x,z=g.p.z;if(dx?Math.abs(z-s[1])>.12:Math.abs(x-s[0])>.12)git(dx?x:s[0],dx?s[1]:z,3);else git(n[0],n[1],3);g.oda.oyun.sinirla(g.p)}`, bekle: 70 },
    { her: `(T,q,git)=>{const L=T.dq().filter(o=>o.e>0&&!o.k).sort((a,b)=>Math.hypot(a.x-g.p.x,a.z-g.p.z)-Math.hypot(b.x-g.p.x,b.z-g.p.z)),k=T.dq().find(o=>o.e>0&&o.k&&Math.hypot(o.x-g.p.x,o.z-g.p.z)<1.5);if(L[0]){let{x,z}=L[0];if(k){x+=(g.p.x-k.x)*2;z+=(g.p.z-k.z)*2}git(x,z,4)}}`, bekle: 150 }
  ]
});
