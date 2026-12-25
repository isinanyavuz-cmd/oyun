const pictures=[
  ...['İNEK','GÜNEŞ','KEDİ','LİMON','SAAT','TREN','FİL','NAR','TOP','UÇAK','KİTAP','ÇANTA','ARI','OK','EV','SANDIK']
    .map((name,i)=>[name,'harfler/'+i]),
  ['ELMA','oyuncak/elma'],['MUZ','oyuncak/muz'],['ÇİLEK','oyuncak/cilek'],['ÜZÜM','oyuncak/uzum'],
  ['ROBOT','oyuncak/robot'],['PORTAKAL','oyuncak/portakal'],
  ...tokens.map((token,i)=>[token.toLocaleUpperCase('tr'),'sekiller/'+i]),
  ['BALIK','deniz/1'],['YENGEÇ','deniz/5'],['KABUK','deniz/9'],['YUNUS','deniz/10']
];
const wordLists=[
  ['BAL','KUM','KOL','ÇAY','KUŞ','TÜY','TEL','GÜL','YOL','KAR','TOP','TAŞ','YEL','SAÇ'],
  ['LALE','KALE','MASA','KEDİ','KALP','KULE','TREN','UÇAK','ELMA','KUTU','OKUL','OYUN','MAVİ','AYNA','KAPI'],
  ['GÜNEŞ','KİTAP','YUNUS','KİRAZ','BALIK','KİLİT','DENİZ','ARMUT','KALEM','ÇİLEK','KUMRU','KAYIK','BULUT','TATİL','PATİK']
];
let words;
function pictureClues(word){
  // Aynı resim bir turda iki kez kullanılmasın, aranan sözcük ipucu olmasın.
  const clues=[];
  function choose(index){
    if(index===word.length)return true;
    for(const [name,src] of shuffle(pictures)){
      if(name===word || clues.some(c=>c.name===name))continue;
      const places=range(name.length).filter(i=>name[i]===word[index] && (level || i===0));
      if(!places.length)continue;
      const at=pick(places);
      clues.push({name,src,at,n:level===2?name.length-at:at+1});
      if(choose(index+1))return true;
      clues.pop();
    }
    return false;
  }
  if(!choose(0))throw new Error('Eksik resim: '+word);
  return clues;
}
function playRound(){
  if(!current)words=shuffle(wordLists[level]);
  const word=words[current];
  const clues=pictureClues(word);
  const alphabet='ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
  const letters=shuffle([...new Set([...word,...shuffle(alphabet)])].slice(0,[5,6,8][level]));
  const clueCards=clues.map(({name,src,n},i)=>`
    <div class="picture-card${i===0?' active':''}">
      <img src="../assets/${src}.webp" alt="">
      <b>${name}</b><span>${n}. harf</span>
    </div>`).join('');
  const instruction=['Resimlerin adlarını sırayla oku. İlk harflerini seç.',
    'Her resmin adında soldan say. Kartta istenen harfi seç.',
    'Her resmin adında sağdan say. Kartları soldan sağa çöz.'][level];
  question('Sandığın şifresi ne?',`
    <div class="treasure">
      <div class="picture-line">${clueCards}</div>
      <div class="secret" aria-live="polite">
        <img src="../assets/harfler/15.webp" alt="">
        ${clues.map((_,i)=>`<b>${i===0?'?':''}</b>`).join('')}
      </div>
    </div>
    <div class="choices letter-keys">${letters.map(letter=>`<button>${letter}</button>`).join('')}</div>`,instruction);
  let index=0;
  const cards=board.querySelectorAll('.picture-card');
  const slots=board.querySelectorAll('.secret b');
  for(const key of board.querySelectorAll('.letter-keys button')){
    key.onclick=()=>{
      const clue=clues[index], card=cards[index];
      if(key.textContent!==word[index]){
        key.classList.add('wrong');
        card.querySelector('b').innerHTML=clue.name.slice(0,clue.at)+'<mark>'+word[index]+'</mark>'+clue.name.slice(clue.at+1);
        retry(`${clue.name} kelimesinde ${level===2?'sağdan':'soldan'} ${clue.n}. harfe bak.`);
        return;
      }
      board.querySelectorAll('.wrong').forEach(b=>b.classList.remove('wrong'));
      card.classList.replace('active','found');
      slots[index].textContent=word[index];
      slots[index].className='filled';
      index++;
      if(index===word.length){
        $('.treasure').classList.add('won');
        correct(`Şifreyi buldun! Kelime ${word}.`);
      }else{
        progressTone();
        cards[index].classList.add('active');
        slots[index].textContent='?';
      }
    };
  }
}
document.addEventListener('keydown',event=>{
  if(event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.key.length!==1)return;
  const letter=event.key.toLocaleUpperCase('tr');
  Array.from(document.querySelectorAll('.letter-keys button')).find(key=>key.textContent===letter)?.click();
});
