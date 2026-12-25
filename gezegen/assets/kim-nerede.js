const roomAnimals=[0,1,2,3,4,5,6,7,8,10,11];
const animalOwners=['deniz kaplumbağasının','palyaço balığının','ahtapotun','denizatının','denizyıldızının','yengecin',
  'balinanın','denizanasının','melek balığının','deniz kabuğunun','yunusun','balon balığının'];
// İpuçlarında a ve b canlının sırası, p ise canlıların pencere numaralarıdır.
const clueKinds={
  room:{test:(p,a,b)=>p[a]===b,text:(a,b)=>`${a}, ${b+1}. pencerede.`},
  first:{test:(p,a)=>p[a]===0,text:a=>`${a} en solda.`},
  last:{test:(p,a)=>p[a]===p.length-1,text:a=>`${a} en sağda.`},
  rightOf:{test:(p,a,b)=>p[a]===p[b]+1,text:(a,b,owner)=>`${a}, ${owner} hemen sağında.`},
  leftOf:{test:(p,a,b)=>p[a]===p[b]-1,text:(a,b,owner)=>`${a}, ${owner} hemen solunda.`},
  before:{test:(p,a,b)=>p[a]<p[b],text:(a,b,owner)=>`${a}, ${owner} solunda bir yerde.`},
  after:{test:(p,a,b)=>p[a]>p[b],text:(a,b,owner)=>`${a}, ${owner} sağında bir yerde.`},
  beside:{test:(p,a,b)=>Math.abs(p[a]-p[b])===1,text:(a,b,owner)=>`${a}, ${owner} hemen yanında.`},
  apart:{test:(p,a,b)=>Math.abs(p[a]-p[b])>1,text:(a,b,owner)=>`${a}, ${owner} yanında değil.`},
  inside:{test:(p,a)=>p[a]>0 && p[a]<p.length-1,text:a=>`${a} kenardaki pencerelerde değil.`}
};
const clueSets=[
  ['room','first','last','rightOf','leftOf','beside'],
  ['first','last','rightOf','leftOf','before','after','beside','apart'],
  ['rightOf','leftOf','before','after','beside','apart','inside']
];
const pairClues=['rightOf','leftOf','before','after','beside','apart'];
function orders(n){
  return n===1?[[0]]:orders(n-1).flatMap(p=>range(n).map(i=>[...p.slice(0,i),n-1,...p.slice(i)]));
}
const clueHolds=(clue,places)=>clueKinds[clue.kind].test(places,clue.a,clue.b);
const clueMatches=(clues,list)=>list.filter(p=>clues.every(c=>clueHolds(c,p)));
function buildClues(level){
  const n=3+level, all=orders(n), places=pick(all), limit=[3,4,6][level];
  const facts=[];
  for(const kind of clueSets[level])for(const a of range(n)){
    if(pairClues.includes(kind)){
      for(const b of range(n))if(a!==b && clueKinds[kind].test(places,a,b))facts.push({kind,a,b});
    }else{
      // "1. pencerede" ile "en solda" aynı bilgidir. Ortadakiler için pencere numarası kullan.
      if(kind==='room' && (places[a]===0 || places[a]===n-1))continue;
      if(clueKinds[kind].test(places,a,places[a]))facts.push({kind,a,b:places[a]});
    }
  }
  while(true){
    let clues=[], left=all;
    for(const fact of shuffle(facts)){
      const next=clueMatches([fact],left);
      if(next.length===left.length)continue;
      clues.push(fact);
      left=next;
      if(left.length===1)break;
    }
    // Çözüm için gerekmeyen ipuçlarını çıkar.
    for(const clue of clues.slice()){
      const rest=clues.filter(c=>c!==clue);
      if(clueMatches(rest,all).length===1)clues=rest;
    }
    const direct=clues.filter(c=>['room','first','last'].includes(c.kind)).length;
    const kinds=new Set(clues.map(c=>c.kind)).size;
    if(clues.length>limit || clues.length<2+Number(level===2) || kinds<2 || direct>1)continue;
    return {n,places,clues};
  }
}

function playRound(){
  const {n,places,clues}=buildClues(level);
  const ids=shuffle(roomAnimals).slice(0,n);
  const clueText=({kind,a,b})=>{
    const pair=pairClues.includes(kind);
    return clueKinds[kind].text(animals[ids[a]],b,pair?animalOwners[ids[b]]:'');
  };
  const list=clues.map(clue=>`<li>${animal(ids[clue.a])}${pairClues.includes(clue.kind)?animal(ids[clue.b]):''}<span>${clueText(clue)}</span></li>`).join('');
  question('Kim hangi pencerede?',`
    <ol class="clue-list">${list}</ol>
    <div class="sub-stage"><div class="portholes" style="--n:${n}">
      ${range(n).map(i=>`<div><button data-room="${i}"></button><b>${i+1}</b></div>`).join('')}
    </div></div>
    <div class="crew">${shuffle(range(n)).map(k=>`<button data-animal="${k}" aria-label="${animals[ids[k]]}" aria-pressed="false">${animal(ids[k])}</button>`).join('')}</div>
    <button class="primary check-rooms">Kontrol Et</button>`,'İpuçlarını oku. Bir canlı seç, sonra penceresine dokun.');
  const rooms=Array.from(board.querySelectorAll('[data-room]'));
  const crew=Array.from(board.querySelectorAll('[data-animal]'));
  const notes=board.querySelectorAll('.clue-list li');
  const guests=range(n).map(()=>null);
  let chosen=null;
  function paint(){
    rooms.forEach((room,i)=>{
      const k=guests[i];
      room.innerHTML=k===null?'?':animal(ids[k]);
      room.classList.toggle('filled',k!==null);
      room.setAttribute('aria-label',(i+1)+'. pencere, '+(k===null?'boş':animals[ids[k]]));
    });
    crew.forEach(key=>{
      const k=Number(key.dataset.animal);
      key.setAttribute('aria-pressed',k===chosen);
      key.classList.toggle('placed-animal',guests.includes(k));
    });
    $('.check-rooms').disabled=guests.includes(null);
  }
  function clear(){
    notes.forEach(note=>note.classList.remove('unmet'));
    feedback.className='feedback';
    feedback.textContent='';
  }
  crew.forEach(key=>key.onclick=()=>{
    const k=Number(key.dataset.animal);
    chosen=chosen===k?null:k;
    tone([580]);
    paint();
  });
  rooms.forEach((room,i)=>room.onclick=()=>{
    clear();
    if(chosen===null){
      if(guests[i]===null){
        feedback.className='feedback hint';
        feedback.textContent='Önce alttan bir canlı seç.';
        return;
      }
      // Dolu pencereye dokununca canlı yeniden seçilir.
      chosen=guests[i];
      guests[i]=null;
    }else{
      const from=guests.indexOf(chosen);
      if(from>=0)guests[from]=guests[i];
      guests[i]=chosen;
      chosen=null;
    }
    tone([580,740]);
    paint();
  });
  $('.check-rooms').onclick=()=>{
    clear();
    const spots=range(n).map(k=>guests.indexOf(k));
    const unmet=clues.findIndex(clue=>!clueHolds(clue,spots));
    if(unmet>=0){
      notes[unmet].classList.add('unmet');
      retry('İşaretli ipucu tutmuyor. '+(unmet+1)+'. ipucunu yeniden oku.');
      return;
    }
    notes.forEach(note=>note.classList.add('met'));
    $('.portholes').classList.add('solved');
    $('.crew').hidden=$('.check-rooms').hidden=true;
    correct('Bütün ipuçları tuttu! Herkes kendi penceresinde.');
  };
  paint();
}
