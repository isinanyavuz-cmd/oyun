/* Kunduz Nehri */
module.exports = require('./bolum-yol')(25, 'kunduz', {
  tahta: 'defterine', kim: ['Usta', 'Paytak', 'Cırtlak'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<40;i++){const a=Y.KUTUK.asama[i%3],q=Y.KUTUK.kur(a,f),c=Y.KUTUK.coz(q,[]);if(!c||c.length!==a.n||q.L.reduce((x,y)=>x+y)!==a.r*a.u)return'kütük';let u=0;for(const i of c){if(u+q.L[i]>a.u)return'taştı';u=(u+q.L[i])%a.u}}for(const a of Y.KURBAGA.asama){const c=Y.KURBAGA.coz(Y.KURBAGA.kur(a),a);if(!c||c.length!==a[0]*a[1]+a[0]+a[1])return'kurbağa'}for(const a of Y.ISKAN.asama)if(2**a.h-1<a.n)return'iskandil';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq(),C=K.yil.KUTUK;if(a.z.length===a.L.length)return null;window.YN=window.YN||{};const u=a.u-a.z.reduce((x,i)=>x+a.L[i],0)%a.u;if(q.b===0&&!YN.k){const i=a.L.findIndex((w,i)=>!a.z.includes(i)&&w<=u&&!C.coz(a,a.z.concat(i)));if(i>=0){YN.k=1;return[T.aL[i].x,T.aL[i].z,'koy']}}const c=C.coz(a,a.z);return c?[T.aL[c[0]].x,T.aL[c[0]].z,'koy']:[...T.ag,'geri al']}`, bekle: 24 },
    { hamle: `(T,q)=>{const b=T.bq(),C=K.yil.KURBAGA,A=C.asama[q.b];if(b.h||C.bitti(b.L,A))return null;window.YN=window.YN||{};if(q.b===1&&!YN.f){const i=b.L.findIndex((_,i)=>C.git(b.L,i)>=0&&!C.coz(C.oyna(b.L,i),A));if(i>=0){YN.f=1;return[T.bX(i),T.bz,'']}}const c=C.coz(b.L,A);return c&&c.length?[T.bX(c[0]),T.bz,'']:[...T.bg,'Baştan']}`, bekle: 30 },
    { hamle: `(T,q)=>{const c=T.cq();if(c.b>0)return null;window.YN=window.YN||{};YN.i=YN.i||0;let i=(c.lo+c.hi)>>1;if(q.b===0&&YN.i<c.k){YN.i++;i=c.lo===c.h?c.hi:c.lo}return[...T.cX(i),'kulaç']}`, bekle: 60 },
    { her: `(T,q,git)=>{const d=T.dq();window.YS=window.YS||{};if(q.b===0&&!YS.a){const i=d.L.findIndex(s=>s>=0);if(i>=0&&d.e<0)return git(T.dPx((d.L[i]+1)%3),T.dp,4);if(i>=0&&g.p.z>T.dw+.1)return git(T.dDl[i].x,T.dw,4);if(i>=0)YS.a=1;return}if(d.e>=0&&d.L.includes(d.e)){const i=d.L.indexOf(d.e);return git(T.dDl[i].x,T.dw,4)}const s=d.L.find(s=>s>=0);if(s>=0){if(g.p.z<T.dp-1.2)return git(g.p.x+Math.sign(T.dPx(s)-g.p.x)*Math.min(1,Math.abs(T.dPx(s)-g.p.x)),Math.min(T.dp-1.1,g.p.z+1),4);if(Math.abs(g.p.x-T.dPx(s))>.2)return git(T.dPx(s),T.dp-1.1,4);git(T.dPx(s),T.dp,4)}}`, bekle: 120 }
  ]
});
