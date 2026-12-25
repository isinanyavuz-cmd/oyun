function playRound(){
  const n=level?6:4,width=n/2;
  const numbers=range(n).map(i=>i+1),digits=shuffle(numbers);
  // Satırları ikili, sütunları kutu genişliğine göre grupla.
  const axis=size=>shuffle(range(n/size)).flatMap(g=>shuffle(range(size).map(j=>g*size+j)));
  const rows=axis(2),cols=axis(width);
  const all=range(n*n);
  const row=i=>Math.floor(i/n), col=i=>i%n;
  const box=i=>Math.floor(row(i)/2)*2+Math.floor(col(i)/width);
  const related=(i,j)=>row(i)===row(j)||col(i)===col(j)||box(i)===box(j);
  const offset=r=>r%2*width+Math.floor(r/2);
  const answer=all.map(i=>digits[(offset(rows[row(i)])+cols[col(i)])%n]);
  const candidates=(grid,i)=>digits.filter(v=>!all.some(j=>related(i,j)&&grid[j]===v));
  function nextSingle(grid){
    return all.find(i=>!grid[i] && candidates(grid,i).length===1);
  }
  function solvable(grid){
    const copy=grid.slice();
    let i;
    while((i=nextSingle(copy))!==undefined)copy[i]=answer[i];
    return copy.every(Boolean);
  }
  // Sadece tek adaylı hücrelerle sonuna kadar çözülebilen tablolar kullan.
  const values=answer.slice();
  let holes=0;
  for(const i of shuffle(all)){
    values[i]=0;
    if(solvable(values))holes++;
    else values[i]=answer[i];
    if(holes>=[3,9,17][level]+current)break;
  }
  question('Mini Sudoku’yu tamamla.',`
    <div class="sudoku">
      ${all.map(i=>`<button data-pos="${i}"></button>`).join('')}
    </div>
    <div class="keypad">${numbers.map(v=>`<button data-value="${v}">${v}</button>`).join('')}</div>`,
    level?'Sarı kare için sayı seç. Her satır, sütun ve 2 × 3 kutuda 1’den 6’ya tüm sayılar birer kez olmalı.':
      'Sarı kare için sayı seç. Her satır, sütun ve kutuda 1, 2, 3 ve 4 birer kez olmalı.');
  const cells=Array.from(board.querySelectorAll('.sudoku button'));
  const keys=Array.from(board.querySelectorAll('.keypad button'));
  let selected=nextSingle(values);
  function paint(){
    cells.forEach((cell,i)=>{
      const v=values[i];
      cell.textContent=v||'';
      cell.dataset.value=v;
      cell.disabled=Boolean(v);
      cell.setAttribute('aria-label',coordinates(i,n)+', '+(v||'boş'));
      cell.classList.toggle('active',selected===i);
      cell.classList.remove('conflict');
    });
  }
  cells.forEach((cell,i)=>cell.onclick=()=>{
    selected=i;
    tone();
    paint();
  });
  keys.forEach((key,k)=>key.onclick=()=>{
    const v=k+1;
    if(v!==answer[selected]){
      const conflicts=all.filter(i=>values[i]===v&&related(i,selected));
      paint();
      conflicts.forEach(i=>cells[i].classList.add('conflict'));
      if(conflicts.length)retry('Bu sayı zaten var. İşaretli karelere bak.');
      else {
        const clue=nextSingle(values);
        if(clue!==undefined)cells[clue].classList.add('conflict');
        retry('Önce işaretli boş kareyi çöz. Oraya tek bir sayı gelebilir.');
      }
      return;
    }
    values[selected]=v;
    cells[selected].classList.add('entered');
    selected=nextSingle(values);
    paint();
    if(values.every(Boolean))correct('Her satır, sütun ve kutuda '+n+' farklı sayı var!');
    else progressTone();
  });
  paint();
}
