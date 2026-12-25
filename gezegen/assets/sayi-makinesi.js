function playRound(){
  const amount=randomInt(2,6);
  // Her makine önce çarpar, sonra sabit bir sayı ekler veya çıkarır.
  const [factor,extra]=level===1?[[2,amount],[3,-amount],[4,amount],[5,-amount],
    [6,amount],[7,-amount],[8,amount],[9,-amount]][current]:[[1,amount],[1,-amount],[2,0],[3,0],
    [2,1],[2,-amount],[3,amount],[4,-amount]][current];
  const square=level===2;
  const offset=[0,amount,-amount,0,amount,-amount,amount,-amount][current];
  const multiple=square && current>=3?(current<6?1:2):0;
  const transform=n=>square?n*(n+multiple)+offset:n*factor+extra;
  const first=square?3:Math.max(1,1-Math.floor(extra/factor));
  const inputs=shuffle(range(square?7:8).map(i=>i+first)).slice(0,4);
  const last=inputs.pop();
  const examples=inputs.sort((a,b)=>a-b).map(n=>`
    <span><b>${n}</b><i>${icon('back')}</i><b>${transform(n)}</b></span>`).join('');
  const change=square?offset:extra;
  const product=square?' × '+(last+multiple):factor===1?'':' × '+factor;
  const rule=product+(change===0?'':(change>0?' + ':' − ')+Math.abs(change));
  const answer=transform(last);
  question('Makineden hangi sayı çıkacak?',`
    <div class="factory">
      <div class="samples">${examples}</div>
      <svg class="machine" viewBox="0 0 480 247" role="img" aria-label="Giren sayı ${last}">
        <defs>
          <linearGradient id="enamel" x2=".18" y2="1">
            <stop stop-color="#eab4ff"/><stop offset=".15" stop-color="#bd64ff"/><stop offset=".6" stop-color="#8e32f0"/><stop offset="1" stop-color="#4403ae"/>
          </linearGradient>
          <linearGradient id="rim" x2="0" y2="1">
            <stop stop-color="#ffec70"/><stop offset=".6" stop-color="#ffb400"/><stop offset="1" stop-color="#ff8703"/>
          </linearGradient>
          <radialGradient id="handle" cx=".35" cy=".23" r=".78">
            <stop stop-color="#ffecf1"/><stop offset=".22" stop-color="#ff6371"/><stop offset=".7" stop-color="#ef1046"/><stop offset="1" stop-color="#b50329"/>
          </radialGradient>
          <g id="cog">
            <circle r="23" fill="url(#rim)" stroke="#fba80d" stroke-width="9" stroke-dasharray="9 9"/>
            <circle r="10" fill="#6f27ae" stroke="#ffe440" stroke-width="3"/>
          </g>
        </defs>
        <ellipse cx="230" cy="230" rx="177" ry="11" fill="#05966533"/>
        <g class="lever">
          <path d="M380 140L423 56" stroke="#615585" stroke-width="14"/>
          <path d="M380 140L423 56" stroke="#dddeff" stroke-width="6"/>
          <circle cx="423" cy="56" r="26" fill="url(#handle)"/>
        </g>
        <rect x="86" y="193" width="65" height="34" rx="16" fill="url(#rim)"/>
        <rect x="309" y="193" width="65" height="34" rx="16" fill="url(#rim)"/>
        <rect x="184" y="9" width="92" height="28" rx="14" fill="url(#rim)"/>
        <rect x="69" y="24" width="322" height="189" rx="51" fill="url(#enamel)"/>
        <rect x="92" y="44" width="276" height="114" rx="27" fill="url(#rim)"/>
        <rect x="101" y="53" width="121" height="95" rx="19" fill="#fffbef"/>
        <rect x="238" y="53" width="121" height="95" rx="19" fill="#f7ffff"/>
        <path d="M219 100h22l-8-8m8 8-8 8" stroke="#b86200" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <g font-size="63" font-weight="1000" text-anchor="middle">
          <text x="161" y="122" fill="#ee650b">${last}</text>
          <text x="299" y="122" fill="#048abf" class="display">?</text>
        </g>
        <rect x="59" y="165" width="342" height="47" rx="23" fill="url(#enamel)"/>
        <path d="M100 182h39m-39 13h39m180-13h39m-39 13h39" stroke="#5914b4" stroke-width="7" stroke-linecap="round"/>
        <g transform="translate(213 185)"><use class="gear" href="#cog"/></g>
        <g transform="translate(260 186) scale(.72)"><use class="gear small-cog" href="#cog"/></g>
      </svg>
    </div>`,square?(multiple?'Giren sayıyı kendisinden '+multiple+' büyük sayıyla çarp. Sonra ne değişiyor?':
      'Önce giren sayıyı kendisiyle çarp. Sonra ne değişiyor?'):
      'Üstteki örneklerde aynı kural uygulanıyor. Turuncu sayı giriyor, mavi sayı çıkıyor.');
  numericOptions(answer,last+rule+' = '+answer,
    square?'Örnekte '+inputs[0]+' × '+(inputs[0]+multiple)+' = '+inputs[0]*(inputs[0]+multiple)+'. Çıktıyla arasındaki farkı bul.':
    factor===1?'Her örnekte iki sayı arasındaki farkı bul.':
    'Önce giren sayıyı '+factor+' ile çarp.'+(extra?' Sonra çıkan sayıyla karşılaştır.':''));
  board.querySelector('.choices').addEventListener('click',event=>{
    if(event.target.closest('.right')){
      $('.display').textContent=answer;
      $('.machine').classList.add('running');
    }
  });
}
