/* Rüya Ülkesi */
module.exports = require('./bolum-yol')(35, 'ruya', {
  tahta: 'defterine', kim: ['Fenek', 'Buğu Hala', 'Poyraz'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<45;i++){const a=Y.GECIT.asama[i%3],q=Y.GECIT.kur(a,f),y=Y.GECIT.coz(q);if(!y||y.length!==q.n||q.kapi.length!==a.k||q.yas.length!==a.y||q.yas.includes(q.son)||q.yas.includes(0)||q.son===0)return'geçit'}for(let i=0;i<30;i++){const q=Y.KULE.kur(Y.KULE.asama[i%3],f),S=Y.KULE.coz(q);if(S.length!==1||S[0].join()!==q.c.join())return'kule'}for(let i=0;i<60;i++){const a=Y.FARK.asama[i%3],q=Y.FARK.kur(a,f),d=q.a.map((v,j)=>v!==q.b[j]?j:-1).filter(j=>j>=0);if(d.join()!==q.c.join()||d.length!==a.k||q.b.some(v=>v<-1||v>23))return'fark'}if(!Y.ILMEK.icinde([[0,0],[4,0],[4,4],[0,4]],2,2)||Y.ILMEK.icinde([[0,0],[4,0],[4,4],[0,4]],5,2))return'ilmek';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.gq();if(a.b>0)return null;const y=K.yil.GECIT.coz(a.q,a.o,a.m);if(!y||!y.length)return null;const d=T.gK(y[0],a.o);return[d.position.x,d.position.z,'kapıdan geç']}`, bekle: 14 },
    { hamle: `(T,q)=>{const a=T.kq();if(a.b>0)return null;const i=a.v.findIndex((v,j)=>v!==a.q.c[j]);if(i<0)return null;const[x,z]=T.bXZ(i);return[x,z,'Yastık']}`, bekle: 14 },
    { hamle: `(T,q)=>{const a=T.fq();if(a.t>0)return null;const i=a.q.c.find(i=>!a.b.includes(i));if(i===undefined)return null;const[x,z]=T.cXZ(i);return[x,z,'değişmiş']}`, bekle: 14 },
    { her: `(T,q,git)=>{const c=T.dq().find(b=>b.v);if(!c)return;const a=Math.atan2(g.p.z-c.z,g.p.x-c.x)+.6;git(c.x+Math.cos(a)*1.6,c.z+Math.sin(a)*1.6,3.6);g.oda.oyun.sinirla&&g.oda.oyun.sinirla(g.p)}`, bekle: 200 }
  ]
});
