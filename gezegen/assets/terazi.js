function playRound(){
  // İlk turlarda iki, sonraki turlarda üç ağırlıkla denge kurulabilir.
  const easyWeights = [
    [1,2,4,5], [2,4,5,7], [3,5,6,9], [4,5,7,10],
    [2,3,4,8], [3,5,7,11], [4,6,9,12], [6,8,11,15]
  ];
  let masses=easyWeights[current];
  const solution=current<4 ? [0,current<2?1:2] : [0,1,2];
  let target=solution.reduce((v,k)=>v+masses[k],0);
  if(level){
    // Soldaki hedefe ulaşan tek bir ağırlık grubu var.
    const challenges=level===1 ? [
      [28,4,5,6,7,16],[29,4,5,9,15,19],[44,5,6,10,14,20],[41,6,10,13,17,22],
      [42,9,12,13,16,21],[48,9,11,13,22,24],[64,10,20,22,26,28],[76,15,19,24,25,27]
    ] : [
      [51,7,12,13,14,16,17],[43,5,7,8,9,13,17],[50,9,11,12,16,17,18],[48,6,8,11,13,17,21],
      [71,8,11,15,23,24,25],[83,8,9,14,20,23,26],[90,16,19,20,24,25,26],[109,17,22,26,28,30,31]
    ];
    target=challenges[current][0];
    masses=shuffle(challenges[current].slice(1));
  }
  const active=new Set();
  const palettes=[
    ['#c18aff','#8d44ec','#6221bb'],['#63e4ff','#0da5ed','#0061bc'],
    ['#67f6cd','#0ac095','#007e70'],['#ffac68','#ff723b','#d83912'],
    ['#ff98af','#fc355e','#bf134a'],['#fff58c','#ffbf0a','#ec7800'],
    ['#77cbff','#3f62ee','#2b28b6']
  ];
  const gradients=palettes.map(([light,middle,dark],i)=>`
    <linearGradient id="metal${i}" x2=".2" y2="1">
      <stop stop-color="${light}"/><stop offset=".5" stop-color="${middle}"/>
      <stop offset="1" stop-color="${dark}"/>
    </linearGradient>`).join('');
  function weight(i,n){
    return `<ellipse cy="-82" rx="15" ry="17" fill="none" stroke="url(#metal${i})" stroke-width="10"/>
      <path d="M-44 -8L-36 -58Q-34 -72 -20 -72H20Q34 -72 36 -58L44 -8Q45 0 34 0H-34Q-45 0 -44 -8" fill="url(#metal${i})"/>
      <path d="M-30 -52Q-30 -65 -20 -65H10" fill="none" stroke="#ffffff88" stroke-width="5" stroke-linecap="round"/>
      <text text-anchor="middle" fill="${i===5?'#713000':'white'}" font-size="${n>99?30:36}" font-weight="1000" y="-19">${n}</text>`;
  }
  function pan(name,x){
    return `<g transform="translate(${x} 0)"><g class="pan ${name}">
      <path d="M-106 151L0 0L106 151" fill="none" stroke="#bf6600" stroke-width="5"/>
      <path d="M-106 149L0 0L106 149" fill="none" stroke="#ffcd3b" stroke-width="3"/>
      <circle r="13" fill="url(#metal5)"/>
      <ellipse rx="106" ry="9" cy="152" fill="#ca7606"/>
      <g class="load" transform="translate(0 151)"></g>
      <path d="M-111 150H111Q98 186 0 186T-111 150" fill="url(#metal5)"/>
      <rect x="-113" y="146" width="226" height="10" rx="5" fill="url(#metal5)"/>
      <path d="M-88 161Q-75 172 -47 173" stroke="white" stroke-width="5" stroke-linecap="round" opacity=".6" fill="none"/>
    </g></g>`;
  }
  const choices=masses.map((m,i)=>`<button aria-pressed="false" aria-label="${m} gram">
    <svg viewBox="-52 -108 104 114" aria-hidden="true">${weight(i,m)}</svg>
    </button>`).join('');
  question('Teraziyi dengele.',
    `<div class="balance">
      <svg viewBox="0 0 660 300" aria-hidden="true">
        <defs>${gradients}</defs>
        <ellipse cx="330" cy="281" rx="155" ry="11" fill="#ba650522"/>
        <path d="M313 57H347L367 253H293Z" fill="url(#metal0)"/>
        <path d="M322 86L310 229" stroke="#ffffff77" stroke-width="7" stroke-linecap="round"/>
        <rect x="264" y="246" width="132" height="27" rx="14" fill="url(#metal1)"/>
        <rect x="241" y="258" width="178" height="25" rx="12" fill="url(#metal0)"/>
        <g transform="translate(330 57)">
          <g class="beam">
            <rect x="-200" y="-10" width="400" height="20" rx="10" fill="url(#metal6)"/>
            ${pan('left',-200)}${pan('right-pan',200)}
          </g>
          <circle r="36" fill="url(#metal0)"/><circle r="27" fill="url(#metal5)"/>
          <circle r="15" fill="url(#metal0)"/>
        </g>
      </svg>
      <div class="readout" aria-live="polite"><span>Sol <b>${target} g</b></span><span>Sağ <b>0 g</b></span></div>
    </div>
    <div class="choices weights">${choices}</div>`,
    'Ağırlığı sağ kefeye eklemek veya geri almak için ona dokun.');
  $('.left .load').innerHTML=weight(4,target);
  function update(){
    const sum=[...active].reduce((v,k)=>v+masses[k],0);
    const tilt=Math.sign(sum-target)*Math.min(8,3+Math.abs(sum-target));
    $('.beam').style.transform='rotate('+tilt+'deg)';
    board.querySelectorAll('.pan').forEach(pan=>pan.style.transform='rotate('+(-tilt)+'deg)');
    const scale=Math.min(.93,2.12/active.size);
    $('.right-pan .load').innerHTML=[...active].map((i,j)=>{
      const x=(j-(active.size-1)/2)*94*scale;
      return `<g transform="translate(${x} 0) scale(${scale})">${weight(i,masses[i])}</g>`;
    }).join('');
    $('.readout span:last-child b').textContent=sum+' g';
    if(sum===target){
      $('.balance').classList.add('balanced');
      correct('İki kefe eşit! '+[...active].map(i=>masses[i]).join(' + ')+' = '+target+' g');
    }else if(sum>target){
      if(!missed) tone([350,260]);
      missed=true;
      feedback.className='feedback hint';
      feedback.textContent='Sağ kefe '+(sum-target)+' gram daha ağır. Bir ağırlığı geri almayı dene.';
    }else{
      feedback.className='feedback';
      feedback.textContent='';
    }
  }
  board.querySelectorAll('.weights button').forEach((button,i)=>{
    button.onclick=()=>{
      if(active.has(i)) active.delete(i); else active.add(i);
      button.setAttribute('aria-pressed',active.has(i));
      tone([active.has(i)?465:375]);
      update();
    };
  });
  update();
}
