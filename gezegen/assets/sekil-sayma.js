function playRound(){
  const cols=4+level, rows=3+level+Number(current>=4);
  const symbols=shuffle(range(tokens.length));
  const targets=symbols.slice(0,level===0?1:2);
  const conditions=level===2?pick(['gold','ice']):'';
  const count=randomInt(3+level,Math.floor(cols*rows/2));
  // Zor seviyede aynı şeklin farklı zeminli örnekleri de bulunur.
  const show=shuffle(range(cols*rows).map(i=>{
    const good=i<count, decoy=level===2 && i>=count && i<count+6;
    const id=good||decoy?targets[i%targets.length]:pick(symbols.slice(targets.length));
    const color=level<2?'':good?conditions:decoy?(conditions==='ice'?'gold':'ice'):pick(['gold','ice']);
    return {id,color,good};
  }));
  const tiles=show.map(({id,color})=>`<span class="count-cell ${color}">${gem(id)}</span>`).join('');
  const label=level===2?(conditions==='ice'?'Mavi':'Sarı')+' karelerdeki iki tür şekli say.':
    level===1?'İki şeklin toplam sayısını bul.':'Örnekteki şekilden kaç tane var?';
  question('Kaç tane buldun?',`<div class="stage counting">
      <div class="wanted ${conditions}">${targets.map(gem).join('')}</div>
      <div class="count-grid" style="--cols:${cols}">${tiles}</div>
    </div>`,label);
  const parts=targets.map(id=>show.filter(x=>x.good&&x.id===id).length);
  numericOptions(count,targets.length===1?'Toplam '+count+' tane var.':parts.join(' + ')+' = '+count+' tane.',
    'Her satırı soldan sağa say.'+(conditions?' Örneğin zemin rengine de dikkat et.':''));
  $('.choices').addEventListener('click',e=>{
    if(!e.target.closest('.right'))return;
    board.querySelectorAll('.count-cell').forEach((cell,i)=>cell.classList.add(show[i].good?'counted':'skip'));
  });
}
