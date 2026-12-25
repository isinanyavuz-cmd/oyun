// Tuğlalar tepeden aşağıya numaralanır. Her tuğla altındaki iki tuğlanın toplamıdır.
const brickIndex=(row,col)=>row*(row+1)/2+col;
function brickSums(rows){
  return range(rows-1).flatMap(r=>range(r+1).map(c=>[brickIndex(r,c),brickIndex(r+1,c),brickIndex(r+1,c+1)]));
}
// Tepe = sol + 2 × orta + sağ. Üç katlı bir bölümün alt ortası böyle bulunur.
function brickBridges(rows){
  return range(Math.max(0,rows-2)).flatMap(r=>range(r+1).map(c=>
    [brickIndex(r,c),brickIndex(r+2,c),brickIndex(r+2,c+1),brickIndex(r+2,c+2)]));
}
function nextBrick(values,rows,bridges){
  for(const [top,left,right] of brickSums(rows)){
    const empty=[top,left,right].filter(i=>values[i]===null);
    if(empty.length!==1)continue;
    const index=empty[0];
    if(index===top)return {index,kind:'add',from:[left,right],value:values[left]+values[right]};
    const other=index===left?right:left;
    return {index,kind:'subtract',from:[top,other],value:values[top]-values[other]};
  }
  if(bridges)for(const [top,left,index,right] of brickBridges(rows)){
    if(values[index]===null && [top,left,right].every(i=>values[i]!==null))
      return {index,kind:'bridge',from:[top,left,right],value:(values[top]-values[left]-values[right])/2};
  }
  return null;
}
function brickSteps(values,rows,bridges){
  const copy=values.slice(), steps=[];
  let step;
  while((step=nextBrick(copy,rows,bridges))){copy[step.index]=step.value;steps.push(step);}
  return copy.includes(null)?null:steps;
}
function buildPyramid(level,round){
  const rows=level===0?3:4;
  const holes=[[2,2,2,3,3,3,3,3],[4,4,4,5,5,5,6,6],[5,5,5,5,6,6,6,6]][level][round];
  const [min,max]=[[1,5+round],[2,9+round],[3,12+round]][level];
  while(true){
    const answer=range(rows*(rows+1)/2).map(()=>0);
    range(rows).forEach(c=>answer[brickIndex(rows-1,c)]=randomInt(min,max));
    for(const [top,left,right] of brickSums(rows).reverse())answer[top]=answer[left]+answer[right];
    const values=answer.slice();
    let count=0;
    for(const i of shuffle(range(values.length))){
      if(count===holes)break;
      values[i]=null;
      if(brickSteps(values,rows,level===2))count++;
      else values[i]=answer[i];
    }
    const steps=brickSteps(values,rows,level===2);
    if(count<holes)continue;
    // Kolayda ilk üç tur yalnızca toplama. Zorda en az bir üç katlı adım var.
    if(level===0 && round<3 && steps.some(s=>s.kind!=='add'))continue;
    if((level===1 || level===0 && round>=3) && !steps.some(s=>s.kind==='subtract'))continue;
    if(level===2 && !steps.some(s=>s.kind==='bridge'))continue;
    return {rows,answer,values,steps};
  }
}

function playRound(){
  const {rows,values,steps}=buildPyramid(level,current);
  const bricks=range(rows).map(r=>`<div>${range(r+1).map(c=>{
    const v=values[brickIndex(r,c)];
    return `<span class="brick${v===null?' hollow':''}" data-row="${r}">${v??''}</span>`;
  }).join('')}</div>`).join('');
  question('Piramidi tamamla.',`<div class="stage pyramid-stage"><div class="pyramid" style="--rows:${rows}">${bricks}</div></div>`,
    'Her tuğla, altındaki iki tuğlanın toplamı. “?” yerine hangi sayı gelir?');
  const cells=board.querySelectorAll('.brick');
  let turn=0;
  function ask(){
    const {index,kind,from,value}=steps[turn], place=cells[index];
    const [a,b,c]=from.map(i=>values[i]);
    place.classList.add('asked');
    place.textContent='?';
    const near=new Set([value]);
    // Toplama ile çıkarmayı karıştırınca çıkan sonuç da seçenekler arasında olsun.
    if(kind==='subtract')near.add(a+b);
    if(kind==='bridge')near.add(a-b-c);
    if(kind==='add' && a!==b)near.add(Math.abs(a-b));
    for(const d of shuffle([1,-1,2,-2,3,-3,10,-10])){
      if(near.size>=4)break;
      if(value+d>0)near.add(value+d);
    }
    for(let d=4;near.size<4;d++)near.add(value+d);
    const hint={
      add:'Alttaki iki işaretli tuğlayı topla.',
      subtract:'Üstteki işaretli tuğladan yanındakini çıkar.',
      bridge:'Aranan sayı tepeye iki kez eklenir. Tepeden iki işaretli tuğlayı çıkar, kalanı ikiye böl.'
    }[kind];
    const rule={
      add:a+' + '+b+' = '+value,
      subtract:a+' − '+b+' = '+value,
      bridge:'('+a+' − '+b+' − '+c+') ÷ 2 = '+value
    }[kind];
    const keys=document.createElement('div');
    keys.className='choices brick-keys';
    shuffle([...near]).forEach(n=>{
      const key=document.createElement('button');
      key.textContent=n;
      key.onclick=()=>{
        if(n!==value){
          from.forEach(i=>cells[i].classList.add('source'));
          wrong(hint,key);
          return;
        }
        cells.forEach(cell=>cell.classList.remove('source'));
        values[index]=value;
        place.textContent=value;
        place.classList.remove('asked','hollow');
        place.classList.add('laid');
        if(++turn===steps.length)correct('Piramit tamam! Son adım: '+rule+'.',key);
        else{keys.remove();progressTone();ask();}
      };
      keys.append(key);
    });
    board.append(keys);
  }
  ask();
}
