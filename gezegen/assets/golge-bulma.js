function playRound(){
  const directional=[0,1,3,6,8,10,11];
  const precise=level>0 || current>=4;
  // Her hayvan kendi grubunda bir kez gelir. İkinci grupta yön de önemli.
  const group=current>=4?order.slice(4):order.slice(0,4);
  const rank=group.filter(n=>n<order[current]).length;
  const subject=precise ? directional[((level?order[current]:rank)+order[0])%directional.length] : [2,4,5,7][rank];
  const facing=precise && Math.random()<.5;
  const goal=subject*2+Number(facing);
  const extras=shuffle(range(animals.length).filter(i=>i!==subject));
  const others=shuffle(directional.filter(i=>i!==subject)).slice(0,level===2?2:1);
  const choices=precise?[subject,...others].flatMap(i=>[i*2,i*2+1]):[goal,...extras.slice(0,3).map(i=>i*2)];
  const angle=level===2?pick([-90,90,180]):level===1?pick([-30,30]):0;
  question('Bu gölge kime ait?',`
    <div class="reef silhouette"><div class="beam-light"></div>
      <div class="mystery" aria-hidden="true" style="--angle:${angle}deg">${animal(subject,facing)}</div>
    </div>`,angle?'Canlıyı '+(angle<0?'saat yönünün tersine ':'saat yönünde ')+Math.abs(angle)+'° döndürünce gölgesiyle eşleşmeli.':
      precise?'Şekli ve baktığı yönü aynı olanı seç.':'Gölgenin dış çizgilerine dikkat et.');
  options(shuffle(choices),goal,'Doğru! '+animals[subject]+' gölgesine kavuştu.',
    precise?'Burnunun ve kuyruğunun hangi tarafta olduğuna bak.':'Gölgedeki çıkıntıları ve kıvrımları say.',
    code=>animal(Math.floor(code/2),Boolean(code%2)),'animal-choices');
}
