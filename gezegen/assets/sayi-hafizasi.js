function playRound(){
  const length=[
    [3,3,3,4,4,4,5,5],
    [5,5,6,6,7,7,8,8],
    [5,5,6,6,7,7,8,8]
  ][level][current];
  const reverse=level===2;
  const digits=[randomInt(1,9)];
  // Yan yana aynı rakam gelmesin. Ters okunan turlar palindrom olmasın.
  for(let i=1;i<length;i++){
    const choices=range(10).filter(d=>d!==digits[i-1] && !(reverse && i===length-1 && d===digits[0]));
    digits.push(pick(choices));
  }
  const target=reverse?[...digits].reverse():digits;
  const prompt=reverse?'Rakamları aklında tut. Gizleyince sondan başa doğru yaz.':
    'Rakamları aklında tut. Gizleyince aynı sırayla yaz.';
  const entered=[];
  question('Robotun sayısını hatırla.',`
    <div class="digit-station">
      <img src="../assets/oyuncak/robot.webp" alt="" draggable="false">
      <div class="digit-screen" aria-live="polite" aria-atomic="true"></div>
    </div>
    <button class="primary hide-digits">Rakamları Gizle</button>
    <div class="digit-controls" hidden>
      <div class="digit-pad">
        ${[1,2,3,4,5,6,7,8,9,0].map(d=>`<button data-digit="${d}">${d}</button>`).join('')}
      </div>
      <div class="digit-actions">
        <button class="peek">Tekrar Göster</button>
        <button class="erase" aria-label="Son rakamı sil">Sil</button>
        <button class="primary confirm">Kontrol Et</button>
      </div>
    </div>`,prompt);
  const screen=$('.digit-screen'),controls=$('.digit-controls'),hide=$('.hide-digits');
  const confirm=$('.confirm'),erase=$('.erase');
  const keys=Array.from(board.querySelectorAll('[data-digit]'));
  function display(values){
    screen.innerHTML=range(length).map(i=>`<span class="${i===values.length?'cursor':''}">${values[i]??''}</span>`).join('');
    screen.setAttribute('aria-label',values.length?values.join(' '):'Rakamları gir');
  }
  function update(){
    display(entered);
    erase.disabled=!entered.length;
    confirm.disabled=entered.length!==length;
    keys.forEach(key=>key.disabled=entered.length===length);
  }
  function hideNumber(){
    hide.hidden=true;
    controls.hidden=false;
    $('.caption').textContent=(reverse?'Son rakamdan başla. Tersten yaz.':'Rakamları aynı sırayla yaz.')+
      (missed?'':' Tekrar bakarsan bu turda yıldız alamazsın.');
    progressTone();
    update();
  }
  hide.onclick=hideNumber;
  $('.peek').onclick=()=>{
    entered.length=0;
    controls.hidden=true;
    hide.hidden=false;
    display(digits);
    $('.caption').textContent=prompt;
    retry('Tekrar bakabilirsin. Bu turda yıldız kazanamazsın.');
  };
  keys.forEach(key=>key.onclick=()=>{
    const d=Number(key.dataset.digit);
    entered.push(d);
    tone([380+d*38]);
    update();
  });
  erase.onclick=()=>{
    entered.pop();
    tone([330]);
    update();
  };
  confirm.onclick=()=>{
    const error=target.findIndex((d,i)=>d!==entered[i]);
    if(error===-1){
      controls.hidden=true;
      screen.classList.add('matched');
      $('.caption').textContent=reverse?'Sayıyı tersten doğru yazdın!':'Tüm rakamlar doğru sırada!';
      correct(length+' rakamı da hatırladın!');
      return;
    }
    entered.length=error;
    update();
    retry((error+1)+'. rakamı yeniden dene.'+(reverse?' Son rakamdan başlamayı unutma.':''));
  };
  display(digits);
}

// Klavye kısayolları yalnızca açık turun etkin tuşlarını kullanır.
document.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;
  if(!document.querySelector('.digit-controls:not([hidden])'))return;
  const key=event.key;
  let selector;
  if(/^[0-9]$/.test(key))selector='[data-digit="'+key+'"]';
  else if(key==='Backspace')selector='.erase';
  else if(key==='Enter' && event.target===document.body)selector='.confirm';
  if(selector){
    event.preventDefault();
    document.querySelector(selector).click();
  }
});
