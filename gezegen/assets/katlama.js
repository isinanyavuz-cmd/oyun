function playRound(){
  const n=level===2?6:4;
  // 0,1 yatayda; 2,3 dikeyde katlama yönlerini belirler.
  const directions=level===0?[order[current]%4]:shuffle([randomInt(0,1),randomInt(2,3)]);
  const labels=['Sola','Sağa','Yukarı','Aşağı'];
  const marks=['←','→','↑','↓'];
  const cells=range(n*n);
  const col=i=>i%n,row=i=>Math.floor(i/n);
  const kept=(i,d)=>[col(i)<n/2,col(i)>=n/2,row(i)<n/2,row(i)>=n/2][d];
  const reflect=(i,d)=>d<2?row(i)*n+n-1-col(i):(n-1-row(i))*n+col(i);
  const folded=cells.filter(i=>directions.every(d=>kept(i,d)));
  const cuts=shuffle(folded).slice(0,level===2?2:1);
  let opened=cuts.slice();
  for(const d of [...directions].reverse())opened=opened.concat(opened.map(i=>reflect(i,d)));
  const preview=directions.map((d,k)=>{
    const final=k===directions.length-1;
    const diagram=cells.map(i=>{
      const paper=directions.slice(0,k+1).every(dir=>kept(i,dir));
      return `<i class="${paper?'paper':''}${final&&cuts.includes(i)?' hole':''}"></i>`;
    }).join('');
    return `<div><b>${k+1}. ${labels[d]} ${marks[d]}</b><div class="fold-preview">${diagram}</div></div>`;
  }).join('');
  const caption='Kâğıt katlandı ve işaretli yerlerden delindi. Açınca delikler hangi karelerde olur?';
  question('Kâğıdı zihninde aç.',`
    <div class="stage paper-desk" style="--n:${n}">
      <div class="folds">${preview}</div>
      <div class="open-paper">${cells.map(i=>`<button aria-label="${coordinates(i,n)}"></button>`).join('')}</div>
    </div>
    <span class="hole-count" aria-live="polite">0 / ${opened.length} delik</span>`,caption);
  let found=0;
  const buttons=Array.from(board.querySelectorAll('.open-paper button'));
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    if(!opened.includes(i)){
      const first=opened.find(j=>!buttons[j].disabled);
      wrong('Kat izinin iki yanındaki delikler birbirine eşit uzaklıkta. '+(row(first)+1)+'. satıra bak.',btn);
      return;
    }
    btn.disabled=true;
    btn.classList.add('hole');
    $('.hole-count').textContent=++found+' / '+opened.length+' delik';
    if(found===opened.length)correct('Hepsini buldun! Her katı açınca delik sayısı ikiye katlandı.');
    else progressTone();
  });
}
