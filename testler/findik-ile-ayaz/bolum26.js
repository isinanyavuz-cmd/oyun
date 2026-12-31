/* Şövalye Kalesi */
module.exports = require('./bolum-yol')(26, 'sovalye', {
  tahta: 'Ferman', kim: ['Puhu', 'Gürül', 'Kral'],
  denetim: `(()=>{const f=Y.rnd(8);for(let i=0;i<40;i++){const a=Y.AT.asama[i%3],q=Y.AT.kur(a,f);let y=q.b;for(const h of q.h){const c=Y.AT.coz(q,y,h);if(!c)return'at';y=h}}for(let i=0;i<40;i++){const a=Y.NOBET.asama[i%3],q=Y.NOBET.kur(a,f),c=Y.NOBET.coz(q.n,q.S);if(!c||c.length!==a.n||!q.S.every(s=>c.includes(s)))return'nöbet'}for(let i=0;i<40;i++){const a=Y.ARMA.asama[i%3],P=Y.ARMA.kur(a,f);if(P.length!==a.n||!Y.ARMA.bul(P))return'arma'}if(Y.ARMA.boz([[0,0,0],[1,1,0],[2,2,0]])!==-1||Y.ARMA.boz([[0,0,0],[1,0,0],[2,1,0]])!==1)return'kural';return true})()`,
  oyun: [
    { hamle: `(T,q)=>{const a=T.aq();if(a.j||!a.h.length)return null;let b=null;for(const h of a.h){const c=K.yil.AT.coz(a.q,a.i,h);if(c&&(!b||c.length<b.length))b=c}return[...T.aX(b[0]),'çağır']}`, bekle: 40 },
    { hamle: `(T,q)=>{const b=T.bq(),N=K.yil.NOBET;window.YN=window.YN||{};if(q.b===0&&b.L.length===1&&!YN.n){YN.n=1;return[...T.bX((b.L[0]+1)%16),'koy']}for(const i of b.L)if(!b.S.includes(i)&&b.L.some(j=>N.gorur(b.n,i,j)))return[...T.bX(i),'geri']; const c=N.coz(b.n,b.L);if(!c){const i=b.L[b.L.length-1];return[...T.bX(i),'geri']}const i=c.find(i=>!b.L.includes(i));return i===undefined?null:[...T.bX(i),'koy']}`, bekle: 16 },
    { hamle: `(T,q)=>{const c=T.cq(),A=K.yil.ARMA;if(c.b>0)return null;window.YN=window.YN||{};if(q.b===0&&!YN.r){const n=c.P.length;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let d=b+1;d<n;d++)if(A.boz([c.P[a],c.P[b],c.P[d]])>=0){const i=[a,b,d].find(i=>!c.s.includes(i));if(c.s.length===2)YN.r=1;return[T.cC[i].x,T.cC[i].z,'seç']}}const h=A.bul(c.P),x=c.s.find(i=>!h.includes(i));const i=x!==undefined?x:h.find(i=>!c.s.includes(i));return[T.cC[i].x,T.cC[i].z,'']}`, bekle: 40 },
    { her: `(T,q,git)=>{const d=T.dq(),t=g.test.tus,N=['KeyW','KeyD','KeyS','KeyA'];N.forEach(k=>{delete t[k]});window.YK=window.YK||{};if(q.b===0&&!YK.a){if(d.c<=1)YK.a=1;return}const o=d.L.slice().sort((a,b)=>b.t-a.t)[0];if(!o)return;const h=o.e?(o.y+2)%4:o.y;if(d.y!==h)t[N[h]]=1}`, bekle: 120 }
  ]
});
