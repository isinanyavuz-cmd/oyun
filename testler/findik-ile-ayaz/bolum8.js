/* Altınkum Vahası */
module.exports = require('./bolum-yol')(8, 'col', {
  tahta: 'tahtasına', kim: ['Somun', 'Poyraz', 'Safran'],
  denetim: `Y.TESTI.asama.every(q=>Y.TESTI.coz(q))&&Y.AYNA.asama.every(q=>Y.AYNA.coz(q).length===1&&!Y.AYNA.tamam(q,[...q.bas].map(Number)))`,
  oyun: [
    { hamle: `(T,q)=>{const a=K.yil.IZ.asama[q.b];window.YN=window.YN||{};let i=a.hedef;if(!YN[q.b]){YN[q.b]=1;i=(i+1)%a.tur.length}const y=T.yig[i];return[y.x,y.z+.6,'kaz']}`, bekle: 2 },
    { hamle: `(T,q)=>{const a=K.yil.TESTI.asama[q.b],o=K.yil.TESTI.coz(a,T.td())[0],s=T.lv.sec-1,L=i=>[T.lv[i].x,T.lv[i].z+.2];if(!o)return null;if(s!==o[1])return s>=0?[...L(s+1),'bırak']:[...L(o[1]+1),'al'];return o[0]==='d'?[...L(0),'doldur']:o[0]==='b'?[...L(3),'boşalt']:[...L(o[2]+1),'dök']}`, bekle: 70 },
    { hamle: `(T,q)=>{const c=K.yil.AYNA.coz(K.yil.AYNA.asama[q.b])[0],i=c.findIndex((v,j)=>v!==T.am()[j]);return i<0?null:[T.aynaM[i].x,T.aynaM[i].z+.7,'çevir']}`, bekle: 24 },
    { her: `(T,q,git)=>{const K_=T.kuy(),L=T.dv.filter(d=>d.m.visible&&!K_.includes(d)).sort((a,b)=>Math.hypot(a.x-g.p.x,a.z-g.p.z)-Math.hypot(b.x-g.p.x,b.z-g.p.z)),h=L[0]||{x:T.KX,z:T.KZ+11.4};let a=Math.atan2(h.z-g.p.z,h.x-g.p.x);for(let n=0;n<14;n++){const e=a+(n%2?1:-1)*Math.ceil(n/2)*.42,x=g.p.x+Math.cos(e)*1.1,z=g.p.z+Math.sin(e)*1.1;if(!K_.slice(1).some(d=>Math.hypot(d.x-x,d.z-z)<1.05)){a=e;break}}git(g.p.x+Math.cos(a)*2,g.p.z+Math.sin(a)*2)}`, bekle: 330 }
  ]
});
