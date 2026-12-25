function playRound(){
  const n=level===2?4:level===1?(current<5?3:4):current<3?2:3;
  const spots=shuffle(range(n*n));
  const count=level===2?8+Math.floor(current/2):level===1?5+Math.floor(current/2):[2,3,4,3,4,4,5,6][current];
  const shapes=shuffle(range(tokens.length)).concat(shuffle(range(tokens.length)));
  const layer=side=>range(n*n).map(i=>{
    const k=spots.indexOf(i);
    return k<count && k%2===side ? shapes[k] : null;
  });
  const front=layer(0),back=layer(1);
  // Ekranda sağdaki kâğıdın dönüşten önceki hâlini göster.
  const shown=level===2?range(n*n).map(i=>back[i%n*n+n-1-Math.floor(i/n)]):back;
  const result=front.map((v,i)=>v??back[i]);
  const sheet=(cells,side='')=>`<span class="sheet ${side}" style="--n:${n}">${cells.map(v=>`<span>${v===null?'':gem(v)}</span>`).join('')}</span>`;
  const swaps=[];
  // İki farklı kare yer değiştirir. İki boş kareyi değiştirmek yeni bir yanıt üretmez.
  for(let i=0;i<n*n;i++){
    for(let j=i+1;j<n*n;j++){
      if(result[i]===result[j])continue;
      const changed=result.slice();
      [changed[i],changed[j]]=[result[j],result[i]];
      swaps.push(changed);
    }
  }
  const alternatives=[result,...shuffle(swaps).slice(0,3)];
  question('Kâğıtlar birleşince ne görürsün?',`
    <div class="light-table">
      ${sheet(front,'front')}<b>+</b>${sheet(shown,'back')}
    </div>`,level===2?'Sağdaki kâğıdı saat yönünde 90° döndür, sonra soldakinin üzerine koy.':
      'Köşeleri hizala. Kâğıtları çevirmeden üst üste koy.');
  options(shuffle(range(4)),0,'Her şekil kendi karesinde kaldı. İki kâğıdı da görebiliyorsun.',
    level===2?'Sağ kâğıdın sol üst köşesi sağ üste gelir. Soldaki şekiller yerinde kalır.':
      'Önce soldaki, sonra sağdaki şekillerin yerlerini kontrol et.',i=>sheet(alternatives[i]),'sheet-answers');
}
