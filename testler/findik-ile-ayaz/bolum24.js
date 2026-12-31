/* Boya Vadisi */
module.exports = require('./bolum-yol')(24, 'boya', {
  tahta: 'tuvaline', kim: ['Zıpır', 'Teneke', 'Meltem'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<40;i++){const a=Y.HARITA.asama[i%3],q=Y.HARITA.kur(a,f),c=Y.HARITA.coz(q,q.sabit);if(!c||new Set(q.b).size!==a.n||c.some((x,i)=>!x||[...q.k[i]].some(j=>c[j]===x))||q.sabit.filter(x=>x).length!==a.s)return'harita'}for(let i=0;i<40;i++){const q=Y.TUVAL.kur(Y.TUVAL.asama[i%3],f);if(Y.TUVAL.don(q.h,q.n,4-q.d).join()!==q.g.join())return'tuval'}{const L=Y.TUVAL.don([1,1,1,0,0,0,0,0,0],3,1);if(L.join()!=='0,0,1,0,0,1,0,0,1')return'yön'}for(let i=0;i<24;i++){const q=Y.TASAN.kur(Y.TASAN.asama[i%3],f);let g=q.g,n=0;while(new Set(g).size>1&&n<99){g=Y.TASAN.boya(q,g,Y.TASAN.iyi(q,g));n++}if(n+3!==q.hak)return'taşan '+n}return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq(),R=T.aR(),c=K.yil.HARITA.coz(a,a.sabit);window.YN=window.YN||{};const yer=i=>[...T.aX(a.b.indexOf(i)),'yap'];if(q.b===0&&!YN.h){YN.h=1;const i=R.findIndex((x,i)=>!x&&[...a.k[i]].some(j=>R[j]));if(i>=0)return yer(i)}const i=R.findIndex((x,i)=>x!==c[i]);return i<0?null:yer(i)}`, bekle: 16 },
    { hamle: `(T,q)=>{const b=T.bq(),g=T.bg();window.YN=window.YN||{};if(q.b===0&&!YN.t){YN.t=1;const i=b.h.findIndex(x=>!x);return[...T.bXx(1,i),'boya']}const i=g.findIndex((x,i)=>x!==b.h[i]);return i<0?null:[...T.bXx(1,i),'']}`, bekle: 16 },
    { hamle: `(T,q)=>{const c=T.cq();if(c.b>0||c.d>.3||new Set(c.g).size===1)return null;window.YN=window.YN||{s:0};YN.s=YN.s||0;let i=K.yil.TASAN.iyi(c.q,c.g);if(q.b===0&&YN.s<c.q.hak){YN.s++;i=(c.g[0]+1)%2;if(i===c.g[0])i=1-i}return[T.cBx(i),T.cz,'Lekeyi']}`, bekle: 40 },
    { her: `(T,q,git)=>{const g_=T.dg(),X=i=>T.dX(i%8,i/8|0),uz=i=>{const[x,z]=X(i);return Math.hypot(x-g.p.x,z-g.p.z)};if(window.YT===undefined||g_[YT]||uz(YT)<.1){let e=1e9,n;const eski=window.YT;g_.forEach((c,i)=>{const u=uz(i);if(!c&&i!==eski&&u<e){e=u;n=i}});window.YT=n}if(window.YT!==undefined)git(...X(YT),4.2)}`, bekle: 90 }
  ]
});
