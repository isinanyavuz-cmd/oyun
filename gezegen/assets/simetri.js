function playRound(){
  const coords=[[123,97],[215,136],[157,273],[108,174],[224,228]];
  const count=level?5:current<2?3:current<5?4:5;
  const shapes=shuffle(level?[0,1,2,3,5]:range(tokens.length)).slice(0,count);
  const empty=shuffle(range(count)).slice(0,level===2?count:Math.min(count,1+current+level*2));
  const location=(x,y)=>'left:'+x/6+'%;top:'+y/3.6+'%';
  const spots=shapes.map((id,i)=>{
    const [x,y]=coords[i];
    const right=empty.includes(i)?
      `<button class="spot missing-gem" data-spot="${i}" aria-label="Sağ kanattaki ${i+1}. yer" style="${location(600-x,y)}">?</button>`:
      `<span class="spot mirror" style="${location(600-x,y)}">${gem(id)}</span>`;
    return `<span class="spot model" style="${location(x,y)}">${gem(id)}</span>`+right;
  }).join('');
  // İkinci gruptaki taşlar doğru taşın ters yönlü çeldiricisidir.
  const extras=level===2?5:level?(current<4?1:3):0;
  const gems=shuffle([...shapes,...shuffle(empty).slice(0,extras).map(i=>shapes[i]+tokens.length)]);
  const tray=gems.map(code=>{
    const id=code%tokens.length;
    const effect=code===id?'mirror':([3,5].includes(id)?'':'inverted');
    return `<button class="${level?effect:''}" aria-pressed="false">${gem(id)}</button>`;
  }).join('');
  question('Kelebeğin kanatlarını eşleştir.',`
    <div class="garden">
      <div class="butterfly">
        <svg viewBox="0 0 600 360" aria-hidden="true">
          <defs>
            <radialGradient id="wing" cx=".38" cy=".33" r=".76">
              <stop stop-color="#ffd9ff"/><stop offset=".52" stop-color="#d080ff"/>
              <stop offset=".87" stop-color="#a440ee"/><stop offset="1" stop-color="#7d23d3"/>
            </radialGradient>
            <radialGradient id="head" cx=".4" cy=".22" r=".8">
              <stop stop-color="#ba7af0"/><stop offset=".55" stop-color="#6423a5"/><stop offset="1" stop-color="#390c69"/>
            </radialGradient>
            <radialGradient id="bead" cx=".3" cy=".2" r=".75">
              <stop stop-color="#fffdea"/><stop offset=".5" stop-color="#ffde04"/><stop offset="1" stop-color="#fd8b0a"/>
            </radialGradient>
            <g id="wing-half">
              <path d="M284 198C115 126 36 304 158 336Q259 363 284 198" fill="url(#wing)" stroke="#9636de" stroke-width="4"/>
              <path d="M284 184C235 7 39 -25 39 108C39 215 180 260 284 184Z" fill="url(#wing)" stroke="#9c38de" stroke-width="4"/>
              <path d="M56 109C55 58 96 28 152 51" fill="none" stroke="#ffffffaa" stroke-width="10" stroke-linecap="round"/>
              <path d="M293 130Q282 64 244 41" stroke="#612297" stroke-width="10" fill="none"/>
              <circle cx="244" cy="41" r="19" fill="url(#bead)"/>
            </g>
          </defs>
          <use href="#wing-half"/><use href="#wing-half" transform="translate(600) scale(-1 1)"/>
          <ellipse cx="300" cy="263" rx="27" ry="40" fill="url(#head)"/>
          <circle cx="300" cy="222" r="33" fill="url(#head)"/>
          <circle cx="300" cy="155" r="55" fill="url(#head)"/>
          <path d="M265 151q11-22 22 0m26 0q11-22 22 0" stroke="#7ffaff" stroke-width="7" stroke-linecap="round" fill="none"/>
          <circle cx="265" cy="168" r="8" fill="#ff79aa"/><circle cx="335" cy="168" r="8" fill="#ff79aa"/>
          <path d="M284 166Q300 162 316 166C314 196 286 196 284 166" fill="#310649"/>
          <ellipse cx="300" cy="181" rx="10" ry="5" fill="#ff5384"/>
        </svg>
        ${spots}
      </div>
    </div>
    <div class="gem-tray" style="--cols:${Math.ceil(gems.length/2)}">${tray}</div>`,
    level?'Sol kanattaki şeklin aynadaki hâlini seç ve sağ kanada yerleştir. Şeklin yönüne dikkat et.':
      'Önce alttan bir şekil seç, sonra sağ kanattaki yerine dokun.');
  const keys=Array.from(board.querySelectorAll('.gem-tray button'));
  const models=board.querySelectorAll('.model');
  let chosen=null,remaining=empty.length;
  keys.forEach((key,k)=>key.onclick=()=>{
    chosen=gems[k];
    keys.forEach(b=>b.setAttribute('aria-pressed',b===key));
    tone([580]);
  });
  board.querySelectorAll('.missing-gem').forEach(slot=>{
    const i=Number(slot.dataset.spot);
    slot.onclick=()=>{
      if(chosen===null){
        feedback.className='feedback hint';
        feedback.textContent='Alttaki şekillerden birine dokun.';
        return;
      }
      models.forEach(el=>el.classList.remove('match-hint'));
      if(chosen!==shapes[i]){
        models[i].classList.add('match-hint');
        retry(chosen%tokens.length===shapes[i]?'Şekli buldun! Aynada sağ ile sol yer değiştirir. Diğer yönü dene.':
          'Sol kanatta işaretlenen şekli bul. İki kanatta da aynı yükseklikte olmalı.');
        return;
      }
      slot.innerHTML=gem(chosen);
      slot.disabled=true;
      slot.classList.remove('missing-gem');
      slot.classList.add('mirror');
      keys.forEach((key,k)=>{
        if(gems[k]%tokens.length===chosen)key.disabled=true;
        key.setAttribute('aria-pressed','false');
      });
      chosen=null;
      if(--remaining===0)correct('Kelebeğin iki kanadı artık simetrik!');
      else progressTone();
    };
  });
}
