// Düzlemde çeyrek tur dönüşün hücre eşlemesi.
function turnTile(cells,n){
  return range(n*n).map(i=>cells[(n-1-i%n)*n+Math.floor(i/n)]);
}
function playRound(){
  const n=level===2?5:level===1?(current<4?4:5):current<4?3:4;
  const moves=level===2?[[2,-1],[-2,-1],[3,-1],[-1,2],[2,1],[-3,1],[1,-2],[-2,3]][current]:
    [[1,-1,2,1,-1,2,3,-3][current]];
  const turns=moves.reduce((sum,t)=>sum+t,0);
  const colors=shuffle(['berry','azure','mango','lime','grape']);
  // Tam bir köşe dolu kalsın ki dört dönüşün silueti daima farklı olsun.
  const corners=[0,n-1,n*(n-1),n*n-1];
  const inner=shuffle(range(n*n).filter(i=>!corners.includes(i)));
  const blocks=level?[pick(corners),...inner.slice(0,n+2+Math.floor(current/2)+level)]:[
    [0,3,6,7],[1,3,4,5],[0,1,4,5,8],[0,1,3,4,7,8],
    [0,4,5,6,7,9],[2,4,5,6,10,11,15],
    [0,1,2,4,6,7,10,14],[1,2,4,5,6,9,13,14,15]
  ][current];
  const base=range(n*n).map(i=>blocks.includes(i)?colors[blocks.indexOf(i)%colors.length]:'');
  const variants=[base];
  for(let i=1;i<4;i++)variants.push(turnTile(variants[i-1],n));
  const start=randomInt(0,3), goal=(start+turns+4)%4;
  const candidates=range(4);
  if(level){
    // Yönü doğru, iki rengi yanlış olan bir veya iki seçenek ekle.
    const different=shuffle(candidates.filter(i=>i!==goal));
    const positions=shuffle(range(n*n).filter(i=>variants[goal][i]));
    const first=positions[0];
    const others=positions.filter(i=>variants[goal][i]!==variants[goal][first]);
    others.slice(0,level).forEach((second,i)=>{
      const copy=variants[goal].slice();
      [copy[first],copy[second]]=[copy[second],copy[first]];
      candidates[different[i]]=variants.push(copy)-1;
    });
  }
  function tile(index){
    return `<span class="tile-grid" style="--n:${n}">${variants[index].map(color=>`<i class="${color}"></i>`).join('')}</span>`;
  }
  const direction=turns>0?'saat yönünde':'saat yönünün tersine';
  const signs=moves.map(move=>`<div class="turn-sign ${move>0?'clockwise':''}">
      ${icon('again')}<b>${Math.abs(move)*90}°</b></div>`).join('<b class="then">→</b>');
  question('Dönünce nasıl görünür?',`
    <div class="turn-stage" style="--turn:${turns*90}deg">
      ${tile(start)}
      ${signs}
    </div>`,level===2?'İki dönüşü soldan sağa sırayla uygula. Renklerin yerlerine dikkat et.':
      'Şekli '+direction+' '+Math.abs(turns)+' çeyrek tur döndür.');
  options(shuffle(candidates),goal,level===2?'İki dönüşün sonucu '+direction+' '+Math.abs(turns)*90+'°.':'Doğru! Şeklin tamamı aynı yönde döndü.',
    'Üst kenarı izle. Saat yönünde bir çeyrek turda sağa, ters yönde sola geçer.',tile,'tile-answers');
  board.querySelectorAll('.tile-answers button').forEach((button,i)=>button.setAttribute('aria-label',(i+1)+'. şekil'));
}
