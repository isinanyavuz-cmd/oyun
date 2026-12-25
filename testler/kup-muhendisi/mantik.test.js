const L=require('../../kup-muhendisi/logic.js'),A=require('assert');
A.equal(L.ALL.length,35);A.equal(L.GOOD.length,11);
console.log('kolay yanlış',L.BAD_EASY.length,'zor yanlış',L.BAD_HARD.length);
// bağımsız küp kapanma denetimi: 3B dönme ile yüz normalleri
function normals(cells){const has=new Map(cells.map((c,i)=>[String(c),i])),out=[];const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],neg=a=>a.map(v=>-v);
 (function go(c,r,u,v){const i=has.get(c+','+r);if(i===undefined||out[i])return;const n=cross(u,v);out[i]=n;
  // u: sağ, v: aşağı yönü; komşuya geçince normale doğru katla
  go(c+1,r,n,v);go(c-1,r,neg(n),v);go(c,r+1,u,n);go(c,r-1,u,neg(n));})(cells[0][0],cells[0][1],[1,0,0],[0,1,0]);
 return out.map(n=>n.map(v=>v+0).join());}
for(const c of L.ALL){const n=normals(c);A.equal(new Set(n).size===6,L.folds(c),JSON.stringify(c));
 if(L.folds(c)){const f=L.facesOf(c);for(let i=0;i<6;i++)for(let j=0;j<6;j++){const opp=n[i]===n[j].split(',').map(v=>-v+0).join();A.equal(opp,f[j]===L.opposite(f[i]))}}}
const stat={};let ms=0;
L.LEVELS.forEach((lv,li)=>{A.equal(lv.is.length,3);lv.is.forEach((t,ti)=>{let lo=1e9,hi=0;const t0=Date.now();
 for(let k=0;k<400;k++){const q=L.make(t);let v=q.answer;
  if(t.t==='build'){A(L.checkBuild(q,q.sol).ok);A(!L.checkBuild(q,L.empty(q.n)).ok);A(L.connected(q.sol));const m=L.minimal(q.sol);A(L.sameViews(L.views(m,q.H),q.views));A.equal(L.total(m),q.least);v=L.total(q.sol);if(q.budget)A.equal(v,q.budget);A(Math.max(...q.sol.flat())<=q.H)}
  if(t.t==='count'){let c=0;for(const col of q.h)for(const y of col)c+=y;A.equal(q.answer,t.missing?q.n*q.n*q.H-c:c);A.equal(q.layers.reduce((a,b)=>a+b),c);A(q.answer>0&&q.answer<100)}
  if(t.t==='net'){A.equal(q.nets.length,4);const g=q.nets.map(L.folds);A.equal(g.filter(x=>x===!t.odd).length,1);A.equal(g[q.answer],!t.odd);v=q.answer}
  if(t.t==='opposite'){A(q.choices.length===5&&q.choices.includes(q.answer)&&!q.choices.includes(q.ask));const f=L.facesOf(q.net);A.equal(f[q.marks.indexOf(q.ask)]^1,f[q.marks.indexOf(q.answer)])}
  lo=Math.min(lo,v);hi=Math.max(hi,v)}
 console.log(li+1,ti+1,t.t,t.missing?'eksik':'',lo+'..'+hi,((Date.now()-t0)/400).toFixed(2)+'ms');});});
// en az küp: kaba kuvvetle doğrula (3x3, H3)
for(let k=0;k<25;k++){const q=L.make({t:'build',n:3,H:3,min:6,max:13});let best=99;const want=JSON.stringify(q.views);
 for(let c=0;c<4**9;c++){let s=0,x=c;const h=[[],[],[]];for(let i=0;i<9;i++){const d=x&3;x>>=2;h[i/3|0][i%3]=d;s+=d}if(s<best&&JSON.stringify(L.views(h,3))===want)best=s}
 A.equal(best,q.least)}
console.log('TAMAM');
