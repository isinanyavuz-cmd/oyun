/* Kristal Mağara */
module.exports = require('./bolum-yol')(9, 'kristal', {
  tahta: 'panosuna', kim: ['Kral', 'Kıvılcım', 'Kandil'],
  denetim: `Y.MAKAS.asama.every(q=>Y.MAKAS.coz(q)&&!Y.MAKAS.tamam(q,Array(Y.MAKAS.n(q.r)).fill(0)))&&Y.BOYA.asama.every(q=>!Y.BOYA.tamam(q,q.r.map(()=>0),q.c.map(()=>0)))`,
  oyun: [
    { hamle: `(T,q)=>{const a=K.yil.KAZI.asama[q.b];window.YN=window.YN||{};let L=T.gizli().filter(i=>!T.kr[i].ac),i=L[0];const bos=T.kr.findIndex((c,j)=>c.var&&!c.ac&&!T.gizli().includes(j));if(q.b===0&&!YN.k){i=bos;if(q.o.kalan===0||T.kr.filter(c=>c.ac).length>=5)YN.k=1}else if(T.kr.filter(c=>c.ac).length<4&&q.b)i=bos;return i>=0?[T.kr[i].x,T.kr[i].z+.1,'kır']:null}`, bekle: 28 },
    { hamle: `(T,q)=>{if(T.gec())return null;const c=K.yil.MAKAS.coz(K.yil.MAKAS.asama[q.b]);window.YN=window.YN||{};if(!YN['m'+q.b]){YN['m'+q.b]=1;return[...T.kol,'Kolu']}const i=c.findIndex((v,j)=>v!==T.mk()[j]);return i<0?[...T.kol,'Kolu']:[T.mkM[i].x,T.mkM[i].z+.2,'Makası']}`, bekle: 60 },
    { hamle: `(T,q)=>{const a=K.yil.BOYA.asama[q.b],L=T.bL,i=L.findIndex((o,i)=>o.var&&o.v!==(i<3?a.r:a.c)[i%3]);return i<0?null:[L[i].x+(i<3?.7:.2),L[i].z+(i<3?.1:.8),'Rengi']}`, bekle: 12 },
    { her: `(T,q,git)=>{const s=T.sor();window.YN=window.YN||{};if(!window.DM){window.DM=1;g.dumen=()=>window.DU||0}let h=s?s.d:1;if(s&&!YN.a){h=(h+1)%3;if(s.z>g.p.z-.5)YN.a=1}const e=h-T.serit();window.DU=window.DU?0:Math.sign(e)}`, bekle: 170 }
  ]
});
