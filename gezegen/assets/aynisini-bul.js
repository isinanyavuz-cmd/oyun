function playRound(){
  const n=level+2;
  const pool=shuffle([0,1,3,6,8,10,11]);
  const target=pool.slice(0,n).map(v=>v*2+(level?randomInt(0,1):0));
  const alternatives=[];
  for(let i=0;i<n;i++){
    const next=(i+1)%n;
    const swapped=target.slice();
    [swapped[i],swapped[next]]=[swapped[next],swapped[i]];
    if(n>2 || i===0)alternatives.push(swapped);
    const changed=target.slice();
    changed[i]=level?target[i]^1:pool[n+i]*2;
    alternatives.push(changed);
  }
  const images=group=>`<span class="swim-row">${group.map(v=>animal(Math.floor(v/2),v%2)).join('')}</span>`;
  question('Hangi grup tıpatıp aynı?',`<div class="reef-sample">${images(target)}</div>`,
    level?'Canlıların hem sırası hem baktıkları yön aynı olmalı.':'Üstteki canlıları aynı sırayla bul.');
  const groups=shuffle([target,...shuffle(alternatives).slice(0,3+level*2)]);
  options(groups,target,'Gözünden hiçbir şey kaçmadı!',
    level?'Soldan sağa tek tek karşılaştır. Kuyruklar hangi tarafa bakıyor?':'Önce soldaki canlıyı karşılaştır.',
    images,'swim-choices');
}
