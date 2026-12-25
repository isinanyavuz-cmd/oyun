function playRound(){
  const n=3+level;
  const ids=shuffle(range(tokens.length));
  const top=ids.slice(0,n);
  const bottom=ids.slice(-n).reverse();
  const rule=level===0?[[1,0,2],[0,2,1],[2,1,0],[1,2,0],[2,0,1]][order[current]%5]:
    level===1?[[1,0,3,2],[3,0,1,2],[2,3,0,1],[3,2,1,0],[1,2,3,0],[2,0,3,1],[1,3,0,2],[0,3,1,2]][order[current]]:
      [[1,3,4,2,0],[4,3,1,0,2],[2,0,4,1,3],[3,2,1,4,0],[4,0,3,2,1],[2,4,3,0,1],[1,4,0,2,3],[3,0,4,1,2]][order[current]];
  const answer=rule.map(i=>bottom[i]);
  const choices=[answer];
  // Birbirine yakın seçenekler için yalnızca bir çiftin yerini değiştir.
  for(const start of shuffle(range(n)).slice(0,3)){
    const other=(start+1)%n;
    const copy=answer.slice();
    [copy[start],copy[other]]=[copy[other],copy[start]];
    choices.push(copy);
  }
  const strip=pieces=>`<span class="gem-strip">${pieces.map(gem).join('')}</span>`;
  const arrow=`<span class="order-arrow">${icon('back')}</span>`;
  question('Aynı kuralı uygula.',`<div class="stage analogies" style="--n:${n}">
    ${strip(top)}${arrow}${strip(rule.map(i=>top[i]))}
    ${strip(bottom)}${arrow}<span class="unknown-strip">?</span>
    </div>`,'Üstteki şekiller yer değiştirdi. Alttakileri de aynı şekilde sırala.');
  options(shuffle(choices),answer,'Doğru sıra! '+rule.map(i=>i+1).join(' → '),
    'İlk sıraya '+(rule[0]+1)+'. şekil geliyor. İkinci sıraya hangi şekil gelmeli?',strip,'strip-choices');
  $('.strip-choices').style.setProperty('--n',n);
  $('.strip-choices').addEventListener('click',e=>{
    if(e.target.closest('.right'))$('.unknown-strip').outerHTML=strip(answer);
  });
}
