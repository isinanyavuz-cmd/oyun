/* Dumanlı Dağ */
module.exports = require('./bolum-yol')(20, 'dino', {
  tahta: 'taşa', kim: ['Fenek', 'Paytak', 'Vızıl'],
  denetim: `(()=>{const f=Y.rnd(8),Z=Y.KAZI,L=Y.TASYOL;for(let i=0;i<18;i++){const n=Z.asama[i%3],q=Z.kur(n,f),b=Array(n*n).fill(-1);while(Z.ilerlet(q,b));if(b.join()!==q.g.join())return'kazı'}for(let i=0;i<30;i++){const q=L.asama[i%3],y=L.kur(q,f);if(y.length!==q.n||new Set(y).size!==q.n||y[0]<q.w*(q.h-1)||y[y.length-1]>=q.w)return'yol';for(let j=1;j<y.length;j++){const d=Math.abs(y[j]-y[j-1]);if(d!==1&&d!==q.w)return'yol atlıyor'}}const K_=Y.KOSU,sure=2*K_.V0/K_.G,yuk=K_.V0*K_.V0/2/K_.G;if(yuk<1)return'alçak';for(const q of K_.asama)if(sure*q.h>7)return'zıplayış uzun';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{if(T.abek()>0)return null;const a=T.aq(),b=T.ab().slice();window.YN=window.YN||{};if(q.b===0&&(YN.kz||0)<3){YN.kz=(YN.kz||0)+1;const j=a.g.findIndex((x,i)=>!x&&b[i]<0);if(j>=0)return[T.aH[j].x,T.aH[j].z,'kaz']}const c=b.slice();while(K.yil.KAZI.ilerlet(a,c));const i=c.findIndex((x,i)=>x===1&&b[i]<0);return i<0?null:[T.aH[i].x,T.aH[i].z,'kaz']}`, bekle: 40 },
    { her: `(T,q,git)=>{const L=T.bL();window.YK=window.YK||{};if(q.b===0&&!YK.b){YK.n=(YK.n||0)+1;if(YK.n>520)YK.b=1;return}let i=0;L.forEach((o,j)=>{if(o.t/o.k<L[i].t/L[i].k)i=j});if(YK.i===undefined||!L[YK.i]||L[YK.i].t>.93)YK.i=i;const[x,z]=T.by(YK.i);git(x,z,3.5)}`, bekle: 200 },
    { her: `(T,q,git)=>{window.YT=window.YT||{};if(!T.cHal()){YT.i=0;if(YT.b)YT.y=1;return}const L=T.cL();if(q.b===0&&!YT.y){let i=0;while(L.includes(T.cw()-4+i))i++;const[x,z]=T.cX(T.cw()-4+i);YT.b=1;if(Math.abs(g.p.x-x)>.2&&g.p.z>T.bazi()-.4)git(x,T.bazi()+.3);else git(x,z);return}if(YT.i>=L.length)return git(g.p.x,T.sonz());const[x,z]=T.cX(L[YT.i]);if(!YT.i&&g.p.z>T.bazi()-.4&&Math.abs(g.p.x-x)>.15)return git(x,T.bazi()+.3);if(Math.hypot(g.p.x-x,g.p.z-z)<.2)YT.i++;else git(x,z)}`, bekle: 60 },
    { her: `(T,q)=>{const u=g.test.tus,h=K.yil.KOSU.asama[q.b].h;for(const a in u)delete u[a];window.YS=window.YS||0;const o=T.dL().find(o=>o.x>0&&!o.u);if(q.b===0&&YS<1){if(o&&o.x<.6)YS=1;return}if(o&&o.x<h*.4&&T.dy()<=0)u.KeyW=1}`, bekle: 150 }
  ]
});
