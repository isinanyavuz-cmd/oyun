function playRound(){
  const n=3+level;
  const palette=shuffle(['#ff3869','#02bfa1','#188fff','#ffac00','#9c48ee']).slice(0,3+level);
  const edge=()=>randomInt(0,palette.length-1);
  // Ortak kenardaki iki yaprak da aynı renk numarasını kullanır.
  const vertical=range(n*(n+1)).map(edge);
  const horizontal=range(n*(n+1)).map(edge);
  const pieces=range(n*n).map(i=>{
    const r=Math.floor(i/n), j=i+r;
    return [horizontal[i],vertical[j+1],horizontal[i+n],vertical[j]];
  });
  const inner=range(n*n).filter(i=>i>=n && i<n*(n-1) && i%n>0 && i%n<n-1);
  // Satranç tahtasının tek renginden seçilen boşluklar birbirine kenardan değmez.
  const parity=i=>(Math.floor(i/n)+i%n)%2;
  const color=parity(pick(inner));
  const holes=shuffle(inner.filter(i=>parity(i)===color)).slice(0,1+level);
  const tile=values=>`<svg class="flower" viewBox="0 0 100 100" aria-hidden="true">
    ${values.map((v,i)=>`<g transform="rotate(${90*i} 50 50)">
      <path d="M31 0H69C69 20 58 35 50 42C42 35 31 20 31 0" fill="${palette[v]}"/>
      <path d="M37 6Q38 17 45 24" fill="none" stroke="#ffffff80" stroke-width="5" stroke-linecap="round"/></g>`).join('')}
    <circle cx="50" cy="50" r="9" fill="#643eb2"/></svg>`;
  const tiles=pieces.map((v,i)=>`<div>${holes.includes(i)?'?':tile(v)}</div>`).join('');
  question('Deseni tamamla.',`<div class="stage flower-stage">
    <div class="flowers" style="--n:${n}">${tiles}</div></div>`,
    'Sarı kare için parça seç. Birbirine değen yaprakların renkleri aynı olmalı.');
  const grid=$('.flowers');
  function ask(){
    const index=holes.shift(),place=grid.children[index],goal=pieces[index];
    place.classList.add('next-flower');
    const optionsList=shuffle([0,1,2,3]).slice(0,3).map(side=>{
      const copy=goal.slice();
      copy[side]=(copy[side]+randomInt(1,palette.length-1))%palette.length;
      if(!level)copy[(side+1)%4]=(copy[(side+1)%4]+1)%palette.length;
      return copy;
    });
    const controls=document.createElement('div');
    controls.className='choices petals';
    shuffle([goal,...optionsList]).forEach((v,i)=>{
      const key=document.createElement('button');
      key.setAttribute('aria-label',(i+1)+'. parça');
      key.innerHTML=tile(v);
      key.onclick=()=>{
        if(v!==goal){
          const side=v.findIndex((x,j)=>x!==goal[j]);
          wrong(['Üst','Sağ','Alt','Sol'][side]+' kenardaki renge tekrar bak.',key);
          return;
        }
        place.innerHTML=tile(goal);
        place.classList.remove('next-flower');
        place.classList.add('fitted');
        if(!holes.length)correct('Harika! Bütün yapraklar eşleşti.',key);
        else{controls.remove();progressTone();ask();}
      };
      controls.append(key);
    });
    board.append(controls);
  }
  ask();
}
