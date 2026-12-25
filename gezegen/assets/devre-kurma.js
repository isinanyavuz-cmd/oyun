// Kablo uçları: 0 yukarı, 1 sağ, 2 aşağı, 3 sol.
const wireShapes={straight:[0,2],corner:[0,1]};
const wireSides=['yukarı','sağ','aşağı','sol'];
const wireEnds=tile=>tile?wireShapes[tile.type].map(side=>(side+tile.turn)%4):[];
const wireStep=(i,side,n)=>{
  const x=i%n+[0,1,0,-1][side], y=Math.floor(i/n)+[-1,0,1,0][side];
  return x<0||y<0||x>=n||y>=n ? -1 : y*n+x;
};
// Pilin uçları solda, ampulün uçları sağda. İkisi de ilk ve son satıra bağlı.
function wireRoute(n,start,end,blocked,min){
  const path=[start];
  function extend(){
    const from=path[path.length-1];
    if(from===end)return path.length>=min;
    for(const side of shuffle([0,1,2,3])){
      const to=wireStep(from,side,n);
      if(to<0 || path.includes(to) || blocked.includes(to))continue;
      path.push(to);
      if(extend())return true;
      path.pop();
    }
    return false;
  }
  return extend()?path:null;
}
function wireTile(path,k,n){
  const before=k===0?3:range(4).find(s=>wireStep(path[k],s,n)===path[k-1]);
  const after=k===path.length-1?1:range(4).find(s=>wireStep(path[k],s,n)===path[k+1]);
  const type=(before+after)%2?'corner':'straight';
  const turn=range(4).find(t=>[before,after].every(s=>wireEnds({type,turn:t}).includes(s)));
  return {type,turn};
}
function buildCircuit(n,total,filler){
  let top,bottom;
  // İki yolun toplam uzunluğu zorluğu belirler ve hep çift sayıdır. Yollar aynı kareyi kullanamaz.
  do{
    const first=randomInt(n,total-n);
    top=wireRoute(n,0,n-1,range(n).map(i=>n*(n-1)+i),first);
    bottom=top && wireRoute(n,n*(n-1),n*n-1,top,Math.max(n,total-top.length));
  }while(!bottom || top.length+bottom.length>total+2);
  const tiles=range(n*n).map(()=>null);
  for(const path of [top,bottom])path.forEach((cell,k)=>tiles[cell]=wireTile(path,k,n));
  const solved=tiles.map(t=>t&&{...t});
  const free=shuffle(range(n*n).filter(i=>!tiles[i]));
  free.slice(0,Math.round(free.length*filler)).forEach(i=>tiles[i]={type:pick(['straight','corner']),turn:0});
  do{
    tiles.forEach(tile=>{if(tile)tile.turn=randomInt(0,3);});
  }while(circuitState(tiles,n).closed || solved.filter((t,i)=>t && wireEnds(t).some(s=>!wireEnds(tiles[i]).includes(s))).length<n);
  return {tiles,solved};
}
// Akımı pilin bir ucundan başlatıp kablonun bittiği yere kadar izle.
function traceWire(tiles,n,start){
  const cells=[];
  let cell=start, side=3;
  while(true){
    const ends=wireEnds(tiles[cell]);
    if(!ends.includes(side))return {cells,stop:cell,end:null};
    cells.push(cell);
    const out=ends.find(s=>s!==side);
    const next=wireStep(cell,out,n);
    if(next<0){
      const end=out===1 && [n-1,n*n-1].includes(cell)?'bulb':out===3 && [0,n*(n-1)].includes(cell)?'battery':null;
      return {cells,stop:cell,end};
    }
    cell=next;
    side=(out+2)%4;
  }
}
function circuitState(tiles,n){
  const plus=traceWire(tiles,n,0), minus=traceWire(tiles,n,n*(n-1));
  return {plus,minus,closed:plus.end==='bulb' && minus.end==='bulb'};
}

function playRound(){
  const n=3+level;
  const total=[[6,6,6,8,8,8,8,8],[8,10,10,10,12,12,12,14],[12,14,14,16,16,18,18,20]][level][current];
  const {tiles}=buildCircuit(n,total,[.4,.8,1][level]);
  const wires={straight:'M50 -1V101',corner:'M50 -1V24Q50 50 76 50H101'};
  const wire=type=>`<svg viewBox="0 0 100 100" aria-hidden="true">
    <path class="wire-edge" d="${wires[type]}"/><path class="wire-core" d="${wires[type]}"/>
    <path class="wire-shine" d="${wires[type]}"/><path class="wire-flow" d="${wires[type]}"/></svg>`;
  const top=50, low=n*100-50, middle=n*50;
  const lead=(d,name)=>`<g class="lead ${name}"><path class="wire-edge" d="${d}"/><path class="wire-core" d="${d}"/><path class="wire-shine" d="${d}"/><path class="wire-flow" d="${d}"/></g>`;
  const battery=`<svg class="battery" viewBox="0 0 150 ${n*100}" role="img" aria-label="Pil">
    <defs>
      <linearGradient id="cell-body"><stop stop-color="#8c4df5"/><stop offset=".28" stop-color="#c197ff"/><stop offset=".6" stop-color="#7a37ea"/><stop offset="1" stop-color="#4d12b0"/></linearGradient>
      <linearGradient id="cell-gold"><stop stop-color="#ffb414"/><stop offset=".3" stop-color="#fff3a6"/><stop offset=".65" stop-color="#ffbc1c"/><stop offset="1" stop-color="#e07a00"/></linearGradient>
    </defs>
    ${lead(`M66 ${middle-70}V${top+26}Q66 ${top} 92 ${top}H151`,'red')}
    ${lead(`M66 ${middle+70}V${low-26}Q66 ${low} 92 ${low}H151`,'blue')}
    <g transform="translate(66 ${middle})">
      <rect x="-17" y="-91" width="34" height="24" rx="8" fill="url(#cell-gold)"/>
      <rect x="-44" y="-76" width="88" height="152" rx="20" fill="url(#cell-body)"/>
      <path d="M-44 -34V-56Q-44 -76 -24 -76H24Q44 -76 44 -56V-34Z" fill="url(#cell-gold)"/>
      <path d="M-13 -55H13M0 -68V-42" stroke="#8a3d00" stroke-width="7" stroke-linecap="round"/>
      <path d="M-13 53H13" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
      <path d="M8 -23L-17 11H0L-7 36L18 1H1Z" fill="#ffe14d" stroke="#fff6bd" stroke-width="3" stroke-linejoin="round"/>
    </g></svg>`;
  const bulb=`<svg class="bulb" viewBox="0 0 150 ${n*100}" role="img" aria-label="Ampul">
    <defs>
      <radialGradient id="glass" cx=".36" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#e3edff"/><stop offset="1" stop-color="#a9bff0"/></radialGradient>
      <radialGradient id="glass-lit" cx=".4" cy=".32" r=".8"><stop stop-color="#fffde0"/><stop offset=".45" stop-color="#ffe85c"/><stop offset="1" stop-color="#ffb300"/></radialGradient>
      <radialGradient id="halo"><stop stop-color="#fff27a"/><stop offset=".55" stop-color="#ffe75caa"/><stop offset="1" stop-color="#ffe75c00"/></radialGradient>
    </defs>
    ${lead(`M-1 ${top}H112Q132 ${top} 132 ${top+20}V${middle+44}Q132 ${middle+60} 116 ${middle+60}H84`,'red')}
    ${lead(`M-1 ${low}H50Q76 ${low} 76 ${low-20}V${middle+78}`,'blue')}
    <g transform="translate(76 ${middle})">
      <circle class="halo" cy="-22" r="74" fill="url(#halo)"/>
      <path class="glass" d="M-22 38C-22 16 -46 8 -46 -24A46 46 0 0 1 46 -24C46 8 22 16 22 38Z" stroke="#fff" stroke-width="4"/>
      <path d="M-10 36L-15 -8L-5 4L0 -10L5 4L15 -8L10 36" fill="none" class="filament" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-31 -30Q-28 -52 -10 -57" stroke="#fffd" stroke-width="7" stroke-linecap="round" fill="none"/>
      <rect x="-24" y="37" width="48" height="13" rx="6" fill="#aebbe0"/><rect x="-22" y="50" width="44" height="13" rx="6" fill="#8797c9"/><rect x="-17" y="63" width="34" height="15" rx="7" fill="#5f6da6"/>
    </g></svg>`;
  const cells=tiles.map(tile=>tile?`<button>${wire(tile.type)}</button>`:'<span></span>').join('');
  question('Ampulü yak.',`<div class="stage circuit" style="--n:${n};--board:${n}fr">
      ${battery}<div class="wire-board">${cells}</div>${bulb}
    </div>
    <button class="primary light-up">Ampulü Yak</button>`,
    'Kabloları dokunarak döndür. Pilin iki ucundan da ampule kesintisiz yol kur.');
  const stage=$('.circuit'), places=Array.from($('.wire-board').children);
  const angles=tiles.map(tile=>tile?tile.turn*90:0);
  function clear(){
    stage.querySelectorAll('.live-red,.live-blue,.broken').forEach(el=>el.classList.remove('live-red','live-blue','broken'));
  }
  function paint(i){
    places[i].firstElementChild.style.transform='rotate('+angles[i]+'deg)';
    places[i].setAttribute('aria-label',coordinates(i,n)+', kablo '+wireEnds(tiles[i]).map(s=>wireSides[s]).join(' ve '));
  }
  tiles.forEach((tile,i)=>{
    if(!tile)return;
    paint(i);
    places[i].onclick=()=>{
      tile.turn=(tile.turn+1)%4;
      angles[i]+=90;
      clear();
      paint(i);
      progressTone();
    };
  });
  $('.light-up').onclick=()=>{
    clear();
    const {plus,minus,closed}=circuitState(tiles,n);
    plus.cells.forEach(i=>places[i].classList.add('live-red'));
    minus.cells.forEach(i=>places[i].classList.add('live-blue'));
    if(closed){
      stage.classList.add('lit');
      $('.light-up').hidden=true;
      correct('Ampul yandı! Elektrik, pilin bir ucundan çıkıp ampulden geçerek öteki ucuna döndü.');
      return;
    }
    if(plus.end==='battery'){
      retry('Kablo pilin bir ucundan öteki ucuna dönüyor. Yolun ampulden geçmesi gerek.');
      return;
    }
    const [broken,name]=plus.end==='bulb'?[minus,'Mavi']:[plus,'Kırmızı'];
    places[broken.stop].classList.add('broken');
    retry(name+' yol işaretli karede kopuyor. Oradaki ya da ondan önceki kabloyu döndür.');
  };
}
