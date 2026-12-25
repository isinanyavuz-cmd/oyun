// Her adımda üst, sağ, ön, alt, sol ve arka yüzlerin yeni yerleri.
const rolls={
  left: {name:'Sola',   arrow:'←', turn:'rotateZ(-90deg)',from:[1,3,2,4,0,5]},
  right:{name:'Sağa',   arrow:'→', turn:'rotateZ(90deg)', from:[4,0,2,1,3,5]},
  near: {name:'Öne',    arrow:'↓', turn:'rotateX(-90deg)',from:[5,1,0,2,4,3]},
  far:  {name:'Arkaya', arrow:'↑', turn:'rotateX(90deg)', from:[2,1,3,5,4,0]}
};
function rollFaces(faces,move){
  return rolls[move].from.map(i=>faces[i]);
}
function rollRoute(length){
  const moves=Object.keys(rolls);
  const path=[];
  const start=range(6);
  const visited=new Set([start.join()]);
  // Her turda farklı bir üst yüzle bitir. Geri alıp aynı konuma dönen adımları ele.
  function extend(faces){
    if(path.length===length)return faces[0]!==start[0];
    for(const move of shuffle(moves)){
      const next=rollFaces(faces,move), id=next.join();
      if(visited.has(id))continue;
      path.push(move);
      visited.add(id);
      if(extend(next))return true;
      visited.delete(id);
      path.pop();
    }
    return false;
  }
  extend(start);
  return path;
}
function playRound(){
  const faces=shuffle(range(tokens.length));
  const count=[1,2,4][level]+Number(level>0 && current>=4);
  const route=level===0?[['left','far','right','near'][order[current]%4]]:rollRoute(count);
  const answer=route.reduce(rollFaces,faces)[0];
  const directions=['Üst','Sağ','Ön','Alt','Sol','Arka'];
  const steps=route.map(move=>`<span data-move="${move}"><b>${rolls[move].arrow}</b>${rolls[move].name}</span>`).join('');
  const sides=faces.map((id,i)=>`<div class="toy-face" data-side="${i}" aria-label="${directions[i]} yüz, ${tokens[id]}">${gem(id)}</div>`).join('');
  // En içteki dönüş ilk uygulanır. Dış dönüşler sabit masa eksenlerindedir.
  const cube=route.reduce((content,move,i)=>`<div class="pivot" style="--turn:${rolls[move].turn};--delay:${i*620}ms">${content}</div>`,sides);
  const hidden=[4,5,3].map(i=>`<span>${directions[i]} yüz ${gem(faces[i])}</span>`).join('');
  question('Üste hangi şekil gelir?',`
    <div class="roll-stage">
      <div class="roll-steps">${steps}</div>
      <div class="roll-table">
        <div class="toy-view"><div class="toy-cube">${cube}</div></div>
        <div class="other-sides">${hidden}</div>
      </div>
    </div>`,`Ön yüzde ${tokens[faces[2]].toLocaleLowerCase("tr")} var. Küpü okların yönünde birer çeyrek tur devir.`);
  const pool=shuffle(range(6).filter(id=>id!==answer)).slice(0,3+level);
  const first=rolls[route[0]];
  const hint=`İlk adımda ${directions[first.from[0]].toLocaleLowerCase('tr')} yüz üste gelir.${count>1?' Sonraki oku bu konumdan uygula.':''}`;
  options(shuffle([answer,...pool]),answer,`Doğru! Üstte ${tokens[answer].toLocaleLowerCase("tr")} var.`,hint,gem,'face-keys');
  $('.face-keys').addEventListener('click',e=>{
    if(!e.target.closest('.right'))return;
    $('.caption').textContent='Okları izle ve küpün nasıl döndüğüne bak.';
    const stage=$('.roll-stage');
    const card=$('.other-sides');
    card.innerHTML=`<span>Üst yüz ${gem(answer)}</span><button class="repeat-roll">${icon('again')} Tekrar izle</button>`;
    function replay(){
      stage.classList.remove('show-roll');
      void stage.offsetWidth;
      stage.classList.add('show-roll');
    }
    $('.repeat-roll').onclick=replay;
    replay();
  });
}
