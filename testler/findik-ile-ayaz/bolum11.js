/* Yıldız Tepesi */
module.exports = require('./bolum-yol')(11, 'yildiz', {
  tahta: 'defterine', kim: ['Fenek', 'Tünel', 'Kandil'],
  denetim: `(()=>{const f=Y.rnd(5);for(const q of Y.TAKIM.asama){const c=Y.TAKIM.coz(q,[]);if(!c||c.length!==q.k.length+1)return'takım '+q.ad}for(const q of Y.HALKA.asama)for(let i=0;i<40;i++){const c=Y.HALKA.coz(q,Y.HALKA.kur(q,f));if(!c||c.length>9)return'halka'}for(const q of Y.EVRE.asama)for(let i=0;i<60;i++){const e=Y.EVRE.kur(q,f,3);if(e.c===3||e.L.some(x=>x<0||x>7))return'evre'}const n=k=>{let a=0;for(let x=-6.5;x<7;x++)for(let y=-6.5;y<7;y++)if(Math.hypot(x,y)<7&&Y.EVRE.isik(k,x,y,7))a++;return a},N=[0,1,2,3,4,5,6,7].map(n);if(N[0]||N[1]!==N[7]||N[2]!==N[6]||N[3]!==N[5]||!(N[1]>5&&N[1]<N[2]&&N[2]<N[3]&&N[3]<N[4]))return'ay '+N;return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const A=K.yil.TAKIM.asama[q.b],y=T.yol(),c=K.yil.TAKIM.coz(A,y);window.YN=window.YN||{};if(c){if(!YN['y'+q.b]&&y.length===2){YN['y'+q.b]=1;const s=T.ys[y[1]];return[s.x,s.z,'sil']}const s=T.ys[c[y.length]];return[s.x,s.z,y.length?'çiz':'başla']}const s=T.ys[y[y.length-1]];return[s.x,s.z,'sil']}`, bekle: 24 },
    { hamle: `(T,q)=>{if(T.bek()>0)return null;const c=K.yil.HALKA.coz(K.yil.HALKA.asama[q.b],T.hv());if(!c.length)return null;const i=c[0][0]*2+(c[0][1]>0?1:0);return[T.HL[i].x,T.HL[i].z+.3,'çevir']}`, bekle: 16 },
    { hamle: `(T,q)=>{if(T.eb()>0)return null;const e=T.eq();window.YN=window.YN||{};let i=e.c;if(!YN['e'+q.b]){YN['e'+q.b]=1;i=(e.c+3)%8}return[T.EL[i].x,T.EL[i].z+.1,'koy']}`, bekle: 16 },
    { her: `(T,q)=>{const [a,b,x,z]=T.hedef(),t=g.test.tus,k=(c,v)=>{if(v)t[c]=1;else delete t[c]},s=q.d?9:.3;k('ArrowRight',x-a>s);k('ArrowLeft',a-x>s);k('ArrowDown',z-b>s);k('ArrowUp',b-z>s)}`, bekle: 140 }
  ]
});
