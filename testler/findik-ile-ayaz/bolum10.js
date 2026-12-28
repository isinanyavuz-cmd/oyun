/* Arı Vadisi */
module.exports = require('./bolum-yol')(10, 'cicek', {
  tahta: 'panosuna', kim: ['Buğu', 'Pul', 'Meltem'], ekYer: 'g.oda._t.uy.map((q,i)=>["çiçek "+i,q.x,q.z+.5])',
  denetim: `(()=>{const f=Y.rnd(9);for(const q of Y.PETEK.asama)for(let i=0;i<60;i++){const e=Y.PETEK.uret(q,f),c=Y.PETEK.coz(q,e.v);if(!c||c.join()!==e.t.join()||e.t.some(x=>x<1))return'petek'}for(const q of Y.TARIF.asama){const c=Y.TARIF.coz(q);if(!c||c.length!==q.hak)return'tarif '+JSON.stringify(c)}for(const q of Y.KEL.asama)if(Y.KEL.kur(q,f).filter(q.f).length!==q.n+1)return'kelebek';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const u=T.uy[q.b];return[u.x,u.z+.5,'uyandır']}`, bekle: 1 },
    { hamle: `(T,q)=>{const P=T.pt(),e=T.elde();window.YN=window.YN||{};const L=P.t.map((v,i)=>i).filter(i=>P.v[i]===null&&T.gz[i].v===null);if(!L.length)return null;let v=P.t[L[0]];if(!YN['p'+q.b]&&L.length===1){YN['p'+q.b]=e>=0?1:0;const k=P.havuz.findIndex((x,j)=>!T.hv[j].kul&&x!==v);if(e<0&&k>=0)return[T.hL[k].x,T.hL[k].z,'al']}if(e<0){const k=P.havuz.findIndex((x,j)=>!T.hv[j].kul&&x===v);return k<0?null:[T.hL[k].x,T.hL[k].z,'al']}return[T.gL[L[0]].x,T.gL[L[0]].z,'koy']}`, bekle: 24 },
    { hamle: `(T,q)=>{if(T.uc())return null;const c=K.yil.TARIF.coz(K.yil.TARIF.asama[q.b]),P=T.pr(),L=i=>[T.kL[i].x,T.kL[i].z+.3];window.YN=window.YN||{};if(!YN['t'+q.b]&&P.length===2){YN['t'+q.b]=1;return[...L(4),'uçur']}const i=P.findIndex((v,j)=>v!==c[j]);if(i>=0)return[...L(3),'sil'];return P.length<c.length?[...L(c[P.length]),['İleri','Sola','Sağa'][c[P.length]]]:[...L(4),'uçur']}`, bekle: 60 },
    { her: `(T,q,git)=>{const f=K.yil.KEL.asama[q.b].f,L=T.kb.filter(k=>f(k.t)&&!T.tut().includes(k)).sort((a,b)=>Math.hypot(a.x-g.p.x,a.z-g.p.z)-Math.hypot(b.x-g.p.x,b.z-g.p.z));if(L[0])git(L[0].x,L[0].z,3.6)}`, bekle: 60 }
  ]
});
