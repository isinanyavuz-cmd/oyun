// Bir köşede tek bir işaret bulunması dört yansımanın farklı olmasını sağlar.
function mirrorCells(n,count,symbols){
  const cells=range(n*n).map(()=>null);
  const corners=[0,n-1,n*(n-1),n*n-1];
  const corner=pick(corners);
  cells[corner]=symbols[0];
  // 2 × 2 tabloda her kare köşedir. Orada kalan köşeler de kullanılır, şekiller tekrar etmez.
  const places=shuffle(range(n*n).filter(i=>n===2?i!==corner:!corners.includes(i)));
  for(let k=1;k<count;k++)cells[places[k-1]]=symbols[k%symbols.length];
  return cells;
}
function playRound(){
  const n=level+2;
  const horizontal=level>0 && current%2===1;
  const count=[2,4,7][level]+Number(current>=4);
  const symbols=shuffle(range(tokens.length));
  const cells=mirrorCells(n,count,symbols);
  function reflect(x,y){
    return range(n*n).map(i=>{
      const r=Math.floor(i/n),c=i%n;
      return cells[(y?n-1-r:r)*n+(x?n-1-c:c)];
    });
  }
  const goal=horizontal?2:1;
  const grids=[cells,reflect(true,false),reflect(false,true),reflect(true,true)];
  const style=['original','flip-x','flip-y','flip-both'];
  if(level===2){
    const copy=grids[goal].slice();
    const a=copy.indexOf(symbols[1]),b=copy.indexOf(symbols[3]);
    [copy[a],copy[b]]=[copy[b],copy[a]];
    grids[3]=copy;
    style[3]=style[goal];
  }
  const tile=i=>`<span class="glass-grid ${style[i]}" style="--n:${n}">${grids[i].map(v=>
    '<span>'+(v===null?'':gem(v))+'</span>').join('')}</span>`;
  question('Aynada ne görünür?',`<div class="stage glass-stage">
    <div class="mirror-board ${horizontal?'below':'beside'}">${tile(0)}<i></i></div>
    </div>`,horizontal?'Ayna altta. Üst ve alt yer değiştirir.':'Ayna sağda. Sağ ve sol yer değiştirir.');
  options(shuffle(range(4)),goal,'Doğru! Şekillerin aynaya uzaklığı değişmedi.',
    'Önce aynaya en yakın şekilleri bul. Sonra köşedeki şekli kontrol et.',tile,'reflections');
  board.querySelectorAll('.reflections button').forEach((btn,i)=>btn.setAttribute('aria-label',(i+1)+'. yansıma'));
}
