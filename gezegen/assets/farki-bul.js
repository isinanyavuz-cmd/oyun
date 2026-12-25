function playRound(){
  const cols=level?(level===1 && current<4?4:5):(current<3?3:current<6?4:5);
  const count=(current<2?1:current<5?2:3)+level;
  const ids=shuffle(range(animals.length)), total=cols*2;
  const turns=level===2?count-2:level===1?1:0;
  // Yalnızca yandan görünen canlıları ters çevir.
  const turned=shuffle(range(total).filter(i=>[0,1,3,6,8,10,11].includes(ids[i]))).slice(0,turns);
  const changed=shuffle(range(total).filter(i=>!turned.includes(i))).slice(0,count-turns);
  const right=ids.slice(0,total);
  changed.forEach((cell,i)=>right[cell]=ids[total+i] ?? ids[changed[0]]);
  changed.push(...turned);
  const reflected=range(total).map(()=>Math.random()<.5);
  const offset=range(total).map(()=>randomInt(-7,7));
  const scene=(arr,side)=>`<div class="reef tank-view" style="--cols:${cols}">`+
    arr.slice(0,total).map((id,i)=>`<button data-cell="${i}" aria-label="${side}, ${coordinates(i,cols)}, ${animals[id]}"
      style="--offset:${offset[i]}%">${animal(id,arr===right && turned.includes(i)?!reflected[i]:reflected[i])}</button>`).join('')+'</div>';
  question('İki resim arasındaki '+count+' farkı bul.',
    `<div class="aquariums">${scene(ids,'İlk resim')}${scene(right,'İkinci resim')}</div>
      <div class="pearls" aria-live="polite"></div>`,level?'Değişen ya da ters yöne dönen canlılara dokun.':'Değişen canlılara iki resimden birinde dokun.');
  let found=0;
  function status(){
    $('.pearls').textContent=found+' / '+count+' fark';
  }
  status();
  board.querySelectorAll('[data-cell]').forEach(button=>{
    const i=Number(button.dataset.cell);
    button.onclick=()=>{
      const match=changed.includes(i);
      board.querySelectorAll('[data-cell="'+i+'"]').forEach(cell=>{
        cell.disabled=true;
        cell.classList.add(match?'spotted':'same');
      });
      if(!match){
        const missing=changed.find(k=>!board.querySelector('[data-cell="'+k+'"]').disabled);
        retry('Bu ikisi aynı. '+(missing<cols?'Üst':'Alt')+' sıradaki canlıları karşılaştır.');
        return;
      }
      found++; status();
      if(found===count)correct('Hepsini yakaladın!'); else progressTone();
    };
  });
}
