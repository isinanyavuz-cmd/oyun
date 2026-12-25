function playRound(){
  const size=Math.min(6,(current<3?3:current<6?4:5)+level);
  const count=[[2,3,4,4,5,6,6,7],[4,5,6,6,7,8,9,10],[6,7,8,9,10,11,12,13]][level][current];
  const locations=shuffle(range(size*size)).slice(0,count);
  question('Yıldızların yerlerini hatırla.',`
    <div class="night">
      <div class="constellation" style="--size:${size}">
        ${range(size*size).map((i)=>`<button aria-label="${coordinates(i,size)}"></button>`).join('')}
      </div>
    </div>
    <button class="primary remember"></button>`,
    'Hazır olduğunda yıldızları gizle, sonra yerlerini seç.');
  const cells=Array.from(board.querySelectorAll('.constellation button'));
  const control=$('.remember');
  let looking=true;
  const found=new Set();
  function paint(){
    cells.forEach((cell,i)=>{
      const visible=found.has(i) || looking && locations.includes(i);
      cell.innerHTML=visible?gem(0):'';
      cell.setAttribute('aria-label',coordinates(i,size)+(visible?', yıldız':''));
      cell.disabled=looking||found.has(i)||cell.classList.contains('empty-sky');
      cell.classList.toggle('lit',visible);
    });
    control.textContent=looking?'Yıldızları Gizle':'Tekrar Göster';
    $('.caption').textContent=looking?'Hazır olduğunda yıldızları gizle, sonra yerlerini seç.':
      (count-found.size)+' yıldızı bul. Tekrar bakarsan bu turda puan alamazsın.';
  }
  control.onclick=()=>{
    if(!looking)missed=true;
    looking=!looking;
    progressTone();
    paint();
  };
  cells.forEach((cell,i)=>{
    cell.onclick=()=>{
      if(!locations.includes(i)){
        cell.disabled=true;
        cell.classList.add('empty-sky');
        retry('Burada yıldız yok. Diğer kareleri dene.');
        return;
      }
      found.add(i);
      paint();
      if(found.size===count){
        control.hidden=true;
        $('.caption').textContent='Bütün yıldızlar yerinde!';
        correct(count+' yıldızı da buldun!');
      }else progressTone();
    };
  });
  paint();
}
