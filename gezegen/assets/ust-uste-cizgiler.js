function playRound(){
  const n=3+level, steps=3+level*2+Number(current>3);
  const target=randomInt(0,n-1);
  const symbols=shuffle([1,2,3,4,5]);
  const lanes=range(n);
  const y=row=>row*80+40;
  const paths=range(n).map(i=>'M0 '+y(i));
  const firstOffset=Math.max(0,target-1)%2;
  // Her bölümde komşu yollar yer değiştirir. Beyaz dış çizgi geçişi belirginleştirir.
  for(let s=0;s<steps;s++){
    const next=lanes.slice();
    const offset=(s+firstOffset)%2;
    for(let i=offset;i<n-1;i+=2){
      if(s>0 && Math.random()<.19)continue;
      [next[i],next[i+1]]=[lanes[i+1],lanes[i]];
    }
    const width=480/steps;
    for(const line of range(n)){
      const from=y(lanes.indexOf(line)),to=y(next.indexOf(line));
      const x=s*width;
      paths[line]+=` C${x+width*.45} ${from} ${x+width*.55} ${to} ${x+width} ${to}`;
    }
    lanes.splice(0,n,...next);
  }
  const goal=lanes.indexOf(target);
  const art=shuffle(paths).map(d=>`<path d="${d}" stroke="#fff8ff" stroke-width="24"/>
    <path d="${d}" stroke="#7351d9" stroke-width="15"/>
    <path d="${d}" stroke="#b994ff" stroke-width="6" transform="translate(0 -2)"/>`).join('');
  question('Yıldız hangi şekle bağlı?',`<div class="stage cables" style="--n:${n}">
    <div class="starts">${range(n).map(i=>i===target?gem(0):'<i></i>').join('')}</div>
    <svg viewBox="0 0 480 ${n*80}" preserveAspectRatio="none" fill="none" stroke-linecap="round">${art}</svg>
    <div class="ends">${symbols.slice(0,n).map(id=>`<button>${gem(id)}</button>`).join('')}</div>
    </div>`,'Soldaki yıldızdan başla. Çizgiyi takip edip sağdaki şekle dokun.');
  const svg=$('.cables svg');
  const show=(line,color)=>svg.insertAdjacentHTML('beforeend',
    `<path d="${paths[line]}" pathLength="1" class="trace" stroke="${color}" stroke-width="13"/>`);
  board.querySelectorAll('.ends button').forEach((b,i)=>b.onclick=()=>{
    if(i===goal){
      show(target,'#00bf88');
      correct('Yıldızın yolu '+tokens[symbols[goal]]+' şekline çıkıyor!',b);
    }else{
      show(lanes[i],'#ff89a1');
      wrong('Bu yol başka bir noktadan geliyor. Kesişen çizgilerde kendi yolunda kal.',b);
    }
  });
}
