/* Korsan Adası */
module.exports = require('./bolum-yol')(22, 'korsan', {
  tahta: 'haritaya', kim: ['Meltem', 'Mürekkep', 'Vırak'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<30;i++){const a=Y.PUSULA.asama[i%3],q=Y.PUSULA.kur(a,f);if(q.S.length!==a.k||q.S.some(s=>Y.PUSULA.son(q.n,q.B[s.b],s.L)!==s.h||q.B.includes(s.h)||s.L.some(l=>l[1]<1)))return'pusula'}for(let i=0;i<15;i++){const a=Y.IKIZ.asama[i%3],q=Y.IKIZ.kur(a,f),c=Y.IKIZ.coz(q,q.s);if(!c||c.length<a.a||c.length>a.b)return'ikiz'}for(let i=0;i<60;i++){const q=Y.SANDIK.kur(Y.SANDIK.asama[i%3],f);if(Y.SANDIK.coz(q).length!==1||Y.SANDIK.say(q.L,q.h)!==q.d)return'sandık'}for(let i=0;i<60;i++){const L=Y.TOP.kur(i%3,f);if(L.length!==Y.TOP.asama[i%3].k||L.some(q=>!Y.TOP.coz(q).length))return'top '+i%3+' '+L.length}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq(),s=a.q.S[a.i];if(!s)return null;window.YN=window.YN||{};let h=s.h;if(q.b===0&&!YN.p){YN.p=1;h=a.q.S[1].h}const[x,z]=T.aX(h);return[x,z,'kaz']}`, bekle: 16 },
    { her: `(T,q)=>{const u=g.test.tus;for(const a in u)delete u[a];if(T.bb()>0)return;const b=T.bq(),c=K.yil.IKIZ.coz(b,T.bs());if(c&&c.length)u['Key'+'WDSA'[c[0]]]=1}`, bekle: 60 },
    { hamle: `(T,q)=>{if(T.cb()>0)return null;const c=T.cq();window.YN=window.YN||{};let h=c.h;if(q.b===1&&!YN.s){YN.s=1;h=(h+1)%c.L.length}return[T.cs[h].x,T.cs[h].z+1.1,'sandığı']}`, bekle: 24 },
    { hamle: `(T,q)=>{const d=T.dq();if(!d.bos||!d.q)return null;window.YN=window.YN||{};if(q.b===0&&!YN.t){YN.t=1;const y=K.yil.TOP.coz(d.q);if(!y.some(c=>c[0]===d.a&&c[1]===d.g))return[T.dB[2].x,T.dB[2].z,'Ateşle']}const[a,b]=K.yil.TOP.coz(d.q)[0],i=d.a<a?0:d.a>a?1:d.g<b?3:d.g>b?4:2;return[T.dB[i].x,T.dB[i].z,'']}`, bekle: 60 }
  ]
});
