/* Film Stüdyosu */
module.exports = require('./bolum-yol')(36, 'film', {
  tahta: 'listesine', kim: ['Kral Topaç', 'Şef Vırak', 'Kıvılcım'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<200;i++){const q=Y.GORUS.kur(Y.GORUS.asama[i%3],f);if(new Set([0,1,2,3].map(c=>Y.GORUS.iz(q,c))).size!==4||new Set(q.y).size!==q.t.length)return'görüş'}for(let i=0;i<200;i++){const q=Y.KARE.kur(Y.KARE.asama[i%3],f);if(q.s.length!==4||new Set(q.s.map(String)).size!==4||q.s[q.c].join()!==Y.KARE.hucre(q,8).join())return'kare'}for(let i=0;i<60;i++){const a=Y.KUKLA.asama[i%3],q=Y.KUKLA.kur(a,f),y=Y.KUKLA.coz(q.a,q.b,q.k);if(!y||y.length<a.e||y.reduce((h,j)=>Y.KUKLA.oyna(j,h,q.k),q.a).join()!==q.b.join())return'kukla'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq();if(a.b>0)return null;const k=T.aKm[a.q.c];return[k[0],k[1],'kamera çekti']}`, bekle: 24 },
    { hamle: `(T,q)=>{const a=T.bq();if(a.b>0)return null;const k=T.bSec(a.q.c);return[k[0],k[1],'yapıştır']}`, bekle: 30 },
    { hamle: `(T,q)=>{const a=T.uq();if(a.b>0)return null;const y=K.yil.KUKLA.coz(a.h,a.q.b,a.q.k);if(!y.length)return null;const k=T.cLe[y[0]];return[k.position.x,k.position.z,'Kolu çek']}`, bekle: 30 },
    { her: `(T,q,git)=>{const d=T.dq();if(d.d>0)return;const m=d.h>0?d.m:25,A=Math.max(-2.4,Math.min(2.4,1.6*(m-d.x)-2.4*d.v));git(d.x-A/d.g,T.OD,5);g.oda.oyun.sinirla&&g.oda.oyun.sinirla(g.p)}`, bekle: 120 }
  ]
});
