// node testler/gezegen/parca-birlestirme.test.js
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const c={};
vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../../gezegen/assets/parca-birlestirme.js'),'utf8'),c);
let checks=0;
for(let n=2;n<=6;n++)for(let id=0;id<n*n;id++){
  const x=id%n*100+50,y=Math.floor(id/n)*100+50;
  for(const dx of [-55,-40,0,40,55])for(const dy of [-55,-40,0,40,55]){
    assert.equal(c.puzzleDropIndex(n,id,x+dx,y+dy),id);checks++;
  }
  for(let j=0;j<n*n;j++)if(j!==id){
    assert.equal(c.puzzleDropIndex(n,id,j%n*100+50,Math.floor(j/n)*100+50),j);checks++;
  }
  assert.equal(c.puzzleDropIndex(n,id,-200,-200),-1);checks++;
}
// Run the actual pointer callbacks through a small DOM fixture with board
// and tray rendered at different scales. Capture the piece near its edge.
class Classes{
  constructor(){this.s=new Set()}
  add(k){this.s.add(k)} remove(k){this.s.delete(k)} contains(k){return this.s.has(k)}
}
function makeNode(){
  return {classList:new Classes(),style:{},dataset:{},setAttribute(){},animate(){},focus(){},isConnected:true};
}
for(const width of [160,280,360])for(const level of [0,1,2]){
  const n=2+level, size=n*100, scale=width/size, x0=16,y0=150;
  const slots=Array.from({length:n*n},(_,i)=>({...makeNode(),dataset:{slot:String(i)}}));
  const tray={children:[],append(b){this.children.push(b)},get firstElementChild(){return this.children[0]}};
  const frame={querySelector(s){if(s==='.guide')return slots.find(t=>t.classList.contains('guide'));
    const i=Number(s.match(/data-slot="(\d+)"/)[1]);
    return s.includes(':not')&&slots[i].classList.contains('locked')?null:slots[i];},
    querySelectorAll(){return slots},
    getScreenCTM(){return {a:scale,b:0,inverse(){return {a:1/scale,d:1/scale,e:-x0/scale,f:-y0/scale}}}}};
  const placed={}, feedback={};
  const stubs={current:0,level,order:[5],range:n=>Array.from({length:n},(_,i)=>i),shuffle:a=>a.slice().reverse(),question(){},tone(){},correct(){},missed:false,feedback,
    $:s=>({'.scene':frame,'.piece-tray':tray,'.placed':placed}[s]),
    DOMPoint:class{constructor(x,y){this.x=x;this.y=y}matrixTransform(m){return {x:this.x*m.a+m.e,y:this.y*m.d+m.f}}},
    document:{body:{},createElement(){const b=makeNode(),art={style:{},getBoundingClientRect(){return {left:22,top:460,width:74,height:74}}};
      b.firstElementChild=art;b.setPointerCapture=()=>{};b.remove=()=>{tray.children.splice(tray.children.indexOf(b),1);b.isConnected=false};return b}}
  };
  Object.assign(c,stubs);c.playRound();
  const b=tray.firstElementChild,id=Number(b.dataset.piece);
  const offsetX=27,offsetY=-22, spriteScale=scale*148/74;
  const ev=(x,y)=>({button:0,isPrimary:true,pointerId:7,currentTarget:b,clientX:x,clientY:y});
  const x=x0+(id%n*100+50)*scale,y=y0+(Math.floor(id/n)*100+50)*scale;
  // Move near target but release at a slightly different position: pointerup must recalculate.
  b.onpointerdown(ev(59+offsetX,497+offsetY));
  b.onpointermove(ev(x-2+offsetX*spriteScale,y+2+offsetY*spriteScale));
  b.onpointerup(ev(x+offsetX*spriteScale,y+offsetY*spriteScale));
  assert.equal(slots[id].classList.contains('locked'),true);
  assert.equal(placed.textContent,'1 / '+n*n+' parça');
  assert.equal(b.firstElementChild.style.transform,'');
  checks+=3;
  // Cancel must never lock any extra piece.
  const b2=tray.firstElementChild;
  b2.onpointerdown({...ev(59,497),currentTarget:b2});
  b2.onpointermove({...ev(100,200),currentTarget:b2});
  b2.onpointercancel();
  assert.equal(slots.filter(s=>s.classList.contains('locked')).length,1);checks++;
}
console.log(checks+' kontrol başarılı');
