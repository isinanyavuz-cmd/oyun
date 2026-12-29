/* Mercan Koyu */
module.exports = require('./bolum-yol')(14, 'mercan', {
  tahta: 'panosuna', kim: ['Paytak', 'Kandil', 'Buğu'],
  denetim: `(()=>{const f=Y.rnd(9);for(const n of Y.MOZAIK.asama)for(let i=0;i<12;i++){const v=Y.MOZAIK.kur(n,f),c=Y.MOZAIK.coz(v);if(c.length!==n)return'mozaik';let a=v;c.forEach(h=>{a=Y.MOZAIK.kaydir(a,h)});if(!Y.MOZAIK.bitti(a))return'mozaik çözüm'}for(const q of Y.AKINTI.asama)for(let i=0;i<8;i++){const a=Y.AKINTI.kur(q,f),c=Y.AKINTI.coz(a);if(c.length!==q.n)return'akıntı';let p=a.b;c.forEach(d=>{p=Y.AKINTI.kay(a,p,d)});if(p.join()!==a.h.join())return'akıntı çözüm'}for(const n of Y.INCI.asama){const v=Y.INCI.kur(n,f);if(v.length!==n||v.some(x=>v.filter(y=>y===x).length!==2))return'inci'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const c=K.yil.MOZAIK.coz(T.mv());return c.length?[T.AL[c[0]].x,T.AL[c[0]].z+.1,'kaydır']:null}`, bekle: 8 },
    { hamle: `(T,q)=>{if(T.kyn()>0)return null;const c=K.yil.AKINTI.coz(T.aq(),T.ap());if(!c||!c.length)return null;const l=T.BL[c[0]];return[l.x,l.z+.1,'akıt']}`, bekle: 14 },
    { hamle: `(T,q)=>{if(T.ibek()>0)return null;const v=T.iv(),a=T.ia(),b=T.ib();window.YN=window.YN||{};let i;if(a.length){i=v.findIndex((x,j)=>j!==a[0]&&x===v[a[0]]);if(!YN['i'+q.b]){YN['i'+q.b]=1;i=v.findIndex((x,j)=>!b.has(j)&&x!==v[a[0]])}}else i=v.findIndex((x,j)=>!b.has(j));return i<0?null:[T.is_[i].x,T.is_[i].z,'aç']}`, bekle: 24 },
    { her: `(T,q,git)=>{const h=q.hedef();if(!h)return;let x=h.x-g.p.x,z=h.z-g.p.z,l=Math.hypot(x,z)||1;x/=l;z/=l;let kac=0;for(const m of T.dn){if(!m.visible)continue;const a=g.p.x-m.position.x,b=g.p.z-m.position.z,d=Math.hypot(a,b);if(d<2.1){const w=(2.1-d)*1.8/d;x+=a*w;z+=b*w;x+=-b*w*.5;z+=a*w*.5}}const X=Math.max(T.sm[0]-7.2,Math.min(T.sm[0]+7.6,g.p.x+x)),Z=Math.max(T.sm[1]-5,Math.min(T.sm[1]+7.2,g.p.z+z));git(X,Z)}`, bekle: 130 }
  ]
});
