/* Işıklı Panayır */
module.exports = require('./bolum-yol')(15, 'panayir', {
  tahta: 'panosuna', kim: ['Fenek', 'Safran', 'Tünel'],
  denetim: `(()=>{const f=Y.rnd(4);for(const q of Y.SEKER.asama){if(!Y.SEKER.iyi(q.n,q.en))return'ilk başlayan kazanamıyor';let n=q.n,s=0;while(n){n-=s%2?Y.SEKER.makine(n,q.en):Y.SEKER.iyi(n,q.en)||1;s++}if(s%2===0)return'şeker'}for(const n of Y.KARE.asama)for(let i=0;i<8;i++){const q=Y.KARE.kur(n,f);if(Y.KARE.bitti(q.v))return'kare';let v=q.v;Y.KARE.coz(v,q.s).forEach(([a,b])=>{v=Y.KARE.tak(v,a,b)});if(!Y.KARE.bitti(v)||q.s.length!==n)return'kare çözüm'}for(const q of Y.HEDEF.asama)for(let i=0;i<40;i++){const t=Y.HEDEF.kur(q,f),c=Y.HEDEF.coz(q.L,q.k,t);if(!c||c.length!==q.k||c.reduce((a,b)=>a+b,0)!==t)return'hedef'}for(const q of Y.BALON.asama)for(let i=0;i<60;i++)if(Y.BALON.sayi(q.k,1,f)%q.k||!(Y.BALON.sayi(q.k,0,f)%q.k))return'balon';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{if(T.ssira()||!T.sn())return null;const a=K.yil.SEKER.asama[q.b];window.YN=window.YN||{};let n=K.yil.SEKER.iyi(T.sn(),a.en)||1;if(q.b===0&&!YN.s&&T.sn()===a.n){YN.s=1;n=2}return[T.AL[n-1].x,T.AL[n-1].z+.1,'al']}`, bekle: 20 },
    { hamle: `(T,q)=>{const b=T.bq(),c=K.yil.KARE.coz(b.v,b.s);if(!c.length)return null;const i=T.BL.sec<0?c[0][0]:T.BL.sec===c[0][0]?c[0][1]:T.BL.sec===c[0][1]?c[0][0]:T.BL.sec;return[T.BL[i].x,T.BL[i].z+.1,'']}`, bekle: 9 },
    { hamle: `(T,q)=>{const c=T.cs();if(!c.bos||!c.k)return null;window.YN=window.YN||{};let i;if(!YN['t'+q.b]&&c.k===K.yil.HEDEF.asama[q.b].k-1){YN['t'+q.b]=1;i=c.L.length-1}else{const s=K.yil.HEDEF.coz(c.L,c.k,c.t);if(!s)return null;i=c.L.indexOf(s[0])}return[T.CL[i].x,T.CL[i].z,'hedefe at']}`, bekle: 20 },
    { hamle: `(T,q)=>{const a=K.yil.BALON.asama[q.b];window.YN=window.YN||{};const y=!YN['b'+q.b]&&T.dC.find(c=>c.t>.4&&c.t<a.sure-1&&c.n%a.k);if(y){YN['b'+q.b]=1;return[y.x,y.z+.5,'patlat']}const c=T.dC.find(c=>c.t>.4&&c.t<a.sure-1&&c.n%a.k===0);return c?[c.x,c.z+.5,'patlat']:null}`, bekle: 110 }
  ]
});
