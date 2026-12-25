function playRound(){
  const length=3+Number(current>=4);
  const ids=shuffle(range(tokens.length)).slice(0,4+level);
  const digits=level===0?shuffle(range(10)).slice(0,4):shuffle(range(ids.length).map(i=>i+1));
  const key=ids.map((id,i)=>`<span>${gem(id)}<b>${digits[i]}</b></span>`).join('');
  const sums=[],differences=[];
  ids.forEach((a,i)=>ids.forEach((b,j)=>{
    const x=digits[i],y=digits[j];
    if(x+y<=9)sums.push([a,'+',b,x+y]);
    if(x>y)differences.push([a,'−',b,x-y]);
  }));
  const formulas=shuffle(ids).slice(0,length).map((id,i)=>{
    if(!level)return [id,'',null,digits[ids.indexOf(id)]];
    const pool=level===2 && (i+current)%2?differences:sums;
    return pool.splice(randomInt(0,pool.length-1),1)[0];
  });
  const slots=formulas.map(([a,op,b])=>`<div class="pin-place">
    <div class="pin-clue">${gem(a)}${op?op+gem(b):''}</div><b>?</b></div>`).join('');
  question('Kilit hangi şifreyle açılır?',`
    <div class="stage vault">
      <div class="legend">${key}</div>
      <div class="lock"><i></i><b></b></div>
      <div class="pin-row">${slots}</div>
    </div>
    <div class="pin-pad">${[1,2,3,4,5,6,7,8,9,0].map(d=>`<button data-digit="${d}">${d}</button>`).join('')}</div>`,
    level?'Üstteki şekillerin değerlerini kullan. Her işlemin sonucunu sırayla gir.':
      'Üstteki şekillere bak. Kilitteki şekillerin sayılarını soldan sağa gir.');
  const boxes=Array.from(board.querySelectorAll('.pin-place'));
  let index=0;
  boxes[0].classList.add('active');
  board.querySelectorAll('.pin-pad button').forEach(key=>key.onclick=()=>{
    const [a,op,b,answer]=formulas[index];
    if(Number(key.dataset.digit)!==answer){
      const first=digits[ids.indexOf(a)];
      retry(tokens[a]+' = '+first+'. '+(op?
        tokens[b]+' = '+digits[ids.indexOf(b)]+'. '+(op==='+'?'İki sayıyı topla.':'İkincisini ilkinden çıkar.'):
        'Sarı kutuya bu rakamı gir.'));
      return;
    }
    boxes[index].querySelector('b').textContent=answer;
    boxes[index].classList.replace('active','entered');
    index++;
    if(index===length){
      $('.lock').classList.add('unlocked');
      correct('Kilidi açtın! Şifre '+formulas.map(f=>f[3]).join('')+'.');
    }else{
      boxes[index].classList.add('active');
      progressTone();
    }
  });
}
document.addEventListener('keydown',event=>{
  if(!event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat && /^[0-9]$/.test(event.key)){
    document.querySelector('.pin-pad [data-digit="'+event.key+'"]')?.click();
  }
});
