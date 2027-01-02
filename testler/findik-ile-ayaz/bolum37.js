/* Piramit Vadisi */
module.exports = require('./bolum-yol')(37, 'piramit', {
  tahta: 'tablete', kim: ['Satır', 'Tünel', 'Safran'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<45;i++){const q=Y.SIMGE.kur(Y.SIMGE.asama[i%3],f),S=Y.SIMGE.coz(q);if(S.length!==1||S[0].join()!==q.v.join())return'simge'}for(let i=0;i<45;i++){const a=Y.DEVIR.asama[i%3],q=Y.DEVIR.kur(a,f),y=Y.DEVIR.coz(q,q.s);if(!y||y.length<a.e||y.reduce((s,j)=>Y.DEVIR.git(s,Y.DEVIR.YON[j]),q.s).join()!==q.h.join())return'devir'}for(let i=0;i<60;i++){const q=Y.ONLUK.kur(Y.ONLUK.asama[i%3],f);if(q.v.some(v=>v<1||v>10)||!Y.ONLUK.coz(q.s,q.v))return'onluk'}for(let i=0;i<60;i++){const L=Y.YUVAR.kur(Y.YUVAR.asama[i%3],f);if(L.some((q,j)=>q.s>Y.YUVAR.boy(j)))return'yuvar'}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq();if(a.b>0)return null;const i=a.v.findIndex((v,j)=>v!==a.q.v[j]);if(i<0)return null;return[T.aD[i].position.x,T.aD[i].position.z,' yap']}`, bekle: 14 },
    { hamle: `(T,q)=>{const a=T.bq();if(a.a||a.b>0)return null;const D=K.yil.DEVIR,y=D.coz(a.q,a.s);if(!y.length)return null;const[x,z]=D.YON[y[0]];return[a.c[0]-x*(a.y[0]+.5),a.c[1]-z*(a.y[1]+.5),'devir']}`, bekle: 40 },
    { hamle: `(T,q)=>{const a=T.cq();if(a.b>0)return null;const v=a.v,y=(window.OY&&window.OY.k===v.join()?window.OY.y:(window.OY={k:v.join(),y:K.yil.ONLUK.coz(a.q.s,v)}).y);if(!y||!y.length)return null;const c=y[0],i=a.s===c[0]?c[1]:c[0],[x,z]=T.oXZ(i);return[x,z,'taşını']}`, bekle: 20 },
    { her: `(T,q,git)=>{const d=T.dq(),W=window.YN=window.YN||{n:0,a:1,k:null,t:0};W.n++;const c=d.L.sort((a,b)=>Math.hypot(a.x-d.t.x,a.z-d.t.z)-Math.hypot(b.x-d.t.x,b.z-d.t.z))[0];if(!c)return;if(W.k!==c){W.k=c;W.t=0}W.t++;const u=W.t%260;if(u===170)W.a=Math.random()*6.28;if(u>=170)git(T.DX+Math.cos(W.a)*4.6,T.OD+Math.sin(W.a)*3.8,3.4);else git(g.p.x+(c.x-d.t.x)*3,g.p.z+(c.z-d.t.z)*3,3.4);g.oda.oyun.sinirla&&g.oda.oyun.sinirla(g.p)}`, bekle: 200 }
  ]
});
