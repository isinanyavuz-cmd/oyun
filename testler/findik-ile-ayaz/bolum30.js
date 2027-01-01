/* Mucitler Kasabası */
module.exports = require('./bolum-yol')(30, 'mucit', {
  tahta: 'ekranına', kim: ['Tünel', 'Bip', 'Teneke'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<60;i++){const q=Y.KAPI.kur(Y.KAPI.asama[i%3],f);if(!Y.KAPI.tamam(q,q.s)||Y.KAPI.tamam(q,q.b)||Y.KAPI.say(q)!==1)return'kapı'}for(let i=0;i<150;i++){const q=Y.KURAL.kur(Y.KURAL.asama[i%3],f);if(new Set(q.S).size!==4||!q.S.includes(q.d)||q.d!==q.x*q.c+q.e||Y.KURAL.cik(q,1)<1||q.S.some(v=>v<1)||!Y.KURAL.ad(q))return'kural'}for(let i=0;i<60;i++){const a=Y.PLAKA.asama[i%3],q=Y.PLAKA.kur(a,f);let c=0;for(let m=1;m<1<<q.P.length;m++)if(Y.PLAKA.birlik(q.P,m)===q.h)c++;if(c!==1||Y.PLAKA.birlik(q.P,q.s)!==q.h||q.P.length!==a.n)return'plaka'}for(const a of Y.TOP.asama){const L=Y.TOP.kur(a);if(L.length<12||L.length>32||L.some(q=>Math.abs(q.x)+.6>Y.TOP.W||q.z<Y.TOP.Z0||q.z>-1))return'top'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq();if(a.b>0)return null;const i=a.v.findIndex((v,i)=>v!==a.q.s[i]);return i<0?null:[T.aK[i].x,T.aK[i].z,'Kolu']}`, bekle: 8 },
    { hamle: `(T,q)=>{const b=T.bq(),w=window.YN=window.YN||{};if(b.b>0)return null;if(b.d.length<2){const i=b.d.length;return[T.bG[i].x,T.bG[i].z,'at']}let i=b.q.S.indexOf(b.q.d);if(q.b===0&&!w.b){w.b=1;i=(i+1)%4}return[T.bC[i].x,T.bC[i].z,'çıkar']}`, bekle: 80 },
    { hamle: `(T,q)=>{const c=T.cq(),w=window.YN=window.YN||{};if(c.b>0)return null;let i;if(q.b===0&&!w.c){w.c=1;i=[0,1,2,3,4].find(j=>!(c.q.s>>j&1))}else i=[0,1,2,3,4,5].find(j=>(c.m^c.q.s)>>j&1);return[T.cP[i].x,T.cP[i].z,'Plaka']}`, bekle: 10 },
    { her: `(T,q,git)=>{const d=T.dq(),b=d.b;let x=b.x;if(b.b>0){const t=(2.5-b.z)/b.b;x=b.x+b.a*t;while(Math.abs(x)>5)x=Math.sign(x)*10-x}const L=d.q.filter(k=>k.n>0);if(L.length&&b.b>0){const h=L[L.length-1],e=Math.max(-.9,Math.min(.9,(h.x-x)/(2.5-h.z)*1.05*(window.AC=(window.AC||.9)+.0007)));x-=e;if(window.AC>1.2)window.AC=.7}git(T.DX+Math.max(-4.3,Math.min(4.3,x)),T.DZ+4.2,3.4)}`, bekle: 260 }
  ]
});
