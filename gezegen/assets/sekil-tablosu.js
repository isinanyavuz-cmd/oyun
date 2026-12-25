function playRound(){
  const n=3+level;
  const pieces=shuffle(range(tokens.length)).slice(0,n);
  const shift=pick(level===0?[1,-1]:level===1?[1,-1,2]:[1,-1,2,-2]);
  // Zor seviyede birinci ve ikinci kaydırma sırayla tekrarlanır.
  const steps=level===2?[shift,pick([1,-1,2,-2].filter(x=>Math.abs(x)!==Math.abs(shift)))]:[shift];
  const step=row=>steps[(row-1)%steps.length];
  const source=i=>{
    const row=Math.floor(i/n);
    return (row-1)*n+(i%n-step(row)+n)%n;
  };
  const table=pieces.slice();
  for(let i=n;i<n*n;i++) table.push(table[source(i)]);

  // Örnek satırlar her zaman tam, oynanan her satırda en az bir şekil görünür.
  const blanks=[[1,1,1,1,2,2,2,2],[2,2,2,3,3,3,4,4],[4,4,5,5,6,6,7,8]][level][current];
  const holes=[];
  for(let row=n-2;row<n;row++){
    const amount=row===n-1?Math.ceil(blanks/2):Math.floor(blanks/2);
    for(const col of shuffle(range(n)).slice(0,amount))holes.push(row*n+col);
  }
  holes.sort((a,b)=>a-b);
  const direction=d=>Math.abs(d)+' kare '+(d>0?'sağa':'sola');
  const instruction=[
    'Her satırda şekiller '+direction(shift)+' kayıyor. Sarı kareye gelecek şekli seç.',
    'İlk iki satırı karşılaştır. Her satırda aynı kaydırmayı yapıp sarı kareyi doldur.',
    'İlk üç satıra bak. İki farklı kaydırma sırayla tekrarlanıyor. Sarı kareyi doldur.'
  ][level];
  question('Tabloyu tamamla.',`
    <div class="mosaic-stage">
      <div class="mosaic" style="--side:${n}">
        ${table.map((id,i)=>holes.includes(i)?
          `<button data-index="${i}" aria-label="${coordinates(i,n)}, boş">?</button>`:
          `<div>${gem(id)}</div>`).join('')}
      </div>
    </div>
    <div class="shape-keys" style="--side:${n}">${shuffle(pieces).map(id=>
      `<button data-id="${id}">${gem(id)}</button>`).join('')}</div>`,instruction);

  const grid=$('.mosaic');
  const slots=Array.from(grid.querySelectorAll('button'));
  let selected;
  function select(slot){
    selected=slot;
    slots.forEach(b=>b.setAttribute('aria-pressed',b===selected));
    grid.querySelector('.guide')?.classList.remove('guide');
  }
  select(slots[0]);
  slots.forEach(slot=>slot.onclick=()=>{
    select(slot);
    progressTone();
  });
  board.querySelectorAll('.shape-keys button').forEach(key=>key.onclick=()=>{
    const pos=Number(selected.dataset.index);
    const id=Number(key.dataset.id);
    if(id!==table[pos]){
      // Önceki satırın ilgili karesi de boşsa en yakın dolu örneği bul.
      let prev=source(pos);
      while(!grid.children[prev].querySelector('img'))prev=source(prev);
      grid.children[prev].classList.add('guide');
      const hint=prev===source(pos)?'Üst satırdaki işaretli şekli '+direction(step(Math.floor(pos/n)))+' kaydır.':
        'İşaretli şekli izle. Önce '+direction(steps[0])+', sonra '+direction(steps[1]??steps[0])+' kaydır.';
      retry(hint+' Kenardan çıkan şekil diğer uçtan girer.');
      return;
    }
    selected.innerHTML=gem(id);
    selected.classList.add('placed-shape');
    selected.disabled=true;
    selected.setAttribute('aria-label',coordinates(pos,n)+', '+tokens[id]);
    select(slots.find(b=>!b.disabled));
    if(selected)progressTone();
    else {
      grid.classList.add('complete');
      correct('Tablo tamam! '+(level===2?'Sırayla '+steps.map(direction).join(' ve ')+' kaydırdın.':
        'Şekiller her satırda '+direction(shift)+' kaydı.'));
    }
  });
}
