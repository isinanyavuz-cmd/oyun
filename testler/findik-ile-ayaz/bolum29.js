/* Kâğıt Şehir */
module.exports = require('./bolum-yol')(29, 'kagit', {
  tahta: 'panosuna', kim: ['Mürekkep', 'Satır', 'Kıvılcım'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<90;i++){const a=Y.KATLA.asama[i%3],q=Y.KATLA.kur(a,f),J=q.S.map(s=>JSON.stringify(s));if(new Set(J).size!==4||J[q.h]!==JSON.stringify(Y.KATLA.ac(q.D,q.f))||q.S.some(s=>s.length>16||s.some(c=>c[0]<0||c[0]>5||c[1]<0||c[1]>5)))return'katla'}for(const a of Y.KUP.asama)for(const s of a.L){const C=Y.KUP.kare(s),N=Y.KUP.yon(C);if(C.length!==6||new Set(N.map(n=>n.join())).size!==6)return'küp '+s;for(let i=0;i<6;i++){const k=Y.KUP.kars(C,i);if(k<0||k===i||Y.KUP.kars(C,k)!==i)return'karşı '+s}}const C=Y.KUP.kare('.X../XXXX/.X..');if(Y.KUP.kars(C,0)!==5||Y.KUP.kars(C,1)!==3)return'karşı artı';for(let i=0;i<60;i++){const a=Y.SIFRE.asama[i%3],q=Y.SIFRE.kur(a,f);if(q.s.map(c=>Y.SIFRE.kay(c,q.y)).join('')!==q.w||q.H.length!==8||new Set(q.H).size!==8||[...q.w].some(c=>!q.H.includes(c)))return'şifre'}let k=0;for(let i=0;i<12;i++){const g=Array(30).fill(0);let s=1;while(!Y.DORT.kazan(g)&&g.some(v=>!v)){const x=s===1?Y.DORT.oyna(g,1,{d:4,s:0},f):Y.DORT.oyna(g,2,Y.DORT.asama[i%3],f);g[Y.DORT.yer(g,x)]=s;s=3-s}const c=Y.DORT.kazan(g);if(c&&g[c[0]]===1)k++}if(k<7)return'dörtlü '+k;return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq(),w=window.YN=window.YN||{};if(a.b>0)return null;let i=a.q.h;if(q.b===0&&!w.a){w.a=1;i=(i+1)%4}return[T.aL[i].x,T.aL[i].z+.5,'benzer']}`, bekle: 75 },
    { hamle: `(T,q)=>{const b=T.bq(),w=window.YN=window.YN||{};if(b.b>0)return null;let i=b.q.h;if(q.b===0&&!w.b){w.b=1;i=[0,1,2,3,4,5].find(j=>j!==b.q.h&&j!==b.q.s)}const P=T.bF[i].position;return[P.x,P.z,'gelir']}`, bekle: 60 },
    { hamle: `(T,q)=>{const c=T.cq(),w=window.YN=window.YN||{};if(c.b>0||c.n>=c.q.w.length)return null;let i=c.q.H.indexOf(c.q.w[c.n]);if(q.b===0&&!w.c){w.c=1;i=(i+1)%8}return[T.cL[i].x,T.cL[i].z,'yaz']}`, bekle: 14 },
    { hamle: `(T,q)=>{const d=T.dq();if(d.s!==1||d.b>0)return null;const x=K.yil.DORT.oyna(d.g,1,{d:5,s:0},Math.random);return[T.dO[x].position.x,T.dz+1.7,'Taşı']}`, bekle: 120 }
  ]
});
