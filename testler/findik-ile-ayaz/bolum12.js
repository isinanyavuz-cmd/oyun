/* Çalgılar Limanı */
module.exports = require('./bolum-yol')(12, 'sarki', {
  tahta: 'panosuna', kim: ['Safran', 'Vızıl', 'Paytak'],
  denetim: `(()=>{const f=Y.rnd(3),n=Y.KULE.asama.map(v=>Y.KULE.coz(v).length);if(!(n[0]<n[1]&&n[1]<n[2]&&n[2]<14))return'kule '+n;for(let i=0;i<60;i++){const e=Y.EZGI.kur(f);if(Y.EZGI.asama.some((a,j)=>j&&a.f(e).join()===e.join()))return'ezgi'}for(const q of Y.ISIK.asama)for(let i=0;i<40;i++)if(Y.ISIK.coz(Y.ISIK.kur(q,f)).length!==q)return'ışık';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const v=T.dvv(),e=T.elde(),c=K.yil.KULE.coz(v)[0];if(!c)return null;window.YN=window.YN||{};if(e<0)return[T.DP[c[0]].x,T.DP[c[0]].z+2,'al'];if(!YN['k'+q.b]){const k=[0,1,2].find(d=>d!==v[e]&&!K.yil.KULE.olur(v,e,d));if(k!==undefined){YN['k'+q.b]=1;return[T.DP[k].x,T.DP[k].z+2,'koy']}}return[T.DP[c[1]].x,T.DP[c[1]].z+2,'koy']}`, bekle: 16 },
    { hamle: `(T,q)=>{if(T.cal())return null;const h=K.yil.EZGI.asama[q.b].f(T.ez()),b=T.be(),i=b.findIndex(x=>x<0);if(i<0)return null;window.YN=window.YN||{};let y=h[i];if(i===4&&!YN['e'+q.b]){YN['e'+q.b]=1;y=(y+1)%4}const l=T.NL[y*5+i];return[l.x,l.z+.1,'koy']}`, bekle: 16 },
    { hamle: `(T,q)=>{if(T.bk()>0)return null;const c=K.yil.ISIK.coz(T.li());if(!c.length)return null;const l=T.IL[c[0]];return[l.x,l.z+.3,'Işığı']}`, bekle: 6 },
    { her: `(T,q)=>{const s=T.rit(),A=K.yil.RITIM.asama[q.b].v,j=((Math.round(s.ru)%8)+8)%8;window.YN=window.YN||{};if(s.din)return;if(!YN['r'+q.b]){if(s.ru>5)YN['r'+q.b]=1;return}if(A.includes(j)&&!s.rv.has(j)&&Math.abs(s.ru-Math.round(s.ru))<.35){K.ui.kapandi=-9999;g.test.eylem()}}`, bekle: 260 }
  ]
});
